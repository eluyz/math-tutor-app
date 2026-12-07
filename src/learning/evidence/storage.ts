import { addCalendarDays, calendarDate, deviceZone, offsets } from "./calendar";
import { canApplyReview, updateReview } from "./review";
import { applyEvidence, initialEvidence, type Attempt, type Command, type Snapshot } from "./model";

export const databaseName = "math-tutor-learning-evidence";
const pendingExposurePrefix = `${databaseName}.pending-exposure.v1:`;
type Receipt = { command: string; attempt?: Attempt; seq: number };
type Committed = { state: Snapshot; attempt?: Attempt };
let connection: Promise<IDBDatabase> | undefined;
const listeners = new Set<() => void>();
let channel: BroadcastChannel | undefined;

function connect(): Promise<IDBDatabase> {
  if (connection) return connection;
  connection = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      request.result.createObjectStore("meta").put(initialEvidence(crypto.randomUUID()), "state");
      request.result.createObjectStore("events");
    };
    request.onblocked = () => { blocked = true; reject(new Error("Learning evidence upgrade blocked")); };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => { db.close(); connection = undefined; };
      resolve(db);
    };
  }).catch(error => { connection = undefined; throw error; });
  return connection;
}

function readState(value: unknown): Snapshot {
  const state = value as Snapshot | null;
  if (!state || state.version !== 1 || typeof state.epoch !== "string" ||
      !Number.isSafeInteger(state.seq) || state.seq < 0 || !Number.isFinite(state.lastAt) ||
      (state.lastActivity !== undefined && !Number.isFinite(state.lastActivity)) ||
      ![state.viewed, state.seen, state.attempts, state.skills].every(item => item && typeof item === "object" && !Array.isArray(item)) ||
      Object.values(state.attempts).some(attempt => !attempt?.target?.key || !Object.hasOwn(state.seen, attempt.target.key))) {
    throw new Error("Invalid learning evidence schema");
  }
  if (state.cycle) {
    const { anchor, zone, completed, next, id } = state.cycle;
    calendarDate(state.lastAt, zone);
    addCalendarDays(anchor, 0);
    if (!Array.isArray(completed) || next !== completed.length || next > offsets.length || !state.attempts[id] ||
      completed.some((date, index) => addCalendarDays(date, 0) < addCalendarDays(anchor, offsets[index]) ||
        (index > 0 && date <= completed[index - 1]))) throw new Error("Invalid review cycle");
  }
  if (Object.values(state.skills).some(skill => !skill ||
      ![skill.supported, skill.independent].every(n => Number.isSafeInteger(n) && n >= 0))) {
    throw new Error("Invalid skill evidence");
  }
  return state;
}

function notify() {
  for (const listener of listeners) listener();
}

export function subscribeEvidence(listener: () => void) {
  listeners.add(listener);
  if (!channel && typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel(databaseName);
    channel.onmessage = notify;
  }
  window.addEventListener("focus", listener);
  document.addEventListener("visibilitychange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("focus", listener);
    document.removeEventListener("visibilitychange", listener);
    if (!listeners.size) { channel?.close(); channel = undefined; }
  };
}

export async function readEvidence(): Promise<Snapshot> {
  const db = await connect();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("meta");
    const request = tx.objectStore("meta").get("state");
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => {
      try { resolve(readState(request.result)); } catch (error) { reject(error); }
    };
  });
}

/** All connections contend on the same pair of stores. A result is published only on commit. */
export async function commitEvidence(id: string, command: Command, at = Date.now(), epoch?: string): Promise<Committed> {
  const db = await connect();
  const expectedEpoch = epoch ?? (await readEvidence()).epoch;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(command)));
  const canonical = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["meta", "events"], "readwrite");
    const meta = tx.objectStore("meta");
    const events = tx.objectStore("events");
    const read = meta.get("state");
    const replay = events.get(id);
    let failure: unknown;
    let committed: Committed;
    const reconciled: string[] = [];
    replay.onsuccess = () => {
      try {
        const state = readState(read.result);
        if (expectedEpoch !== state.epoch) throw new Error("Stale evidence epoch");
        const receipt = replay.result as Receipt | undefined;
        if (receipt) {
          if (receipt.command !== canonical) throw new Error("Conflicting command");
          committed = { state, attempt: receipt.attempt };
          return;
        }
        const before = "attemptId" in command && state.attempts[command.attemptId];
        if (command.kind === "answer" && before && before.credited) {
          committed = { state, attempt: before };
          return;
        }
        if (!canApplyReview(state, command, at)) throw new Error("Review is no longer available");
        if (command.kind === "start") {
          for (const target of command.choices) {
            const marker = pendingExposurePrefix + target.key;
            if (localStorage.getItem(marker)) {
              state.seen[target.key] = true;
              reconciled.push(marker);
            }
          }
        }
        if (command.kind === "exposed") reconciled.push(...command.keys.map(key => pendingExposurePrefix + key));
        const previous = before ? { first: before.first, credited: before.credited } : undefined;
        const attempt = applyEvidence(state, command, at);
        const zone = deviceZone();
        const previousCycle = JSON.stringify(state.cycle);
        updateReview(state, command, attempt, at, zone, previous);
        state.seq++;
        state.lastActivity = Math.max(state.lastActivity ?? state.lastAt, at);
        if (command.kind === "answer" && command.outcome !== "invalid") state.lastAt = Math.max(state.lastAt, at);
        // Keep only the selected variant in the append-only event; the pool is neither evidence nor user data.
        const payload = command.kind === "start" ? { ...command, choices: undefined, target: attempt?.target } : command;
        events.add({ command: canonical, attempt, payload, at, zone, localDate: calendarDate(at, zone), seq: state.seq,
          reviewChange: previousCycle !== JSON.stringify(state.cycle) ? state.cycle ?? null : undefined }, id);
        meta.put(state, "state");
        committed = { state, attempt };
      } catch (error) { failure = error; tx.abort(); }
    };
    tx.onabort = () => reject(failure ?? tx.error ?? new Error("Learning evidence transaction aborted"));
    tx.oncomplete = () => {
      try { for (const marker of reconciled) localStorage.removeItem(marker); } catch { /* A retained marker is conservative. */ }
      resolve(committed);
      announce(committed.state);
    };
  });
}

/** Fail-closed notice for an identity shown while IndexedDB was unavailable. */
export function quarantineExposure(keys: readonly string[]) {
  for (const key of keys) localStorage.setItem(pendingExposurePrefix + key, "1");
}


function announce(state: Snapshot) {
  notify();
  channel?.postMessage({ epoch: state.epoch, revision: state.seq });
}

export async function resetEvidence(expectedEpoch: string): Promise<Snapshot> {
  const db = await connect();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["meta", "events"], "readwrite");
    const meta = tx.objectStore("meta");
    const request = meta.get("state");
    let next: Snapshot;
    let failure: unknown;
    request.onsuccess = () => {
      try {
        if (readState(request.result).epoch !== expectedEpoch) throw new Error("Stale evidence epoch");
        next = initialEvidence(crypto.randomUUID());
        meta.put(next, "state");
        tx.objectStore("events").clear();
      } catch (error) { failure = error; tx.abort(); }
    };
    tx.onabort = () => reject(failure ?? tx.error ?? new Error("Learning evidence reset aborted"));
    tx.oncomplete = () => { resolve(next); announce(next); };
  });
}

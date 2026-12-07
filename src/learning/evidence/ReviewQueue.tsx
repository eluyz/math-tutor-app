import { useEffect, useState } from "react";
import { useLocale } from "../../locales/LocaleProvider";
import { lessonCopy } from "../lessonCopy";
import { EvidencePractice } from "../LessonRunner";
import { calendarDate, nextReview } from "./calendar";
import { evidenceKey, type Snapshot } from "./model";
import { reviewSkill, reviewVariants } from "./reviewPolicy";
import { readEvidence, resetEvidence, subscribeEvidence } from "./storage";

export default function ReviewQueue({ onDraftChange }: { onDraftChange: (dirty: boolean) => void }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [state, setState] = useState<Snapshot>();
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [opened, setOpened] = useState<string>();
  const [dirty, setDirty] = useState(false);
  const [resetting, setResetting] = useState(false);
  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      setNow(Date.now());
      void readEvidence().then(value => {
        if (mounted) { setFailed(false); setState(value); }
      }, () => { if (mounted) setFailed(true); });
    };
    refresh();
    const remove = subscribeEvidence(refresh);
    const interval = window.setInterval(refresh, 60_000);
    return () => { mounted = false; remove(); window.clearInterval(interval); };
  }, []);
  const cycle = state?.cycle;
  const due = cycle && nextReview(cycle);
  const today = cycle && calendarDate(now, cycle.zone);
  const variants = reviewVariants();
  const hasFresh = state && variants.some(task => !Object.hasOwn(state.seen, evidenceKey(task.contentKey)));
  const clockError = Boolean(state && now < state.lastAt);
  async function clear() {
    if (!state || resetting || !window.confirm(en
      ? "Delete the learning evidence and review queue in this browser?"
      : "Usunąć dowody nauki i kolejkę powtórek w tej przeglądarce?")) return;
    setResetting(true);
    try { setState(await resetEvidence(state.epoch)); }
    catch { setFailed(true); }
    finally { setResetting(false); }
  }
  return <section aria-label={en ? "Review queue" : "Kolejka powtórek"}>
    {failed && <p role="status">{en ? "Learning storage unavailable." : "Zapis nauki niedostępny."}</p>}
    {clockError && <p role="status">{en ? "Check the device clock before reviewing." : "Sprawdź zegar urządzenia przed powtórką."}</p>}
    {opened && <EvidencePractice key={opened} variants={variants} skillId={reviewSkill}
      context="review" reviewId={opened} onDraftChange={value => { setDirty(value); onDraftChange(value); }} />}
    {!opened && state && !failed && (!cycle || !due || !today
      ? <p>{cycle ? en ? "All four reviews completed." : "Ukończono cztery powtórki."
        : en ? "No scheduled reviews. A fresh independent result on linear sequence limits starts the pilot."
          : "Brak zaplanowanych powtórek. Pilotaż zaczyna świeży, samodzielny wynik z granic ilorazów liniowych."}</p>
      : <>
        <h2>{en ? "Linear sequence limits" : "Granice ilorazów liniowych"}</h2>
        <p>{today > due.eligible ? en ? "Overdue" : "Zaległa"
          : today === due.eligible ? en ? "Due today" : "Na dziś" : en ? "Scheduled" : "Zaplanowana"}
          {" · "}<time dateTime={due.eligible}>{due.eligible}</time> · {cycle.zone}</p>
        <p>{en ? "Completed reviews" : "Ukończone powtórki"} {cycle.completed.length}/4</p>
        {!hasFresh && <p role="status">{en ? "No fresh variants." : "Brak świeżych wariantów."}</p>}
        {hasFresh && !clockError && today >= due.eligible && <button type="button" onClick={() => setOpened(due.id)}>
          {en ? "Start review" : "Rozpocznij powtórkę"}
        </button>}
      </>)}
    {opened && due?.id !== opened && <button type="button" onClick={() => {
      if (dirty && !window.confirm(lessonCopy[locale].discard)) return;
      setOpened(undefined); onDraftChange(false);
    }}>
      {en ? "Back to review queue" : "Wróć do kolejki"}
    </button>}
    {!opened && state && state.seq > 0 && !failed && <button type="button" disabled={resetting} onClick={clear}>
      {en ? "Delete learning evidence" : "Usuń dowody nauki"}
    </button>}
    <p>{en ? "Pilot based on this device’s clock. Method transfer is not yet verified."
      : "Pilotaż korzysta z zegara urządzenia. Transfer metody nie jest jeszcze weryfikowany."}</p>
  </section>;
}

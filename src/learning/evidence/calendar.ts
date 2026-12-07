export const offsets = [1, 3, 7, 14] as const;
export type ReviewCycle = { id: string; zone: string; anchor: string; next: number; completed: string[] };

const formatters = new Map<string, Intl.DateTimeFormat>();
export function calendarDate(instant: number, zone: string) {
  let formatter = formatters.get(zone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", { timeZone: zone, calendar: "gregory", year: "numeric", month: "2-digit", day: "2-digit" });
    formatters.set(zone, formatter);
  }
  const parts = formatter.formatToParts(instant);
  return ["year", "month", "day"].map(type => parts.find(part => part.type === type)!.value).join("-");
}

export function addCalendarDays(value: string, days: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError("Invalid calendar date");
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new RangeError("Invalid calendar date");
  }
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function nextReview(cycle: ReviewCycle) {
  const offset = offsets[cycle.next];
  if (!offset) return;
  const nominal = addCalendarDays(cycle.anchor, offset);
  const last = cycle.completed.at(-1);
  const spacing = last && addCalendarDays(last, 1);
  return { id: `${cycle.id}:${offset}`, nominal, eligible: spacing && spacing > nominal ? spacing : nominal, offset };
}

export function deviceZone() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    calendarDate(0, zone);
    return zone;
  } catch { return "UTC"; }
}

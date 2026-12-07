import { courseGroups, courseCatalogue } from "../content/courseCatalogue";
import type { LessonId } from "../contracts";
import { calendarDate, nextReview } from "./calendar";
import type { Snapshot } from "./model";

export function projectProgress(snapshot: Snapshot, now: number) {
  const viewed = new Set(Object.keys(snapshot.viewed).map(key => key.split("/")[0]));
  const attempts = Object.values(snapshot.attempts);
  const related = new Map<string, { supported: number; independent: number }>();
  for (const attempt of attempts) {
    if (!attempt.credited) continue;
    const counts = related.get(attempt.skillId) ?? { supported: 0, independent: 0 };
    if (attempt.credited === "independent") counts.independent++;
    else if (attempt.help || attempt.context === "guided" || attempt.first === "incorrect") counts.supported++;
    related.set(attempt.skillId, counts);
  }
  const groups = [...courseGroups].map(([group, entries]) => ({
    group, lessons: entries.filter(item => viewed.has(item.registryLessonId)).length,
    supported: entries.reduce((sum, item) => sum + (related.get(item.skillId)?.supported ?? 0), 0),
    independent: entries.reduce((sum, item) => sum + (related.get(item.skillId)?.independent ?? 0), 0),
  }));
  const lessons = courseCatalogue.filter(item => viewed.has(item.registryLessonId)).length;
  const independent = groups.reduce((sum, group) => sum + group.independent, 0);
  const supported = groups.reduce((sum, group) => sum + group.supported, 0);
  const cycle = snapshot.cycle;
  const review = cycle && nextReview(cycle);
  const today = cycle && calendarDate(now, cycle.zone);
  const due = review && today === review.eligible ? 1 : 0;
  const overdue = review && today && today > review.eligible ? 1 : 0;
  const lastActivity = attempts.reduce((time, attempt) => Math.max(time, attempt.at),
    Math.max(snapshot.lastActivity ?? 0, snapshot.lastAt));
  const nextLesson: LessonId | undefined = courseCatalogue.find(item => !viewed.has(item.registryLessonId))?.registryLessonId;
  return { lessons, supported, independent, groups, due, overdue, lastActivity, nextLesson };
}

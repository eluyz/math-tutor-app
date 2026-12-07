import { STUDIO_BOOKMARK_KEY, STUDIO_LESSON_KEY } from "./studioBookmark";
import { useLayoutEffect, useRef, useState } from "react";
import { stageIds, type ResumePoint } from "../learning/contracts";
import { learningRegistry } from "../learning/registry";
import type { StatisticsTopic } from "../statistics/curriculum";
import { subjectOrder, subjectStatus, type SubjectId } from "../subjectRoadmap";

export const studioModes = ["learn", "practice", "lab", "review", "progress", "exam"] as const;
export type StudioMode = (typeof studioModes)[number];
export type StudioView = StudioMode | "home" | "catalog";
export type StudioRoute = Readonly<{ subject: SubjectId; view: StudioView; lesson?: ResumePoint; topic?: StatisticsTopic }>;

export const studioHome: StudioRoute = { subject: "mathematics", view: "home" };
const historyPosition = "mathTutorStudioPosition";

export function resolveStudioRoute(subject: string | null, view: string | null, lessonId?: unknown, stageId?: unknown, topicId?: unknown): StudioRoute {
  const validSubject = subjectOrder.find(id => id === subject) ?? studioHome.subject;
  const mode = studioModes.find(id => id === view);
  if (!mode) return { subject: validSubject, view: view === "catalog" ? "catalog" : "home" };
  if ((mode === "exam" || mode === "progress") && validSubject !== "mathematics")
    return { subject: validSubject, view: "practice" };
  if (mode === "practice" && validSubject === "statistics") {
    const topic = learningRegistry.statisticsTopics.find(item => item.topicId === topicId && item.practice);
    if (topic) return { subject: validSubject, view: mode, topic: topic.topicId };
  }
  if (mode === "learn" && validSubject === "mathematics") {
    const lesson = learningRegistry.lessons.find(item => item.id === lessonId && item.availability === "published");
    if (lesson) {
      const stage = stageIds.find(id => id === stageId) ?? stageIds[0];
      return { subject: validSubject, view: mode, lesson: { lessonId: lesson.id, stageId: stage } };
    }
  }
  return { subject: validSubject, view: mode };
}

function readUrl() {
  const params = new URLSearchParams(location.search);
  return resolveStudioRoute(params.get("subject"), params.get("view"), params.get("lesson"), params.get("stage"), params.get("topic"));
}

function routeUrl(route: StudioRoute, keepAnchor = false) {
  const url = new URL(location.href);
  if (!keepAnchor) url.hash = "";
  if (route.subject === studioHome.subject) url.searchParams.delete("subject");
  else url.searchParams.set("subject", route.subject);
  if (route.view === "home") url.searchParams.delete("view");
  else url.searchParams.set("view", route.view);
  if (route.lesson) {
    url.searchParams.set("lesson", route.lesson.lessonId);
    url.searchParams.set("stage", route.lesson.stageId);
  } else {
    url.searchParams.delete("lesson");
    url.searchParams.delete("stage");
  }
  if (route.topic) url.searchParams.set("topic", route.topic);
  else url.searchParams.delete("topic");
  return url;
}

function readBookmark(): StudioRoute | null {
  try {
    const value: { subject?: unknown; view?: unknown; topic?: unknown; lesson?: { lessonId?: unknown; stageId?: unknown } } | null = JSON.parse(localStorage.getItem(STUDIO_BOOKMARK_KEY) ?? "null");
    const subject = subjectOrder.find(id => id === value?.subject);
    if (!subject || subjectStatus[subject] === "planned" || typeof value?.view !== "string") return null;
    const route = resolveStudioRoute(subject, value.view, value.lesson?.lessonId, value.lesson?.stageId, value.topic);
    return route.view === value.view && route.view !== "home" && route.view !== "exam" ? route : null;
  } catch {
    return null;
  }
}

function readLastLesson(): ResumePoint | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(STUDIO_LESSON_KEY) ?? "null");
    return resolveStudioRoute("mathematics", "learn", saved?.lessonId, saved?.stageId).lesson ?? readBookmark()?.lesson;
  } catch { return readBookmark()?.lesson; }
}

function sameRoute(a: StudioRoute, b: StudioRoute) {
  return a.subject === b.subject && a.view === b.view && a.topic === b.topic &&
    a.lesson?.lessonId === b.lesson?.lessonId && a.lesson?.stageId === b.lesson?.stageId;
}

/** Practice instances remain mounted. This hook controls only the visible route. */
export function useStudioRoute(canNavigate: (target: StudioRoute) => boolean) {
  const [route, setRoute] = useState(readUrl);
  const [bookmark, setBookmark] = useState(readBookmark);
  const [lastLesson, setLastLesson] = useState(readLastLesson);
  const current = useRef(route);
  const position = useRef(0);
  const canNavigateRef = useRef(canNavigate);

  useLayoutEffect(() => {
    canNavigateRef.current = canNavigate;
  }, [canNavigate]);

  function rememberLesson(point: ResumePoint | undefined) {
    if (!point) return;
    setLastLesson(point);
    try { localStorage.setItem(STUDIO_LESSON_KEY, JSON.stringify(point)); } catch { /* Continue in memory. */ }
  }

  function accept(target: StudioRoute) {
    current.current = target;
    setRoute(target);
    rememberLesson(target.lesson);
    if (target.view !== "home" && target.view !== "exam" && subjectStatus[target.subject] !== "planned") {
      setBookmark(target);
      try { localStorage.setItem(STUDIO_BOOKMARK_KEY, JSON.stringify(target)); } catch { /* Continue in memory. */ }
    }
  }

  useLayoutEffect(() => {
    position.current = history.state?.[historyPosition] ?? 0;
    rememberLesson(current.current.lesson);
    history.replaceState({ ...history.state, [historyPosition]: position.current }, "", routeUrl(current.current, true));

    function onPopState(event: PopStateEvent) {
      const target = readUrl();
      const nextPosition: unknown = event.state?.[historyPosition];
      if (!sameRoute(current.current, target) && !canNavigateRef.current(target)) {
        if (typeof nextPosition === "number" && nextPosition !== position.current) {
          history.go(position.current - nextPosition);
        } else {
          history.replaceState({ ...history.state, [historyPosition]: position.current }, "", routeUrl(current.current));
        }
        return;
      }
      if (typeof nextPosition === "number") position.current = nextPosition;
      else history.replaceState({ ...history.state, [historyPosition]: position.current }, "", routeUrl(target, true));
      if (!sameRoute(current.current, target)) accept(target);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function navigate(subject: SubjectId, view: StudioView, lesson?: ResumePoint, topic?: StatisticsTopic) {
    const target = resolveStudioRoute(subject, view, lesson?.lessonId, lesson?.stageId, topic);
    if (sameRoute(current.current, target) || !canNavigate(target)) return;
    history.pushState({ [historyPosition]: ++position.current }, "", routeUrl(target));
    accept(target);
  }

  return { route, bookmark, lastLesson, navigate };
}

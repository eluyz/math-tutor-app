import { useLayoutEffect, useRef, useState } from "react";
import { subjectOrder, subjectStatus, type SubjectId } from "../subjectRoadmap";

export const studioModes = ["learn", "practice", "lab", "review", "progress", "exam"] as const;
export type StudioMode = (typeof studioModes)[number];
export type StudioView = StudioMode | "home" | "catalog";
export type StudioRoute = Readonly<{ subject: SubjectId; view: StudioView }>;

export const studioHome: StudioRoute = { subject: "mathematics", view: "home" };
export const STUDIO_BOOKMARK_KEY = "math-tutor.studio-route.v1";
const historyPosition = "mathTutorStudioPosition";

export function resolveStudioRoute(subject: string | null, view: string | null): StudioRoute {
  const validSubject = subjectOrder.find(id => id === subject) ?? studioHome.subject;
  const mode = studioModes.find(id => id === view);
  if (!mode) return { subject: validSubject, view: view === "catalog" ? "catalog" : "home" };
  if ((mode === "exam" || mode === "progress") && validSubject !== "mathematics")
    return { subject: validSubject, view: "practice" };
  return { subject: validSubject, view: mode };
}

function readUrl() {
  const params = new URLSearchParams(location.search);
  return resolveStudioRoute(params.get("subject"), params.get("view"));
}

function routeUrl(route: StudioRoute, keepAnchor = false) {
  const url = new URL(location.href);
  if (!keepAnchor) url.hash = "";
  if (route.subject === studioHome.subject) url.searchParams.delete("subject");
  else url.searchParams.set("subject", route.subject);
  if (route.view === "home") url.searchParams.delete("view");
  else url.searchParams.set("view", route.view);
  return url;
}

function readBookmark(): StudioRoute | null {
  try {
    const value: { subject?: unknown; view?: unknown } | null = JSON.parse(localStorage.getItem(STUDIO_BOOKMARK_KEY) ?? "null");
    const subject = subjectOrder.find(id => id === value?.subject);
    if (!subject || subjectStatus[subject] === "planned" || typeof value?.view !== "string") return null;
    const route = resolveStudioRoute(subject, value.view);
    return route.view === value.view && route.view !== "home" && route.view !== "exam" ? route : null;
  } catch {
    return null;
  }
}

function sameRoute(a: StudioRoute, b: StudioRoute) {
  return a.subject === b.subject && a.view === b.view;
}

/** Practice instances remain mounted. This hook controls only the visible route. */
export function useStudioRoute(canNavigate: (target: StudioRoute) => boolean) {
  const [route, setRoute] = useState(readUrl);
  const [bookmark, setBookmark] = useState(readBookmark);
  const current = useRef(route);
  const position = useRef(0);
  const canNavigateRef = useRef(canNavigate);

  useLayoutEffect(() => {
    canNavigateRef.current = canNavigate;
  }, [canNavigate]);

  function accept(target: StudioRoute) {
    current.current = target;
    setRoute(target);
    if (target.view !== "home" && target.view !== "exam" && subjectStatus[target.subject] !== "planned") {
      setBookmark(target);
      try { localStorage.setItem(STUDIO_BOOKMARK_KEY, JSON.stringify(target)); } catch { /* Continue in memory. */ }
    }
  }

  useLayoutEffect(() => {
    position.current = history.state?.[historyPosition] ?? 0;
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

  function navigate(subject: SubjectId, view: StudioView) {
    const target = resolveStudioRoute(subject, view);
    if (sameRoute(current.current, target) || !canNavigate(target)) return;
    history.pushState({ [historyPosition]: ++position.current }, "", routeUrl(target));
    accept(target);
  }

  return { route, bookmark, navigate };
}

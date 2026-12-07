import { lazy, Suspense, useState } from "react";
import { learningRegistry } from "../learning/registry";
import { labPresetIds, type LabPresetId, type LocalizedText, type ResumePoint } from "../learning/contracts";
import { courseGroups } from "../learning/content/courseCatalogue";
import type { CategoryId } from "../exercises";
import { categoryTitle } from "../catalogSearch";
import type { Locale } from "../locales/types";
import { subjectCopy, type SubjectId } from "../subjectRoadmap";
import type { StudioRoute, StudioView } from "../navigation/studioRoute";
const labNames: Record<LabPresetId, LocalizedText> = {
  "sequence-approach": { pl: "Granice ciągów", en: "Sequence limits" },
  "parabola-tangent": { pl: "Pochodna i styczna", en: "Derivative and tangent" },
  "linear-left-sum": { pl: "Całka i pole", en: "Integral and area" },
  "determinant-orientation": { pl: "Macierze i wyznaczniki", en: "Matrices and determinants" },
  "line-intersections": { pl: "Układy równań", en: "Systems of equations" },
};
const MathematicsLab = lazy(() => import("../learning/labs").then(module => ({ default: module.MathematicsLab })));

const ReviewQueue = lazy(() => import("../learning/evidence/ReviewQueue"));

export const studioCopy = {
  pl: {
    learn: "Nauka od zera", lab: "Laboratorium", review: "Powtórki", catalog: "Katalog działów",
    focus: "Tryb skupienia", unfocus: "Zakończ skupienie", home: "Pulpit",
    intro: "Rozwiąż zadanie na kartce, a wynik wpisz w aplikacji.",
    resume: "Kontynuuj naukę", outline: "Ścieżka nauki",
    planned: "Planowane",
    reviewInfo: "Automatyczna kolejka powtórek jest planowana. Możesz samodzielnie wrócić do ćwiczeń.",
    noCourse: "Ścieżka nauki od podstaw jest planowana dla tego przedmiotu.",
    noLab: "Laboratoria dla tego przedmiotu są planowane.",
    noRecords: "Egzaminy i historia postępów są dostępne w Matematyce.",
    practice: "Przejdź do ćwiczeń", available: "Ćwiczenia dostępne",
  },
  en: {
    learn: "Learn from scratch", lab: "Laboratory", review: "Review", catalog: "Subject catalogue",
    focus: "Focus mode", unfocus: "Exit focus mode", home: "Overview",
    intro: "Work out the problem on paper, then enter your answer.",
    resume: "Continue learning", outline: "Learning path",
    planned: "Planned",
    reviewInfo: "A review queue is planned. You can return to practice whenever you like.",
    noCourse: "A beginner learning path is planned for this subject.",
    noLab: "Laboratories for this subject are planned.",
    noRecords: "Exams and progress history are available in Mathematics.",
    practice: "Go to practice", available: "Practice available",
  },
};

import type { StatisticsTopic } from "../statistics/curriculum";

type PanelProps = {
  route: StudioRoute;
  locale: Locale;
  bookmark: StudioRoute | null;
  onDraftChange: (dirty: boolean) => void;
  onNavigate: (subject: SubjectId, view: StudioView, point?: ResumePoint, topic?: StatisticsTopic) => void;
};

export function StudioPanels({ route, locale, bookmark, onNavigate, onDraftChange }: PanelProps) {
  const { subject, view } = route;
  const c = studioCopy[locale];
  const subjectDetails = subjectCopy[locale].subjects[subject];
  const plannedSubject = learningRegistry.subjects[subject] === "planned";

  const [labIndex, selectLab] = useState(0);
  const practice = () => onNavigate(subject, "practice");

  if (view === "home") {
    return <section className="studio-dashboard" aria-labelledby="studio-title">
      <div>
        <p className="studio-kicker">{subjectDetails.label}</p>
        <h1 id="studio-title" tabIndex={-1}>{c.home}</h1>
        <p>{c.intro}</p>
        <div className="studio-actions">
          {bookmark && <button className="studio-primary" onClick={() => onNavigate(bookmark.subject, bookmark.view, bookmark.lesson)}>{c.resume}</button>}
          <button onClick={() => onNavigate(subject, "learn")}>{c.outline}</button>
          <button onClick={() => onNavigate(subject, "catalog")}>{c.catalog}</button>
        </div>
      </div>
    </section>;
  }

  if (view === "practice" || view === "progress" || view === "exam") return null;
  return <section className="studio-panel studio-enter" aria-labelledby="studio-title">
    <p className="studio-kicker">{subjectDetails.label}</p>
    <h1 id="studio-title" tabIndex={-1}>{c[view]}</h1>
    {view === "catalog" && <>
      {subject === "statistics" && <ul className="studio-topics">
        {learningRegistry.statisticsTopics.map(topic => <li key={topic.topicId}>
          {topic.practice ? <button type="button" onClick={() => onNavigate("statistics", "practice", undefined, topic.topicId)}>{topic.title[locale]}</button>
            : <>{topic.title[locale]} <small>{c.planned}</small></>}
        </li>)}
      </ul>}
      {plannedSubject && <ul className="studio-topics">{subjectDetails.topics.map(topic => <li key={topic}>{topic}<small>{c.planned}</small></li>)}</ul>}
      {!plannedSubject && <button className="studio-primary" onClick={practice}>{c.practice}</button>}
    </>}
    {(view === "learn" || view === "catalog") && subject === "mathematics" && <div className="studio-lessons">
      {[...courseGroups].map(([group, entries]) => <section key={group}>
        <h2>{group === "foundations" ? locale === "pl" ? "Podstawy" : "Foundations"
          : group === "matrices-and-determinants" ? locale === "pl" ? "Macierze i wyznaczniki" : "Matrices and determinants"
          : group === "multivariable" ? locale === "pl" ? "Funkcje wielu zmiennych" : "Multivariable calculus"
          : categoryTitle(group as CategoryId, locale)}</h2>
        <ul className="studio-topics">{entries.map(lesson => <li key={lesson.registryLessonId}>
          <button type="button" onClick={() => onNavigate(subject, "learn", { lessonId: lesson.registryLessonId, stageId: "foundations" })}>
            {lesson.title[locale]}
          </button>
        </li>)}</ul>
      </section>)}
    </div>}
    {view === "learn" && subject !== "mathematics" && (subject === "statistics"
      ? <ul className="studio-topics">{learningRegistry.statisticsTopics.map(topic => <li key={topic.topicId}>
          {topic.practice ? <button type="button" onClick={() => onNavigate("statistics", "practice", undefined, topic.topicId)}>{topic.title[locale]}</button>
            : <>{topic.title[locale]} <small>{c.planned}</small></>}
        </li>)}</ul>
      : <p>{c.noCourse}</p>)}
    {view === "lab" && (subject === "mathematics" ? <>
      <div className="studio-actions">
        {labPresetIds.map((id, index) => <button key={id} aria-pressed={labIndex === index} onClick={() => selectLab(index)}>{labNames[id][locale]}</button>)}
      </div>
      <Suspense fallback={null}><MathematicsLab key={labPresetIds[labIndex]} preset={labPresetIds[labIndex]} locale={locale} /></Suspense>
    </> : <p>{c.noLab}</p>)}
    {view === "review" && (subject === "mathematics" ? <Suspense fallback={null}><ReviewQueue onDraftChange={onDraftChange} /></Suspense> : <>
      <p>{c.reviewInfo}</p>
      {!plannedSubject && <div className="studio-actions"><button className="studio-primary" onClick={practice}>{c.practice}</button></div>}
    </>)}
  </section>;
}

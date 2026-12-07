import { lazy, Suspense, useState } from "react";
import { learningRegistry } from "../learning/registry";
import { labPresetIds, type ResumePoint } from "../learning/contracts";
import { categoryTitle } from "../catalogSearch";
import type { Locale } from "../locales/types";
import { subjectCopy, type SubjectId } from "../subjectRoadmap";
import type { StudioRoute, StudioView } from "../navigation/studioRoute";
import { labNames } from "./LabPreview";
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

type PanelProps = {
  route: StudioRoute;
  locale: Locale;
  bookmark: StudioRoute | null;
  onDraftChange: (dirty: boolean) => void;
  onNavigate: (subject: SubjectId, view: StudioView, point?: ResumePoint) => void;
};

export function StudioPanels({ route, locale, bookmark, onNavigate, onDraftChange }: PanelProps) {
  const { subject, view } = route;
  const c = studioCopy[locale];
  const subjectDetails = subjectCopy[locale].subjects[subject];
  const plannedSubject = learningRegistry.subjects[subject] === "planned";
  const lessons = learningRegistry.lessons.filter(lesson => lesson.subject === subject);
  const categories = [...new Set(learningRegistry.mathematicsPractice.map(family => family.category))];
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
      {subject === "mathematics" && <ul className="studio-topics">
        {categories.map(category => <li key={category}>{categoryTitle(category, locale)}</li>)}
      </ul>}
      {subject === "statistics" && <ul className="studio-topics">
        {learningRegistry.statisticsTopics.map(topic => <li key={topic.topicId}>
          {topic.title[locale]} <small>{topic.practice ? c.available : c.planned}</small>
        </li>)}
      </ul>}
      {plannedSubject && <ul className="studio-topics">{subjectDetails.topics.map(topic => <li key={topic}>{topic}<small>{c.planned}</small></li>)}</ul>}
      {!plannedSubject && <button className="studio-primary" onClick={practice}>{c.practice}</button>}
    </>}
    {view === "learn" && (lessons.length ? <ul className="studio-topics studio-lessons">
      {lessons.map(lesson => <li key={lesson.id}>
        {lesson.availability === "published"
          ? <button type="button" onClick={() => onNavigate(subject, "learn", { lessonId: lesson.id, stageId: "foundations" })}>{lesson.title[locale]}</button>
          : <><strong>{lesson.title[locale]}</strong><small>{c.planned}</small></>}
      </li>)}
    </ul> : <p>{c.noCourse}</p>)}
    {view === "lab" && (subject === "mathematics" ? <>
      <div className="studio-actions">
        {labPresetIds.map((id, index) => <button key={id} aria-pressed={labIndex === index} onClick={() => selectLab(index)}>{labNames[index][locale === "en" ? 1 : 0]}</button>)}
      </div>
      <Suspense fallback={null}><MathematicsLab key={labPresetIds[labIndex]} preset={labPresetIds[labIndex]} locale={locale} /></Suspense>
    </> : <p>{c.noLab}</p>)}
    {view === "review" && (subject === "mathematics" ? <Suspense fallback={null}><ReviewQueue onDraftChange={onDraftChange} /></Suspense> : <>
      <p>{c.reviewInfo}</p>
      {!plannedSubject && <div className="studio-actions"><button className="studio-primary" onClick={practice}>{c.practice}</button></div>}
    </>)}
  </section>;
}

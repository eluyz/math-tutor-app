import { useState } from "react";
import { learningRegistry } from "../learning/registry";
import { labPresetIds } from "../learning/contracts";
import { categoryTitle } from "../catalogSearch";
import type { Locale } from "../locales/types";
import { subjectCopy, type SubjectId } from "../subjectRoadmap";
import type { StudioRoute, StudioView } from "../navigation/studioRoute";
import { Lab, Plot, labNames } from "./LabPreview";

export const studioCopy = {
  pl: {
    learn: "Nauka od zera", lab: "Laboratorium", review: "Powtórki", catalog: "Katalog działów",
    focus: "Tryb skupienia", unfocus: "Zakończ skupienie", home: "Ucz się we własnym tempie",
    intro: "Wybierz temat, rozwiąż zadanie na kartce i sprawdź swój wynik.",
    resume: "Kontynuuj naukę", outline: "Zobacz ścieżkę nauki",
    prototype: "Podgląd prototypu", planned: "Planowane",
    reviewInfo: "Automatyczna kolejka powtórek jest planowana. Możesz samodzielnie wrócić do ćwiczeń.",
    noCourse: "Ścieżka nauki od podstaw jest planowana dla tego przedmiotu.",
    noLab: "Laboratoria dla tego przedmiotu są planowane.",
    noRecords: "Egzaminy i historia postępów są dostępne w Matematyce.",
    practice: "Przejdź do ćwiczeń", available: "Ćwiczenia dostępne",
    demo: "Punkty zbliżają się do prostej y = 2.",
  },
  en: {
    learn: "Learn from scratch", lab: "Laboratory", review: "Review", catalog: "Subject catalogue",
    focus: "Focus mode", unfocus: "Exit focus mode", home: "Learn at your own pace",
    intro: "Choose a topic, solve a problem on paper and check your result.",
    resume: "Continue learning", outline: "Explore the learning path",
    prototype: "Prototype preview", planned: "Planned",
    reviewInfo: "A review queue is planned. You can return to practice whenever you like.",
    noCourse: "A beginner learning path is planned for this subject.",
    noLab: "Laboratories for this subject are planned.",
    noRecords: "Exams and progress history are available in Mathematics.",
    practice: "Go to practice", available: "Practice available",
    demo: "The points approach the line y = 2.",
  },
};

type PanelProps = {
  route: StudioRoute;
  locale: Locale;
  bookmark: StudioRoute | null;
  onNavigate: (subject: SubjectId, view: StudioView) => void;
};

export function StudioPanels({ route, locale, bookmark, onNavigate }: PanelProps) {
  const { subject, view } = route;
  const c = studioCopy[locale];
  const subjectDetails = subjectCopy[locale].subjects[subject];
  const plannedSubject = learningRegistry.subjects[subject] === "planned";
  const lessons = learningRegistry.lessons.filter(lesson => lesson.subject === subject);
  const categories = [...new Set(learningRegistry.mathematicsPractice.map(family => family.category))];
  const [labIndex, selectLab] = useState(0);
  const practice = () => onNavigate(subject, "practice");

  if (view === "home") {
    return <section className="studio-hero" aria-labelledby="studio-title">
      <div>
        <p className="studio-kicker">Focus Studio · {subjectDetails.label}</p>
        <h1 id="studio-title" tabIndex={-1}>{c.home}</h1>
        <p>{c.intro}</p>
        <div className="studio-actions">
          {bookmark && <button className="studio-primary" onClick={() => onNavigate(bookmark.subject, bookmark.view)}>{c.resume}</button>}
          <button onClick={() => onNavigate(subject, "learn")}>{c.outline}</button>
          <button onClick={() => onNavigate(subject, "catalog")}>{c.catalog}</button>
        </div>
      </div>
      {subject === "mathematics" && <figure className="studio-hero-plot">
        <strong>aₙ = 2 + 1/n</strong><Plot />
        <figcaption>{c.demo}</figcaption>
      </figure>}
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
        <strong>{lesson.title[locale]}</strong>
        <small>{lesson.availability === "prototype" ? c.prototype : c.planned}</small>
        {lesson.availability === "prototype" && <ol>{lesson.stages.map(stage => <li key={stage.id}>{stage.title[locale]}</li>)}</ol>}
      </li>)}
    </ul> : <p>{c.noCourse}</p>)}
    {view === "lab" && (subject === "mathematics" ? <>
      <p>{c.prototype}</p>
      <div className="studio-actions">
        {labPresetIds.map((id, index) => <button key={id} aria-pressed={labIndex === index} onClick={() => selectLab(index)}>{labNames[index][locale === "en" ? 1 : 0]}</button>)}
      </div>
      <Lab key={labPresetIds[labIndex]} kind={labIndex} l={locale === "en" ? 1 : 0} />
    </> : <p>{c.noLab}</p>)}
    {view === "review" && <>
      <p>{c.reviewInfo}</p>
      {!plannedSubject && <div className="studio-actions"><button className="studio-primary" onClick={practice}>{c.practice}</button></div>}
    </>}
  </section>;
}

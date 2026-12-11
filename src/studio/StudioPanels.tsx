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
  "graph-domain-range": { pl: "Funkcje i wykresy", en: "Functions and graphs" },
  "one-sided-hole": { pl: "Granice funkcji i ciągłość", en: "Function limits and continuity" },
  "bowl-saddle-slices": { pl: "Funkcje dwóch zmiennych i ekstrema", en: "Two-variable functions and extrema" },
  "outlier-and-frequency": { pl: "Wartości odstające i statystyki", en: "Outliers and statistics" },
};
const MathematicsLab = lazy(() => import("../learning/labs").then(module => ({ default: module.MathematicsLab })));

const ReviewQueue = lazy(() => import("../learning/evidence/ReviewQueue"));

export const studioCopy = {
  pl: {
    learn: "Nauka", lab: "Laboratorium", review: "Powtórki", catalog: "Katalog",
    focus: "Tryb skupienia", unfocus: "Zakończ skupienie", home: "Pulpit",
    progress: "Postępy", menu: "Menu", recent: "Ostatni widok",
    resume: "Kontynuuj naukę", outline: "Ścieżka nauki",
    planned: "Planowane",
    reviewInfo: "Automatyczna kolejka powtórek jest planowana. Możesz samodzielnie wrócić do ćwiczeń.",
    noCourse: "Ścieżka nauki od podstaw jest planowana dla tego przedmiotu.",
    noLab: "Laboratoria dla tego przedmiotu są planowane.",
    noRecords: "Egzaminy i historia postępów są dostępne w Matematyce.",
    practice: "Przejdź do ćwiczeń", available: "Ćwiczenia dostępne",
  },
  en: {
    learn: "Learn", lab: "Laboratory", review: "Review", catalog: "Catalogue",
    focus: "Focus mode", unfocus: "Exit focus mode", home: "Overview",
    progress: "Progress", menu: "Menu", recent: "Last view",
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
  lastLesson?: ResumePoint;
  onDraftChange: (dirty: boolean) => void;
  onNavigate: (subject: SubjectId, view: StudioView, point?: ResumePoint, topic?: StatisticsTopic) => void;
};

function AppliedMathematicsPreview({ locale }: { locale: Locale }) {
  const pl = locale === "pl";
  return <section aria-labelledby="applied-math-title">
    <h2 id="applied-math-title">{pl ? "Matematyka w praktyce – ekonomia i finanse" : "Mathematics in Practice – Economics and Finance"}</h2>
    <p>{pl ? "Podgląd: zobacz, jaki problem rozwiązują poznawane wzory. Przykłady są uproszczone i nie wpływają na postępy ani wyniki egzaminów." : "Preview: see which problems the formulas solve. These simplified examples do not affect progress or exam results."}</p>
    <details>
      <summary>{pl ? "Układy równań: równowaga rynkowa" : "Linear systems: market equilibrium"}</summary>
      <p>{pl ? "Przy jakiej cenie p (zł za sztukę) popyt i podaż będą równe? Ilości są wyrażone w sztukach." : "At what price p (PLN per unit) will demand and supply be equal? Quantities are measured in units."}</p>
      <p>{pl ? "Popyt: Q = 100 − 2p. Podaż: Q = 20 + 2p." : "Demand: Q = 100 − 2p. Supply: Q = 20 + 2p."}</p>
      <p>{pl ? "Porównaj równania: 100 − 2p = 20 + 2p, więc 4p = 80, p = 20 i Q = 60." : "Equate the expressions: 100 − 2p = 20 + 2p, so 4p = 80, p = 20 and Q = 60."}</p>
      <p>{pl ? "Interpretacja: przy cenie 20 zł obie strony rynku planują 60 sztuk. To wynik uproszczonego modelu, a nie rzeczywista prognoza." : "Interpretation: at PLN 20 both sides plan 60 units. This is a simplified model result, not a real forecast."}</p>
    </details>
    <details>
      <summary>{pl ? "Pochodne: maksymalizacja zysku" : "Derivatives: profit maximization"}</summary>
      <p>{pl ? "Ile sztuk x wyprodukować, aby osiągnąć największy zysk? Przyjmij model zysku w zł, dla x od 0 do 200." : "How many units x should be produced to maximize profit? Assume a profit model in PLN, for x from 0 to 200."}</p>
      <p>Π(x) = −2x² + 400x − 5000</p>
      <p>Π′(x) = −4x + 400 = 0 ⇒ x = 100</p>
      <p>Π″(x) = −4; Π(100) = 15 000</p>
      <p>{pl ? "Ujemna druga pochodna oznacza, że funkcja jest ściśle wklęsła. W tym modelu optimum to 100 sztuk i 15 000 zł zysku." : "The negative second derivative means the function is strictly concave. In this model, the optimum is 100 units and PLN 15,000 profit."}</p>
    </details>
    <p>{pl ? "Planowane: macierze w analizie danych, procent składany, elastyczność cenowa, nadwyżka konsumenta i producenta, wrażliwość cen i kursów walut, regresja oraz ryzyko portfela. Laboratoria i samodzielne zadania nie są jeszcze dostępne w tej sekcji." : "Planned: matrices in data analysis, compound interest, price elasticity, consumer and producer surplus, price and FX sensitivity, regression, and portfolio risk. Interactive labs and independent exercises are not yet available in this section."}</p>
    <a href="https://github.com/eluyz/math-tutor-app/issues/363" target="_blank" rel="noopener noreferrer">{pl ? "Pełny plan rozwoju na GitHubie" : "Full development roadmap on GitHub"}</a>
  </section>;
}

export function StudioPanels({ route, locale, bookmark, lastLesson, onNavigate, onDraftChange }: PanelProps) {
  const { subject, view } = route;
  const c = studioCopy[locale];
  const subjectDetails = subjectCopy[locale].subjects[subject];
  const plannedSubject = learningRegistry.subjects[subject] === "planned";

  const [selectedLab, selectLab] = useState<LabPresetId>("sequence-approach");
  const presets = labPresetIds.filter(id => subject === "statistics" ? id === "outlier-and-frequency" : id !== "outlier-and-frequency");
  const lab = presets.find(id => id === selectedLab) ?? presets[0];
  const practice = () => onNavigate(subject, "practice");

  if (view === "home") {
    const resume = learningRegistry.lessons.find(item => item.id === lastLesson?.lessonId);
    const stage = resume?.stages.find(item => item.id === lastLesson?.stageId);
    return <section className="studio-dashboard" aria-labelledby="studio-title">
      <div>
        <p className="studio-kicker">{subjectDetails.label}</p>
        <h1 id="studio-title" tabIndex={-1}>{c.home}</h1>
        {resume && stage && <p className="studio-resume-name">{resume.title[locale]} · {stage.title[locale]}</p>}
        <div className="studio-actions">
          {resume && <button className="studio-primary" onClick={() => onNavigate("mathematics", "learn", lastLesson)}>{c.resume}</button>}
          {!resume && bookmark && <button onClick={() => onNavigate(bookmark.subject, bookmark.view, bookmark.lesson, bookmark.topic)}>{c.recent}</button>}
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
    {(view === "learn" || view === "catalog") && subject === "mathematics" && <AppliedMathematicsPreview locale={locale} />}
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
    {view === "lab" && (!plannedSubject ? <>
      {presets.length > 1 && <div className="studio-actions">
        {presets.map(id => <button key={id} aria-pressed={lab === id} onClick={() => selectLab(id)}>{labNames[id][locale]}</button>)}
      </div>}
      <Suspense fallback={null}><MathematicsLab key={lab} preset={lab} locale={locale} /></Suspense>
    </> : <p>{c.noLab}</p>)}
    {view === "review" && (subject === "mathematics" ? <Suspense fallback={null}><ReviewQueue onDraftChange={onDraftChange} /></Suspense> : <>
      <p>{c.reviewInfo}</p>
      {!plannedSubject && <div className="studio-actions"><button className="studio-primary" onClick={practice}>{c.practice}</button></div>}
    </>)}
  </section>;
}

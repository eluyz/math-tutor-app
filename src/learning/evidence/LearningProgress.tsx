import { useEffect, useState } from "react";
import { categoryTitle } from "../../catalogSearch";
import type { CategoryId } from "../../exercises";
import { loadExamHistory } from "../../exam/history";
import { useLocale } from "../../locales/LocaleProvider";
import { catalogueByLesson } from "../content/courseCatalogue";
import type { ResumePoint } from "../contracts";
import type { Snapshot } from "./model";
import { projectProgress } from "./progressProjection";
import { readEvidence, subscribeEvidence } from "./storage";

const labels = {
  pl: {
    title: "Nauka", loading: "Wczytywanie postępów…", unavailable: "Zapis nauki niedostępny.",
    empty: "Brak zapisanej aktywności w lekcjach.", viewed: "Przejrzane lekcje", supported: "Rozwiązane z pomocą",
    independent: "Rozwiązane samodzielnie", verified: "Zweryfikowane umiejętności", noVerified: "Brak potwierdzonego opanowania",
    due: "Powtórki na dziś", overdue: "Zaległe powtórki", last: "Ostatnia zapisana aktywność",
    next: "Następna lekcja", continue: "Kontynuuj lekcję", review: "Przejdź do powtórek", sections: "Według działu", section: "Dział",
    foundations: "Podstawy", matrices: "Macierze i wyznaczniki", multivariable: "Funkcje wielu zmiennych",
    exams: "Historia sprawdzianów", examEmpty: "Brak zapisanych sprawdzianów.", examUnavailable: "Historia sprawdzianów niedostępna.", openExams: "Otwórz sprawdziany",
  },
  en: {
    title: "Learning", loading: "Loading progress…", unavailable: "Learning storage unavailable.",
    empty: "No recorded lesson activity.", viewed: "Lessons viewed", supported: "Solved with assistance",
    independent: "Solved independently", verified: "Verified skills", noVerified: "No verified mastery",
    due: "Reviews due today", overdue: "Overdue reviews", last: "Last recorded activity",
    next: "Next lesson", continue: "Resume lesson", review: "Go to reviews", sections: "By section", section: "Section",
    foundations: "Foundations", matrices: "Matrices and determinants", multivariable: "Multivariable calculus",
    exams: "Exam history", examEmpty: "No saved exams.", examUnavailable: "Exam history unavailable.", openExams: "Open exams",
  },
};

export default function LearningProgress({ lastLesson, onLesson, onReview, onExam }: {
  lastLesson?: ResumePoint; onLesson: (point: ResumePoint) => void; onReview: () => void; onExam: () => void;
}) {
  const { locale } = useLocale();
  const c = labels[locale];
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [exams, setExams] = useState(() => loadExamHistory(() => localStorage));
  useEffect(() => {
    let active = true;
    let read = 0;
    function refresh() {
      const current = ++read;
      setNow(Date.now());
      setExams(loadExamHistory(() => localStorage));
      void readEvidence().then(value => {
        if (active && current === read) { setFailed(false); setSnapshot(value); }
      }, () => { if (active && current === read) setFailed(true); });
    }
    refresh();
    const unsubscribe = subscribeEvidence(refresh);
    const interval = window.setInterval(refresh, 60_000);
    return () => { active = false; unsubscribe(); window.clearInterval(interval); };
  }, []);
  const progress = snapshot && projectProgress(snapshot, now);
  const next = progress?.nextLesson && catalogueByLesson.get(progress.nextLesson);
  const previous = lastLesson && catalogueByLesson.get(lastLesson.lessonId);
  const formatDate = (time: number | string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(time));
  const sectionName = (group: string) => group === "foundations" ? c.foundations : group === "matrices-and-determinants" ? c.matrices
    : group === "multivariable" ? c.multivariable : categoryTitle(group as CategoryId, locale);
  return <>
    <section className="learning-progress" aria-labelledby="learning-progress-title">
      <h2 id="learning-progress-title">{c.title}</h2>
      {failed && <p role="status">{c.unavailable}</p>}
      {!snapshot && !failed && <p role="status">{c.loading}</p>}
      {snapshot && progress && <>
        {!snapshot.seq && <p>{c.empty}</p>}
        {snapshot.seq > 0 && <dl className="learning-progress-counts">
          {[[c.viewed, progress.lessons], [c.supported, progress.supported], [c.independent, progress.independent],
            [c.verified, c.noVerified], [c.due, progress.due], [c.overdue, progress.overdue]].map(([label, count]) =>
            <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
        </dl>}
        {progress.lastActivity > 0 && <p>{c.last} · <time dateTime={new Date(progress.lastActivity).toISOString()}>{formatDate(progress.lastActivity)}</time></p>}
        <div className="studio-actions">
          {previous && lastLesson && <button type="button" onClick={() => onLesson(lastLesson)}>{c.continue} · {previous.title[locale]}</button>}
          {next && <button type="button" onClick={() => onLesson({ lessonId: next.registryLessonId, stageId: "foundations" })}>{c.next} · {next.title[locale]}</button>}
          {(progress.due > 0 || progress.overdue > 0) && <button type="button" onClick={onReview}>{c.review}</button>}
        </div>
        {snapshot.seq > 0 && <details>
          <summary>{c.sections}</summary>
          <table><thead><tr>{[c.section, c.viewed, c.supported, c.independent].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{progress.groups.filter(group => group.lessons || group.supported || group.independent).map(row =>
            <tr key={row.group}><th scope="row">{sectionName(row.group)}</th><td>{row.lessons}</td><td>{row.supported}</td><td>{row.independent}</td></tr>)}</tbody></table>
        </details>}
      </>}
    </section>
    <section className="learning-progress" aria-labelledby="learning-exams-title">
      <h2 id="learning-exams-title">{c.exams}</h2>
      {exams.issue ? <p role="status">{c.examUnavailable}</p> : exams.history.reports.length === 0 ? <p>{c.examEmpty}</p>
        : <ul>{[...exams.history.reports].reverse().slice(0, 3).map(report =>
          <li key={report.id}><time dateTime={report.completedAt}>{formatDate(report.completedAt)}</time> · {report.correct} / {report.total}</li>)}</ul>}
      <div className="studio-actions"><button type="button" onClick={onExam}>{c.openExams}</button></div>
    </section>
  </>;
}

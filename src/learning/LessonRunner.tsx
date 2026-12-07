import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MatrixDisplay } from "../MatrixDisplay";
import { AnswerFields } from "../AnswerFields";
import { emptyAnswer } from "../answers";
import { checkAnswer, getAnswerSpec, type CheckResult } from "../exercises";
import { allTemplates, type GeneratedTask } from "../generators";
import { catalogueByLesson, practiceFor } from "./content/courseCatalogue";
import type { MathPractice } from "./lessonPractice";
import { useLocale } from "../locales/LocaleProvider";
import { familyTitle, localizeTask } from "../locales/catalog";
import { hasUnsubmittedAnswer } from "../navigation/unsavedWork";
import { SolutionPanel } from "../solutions/SolutionPanel";

import { MathNotation } from "./MathNotation";
import { type AuthoredStage, type PaperQuestion } from "./content/beginner";
import { stageIds, type ResumePoint, type StageId } from "./contracts";
import { learningRegistry } from "./registry";
import { courseByContent, courseByLesson, type CourseLesson } from "./content/adapter";
import { lessonPractice, lessonVariants } from "./lessonPractice";
import { commitEvidence } from "./evidence/storage";
import { useEvidenceTask } from "./evidence/useEvidenceTask";
import { methodCopy } from "./evidence/reviewPolicy";
import type { Attempt, Context, Method } from "./evidence/model";
import type { SkillId } from "./contracts";
import { lessonCopy } from "./lessonCopy";
import "./lesson.css";

const MathematicsLab = lazy(() => import("./labs").then(module => ({ default: module.MathematicsLab })));

function PaperReview({ question, onReview }: { question: PaperQuestion; onReview: () => void }) {
  const { locale } = useLocale();
  const c = lessonCopy[locale];
  const [hint, setHint] = useState(0);
  const [revealed, setRevealed] = useState(false);
  return <section className="lesson-question">
    <h3>{c.paper}</h3>
    <p>{question.prompt[locale]}</p>
    <p className="lesson-muted">{c.paperHelp}</p>
    {question.hints?.slice(0, hint).map((text, index) => <p role="status" key={index}>{text[locale]}</p>)}
    <div className="studio-actions">
      {!revealed && hint < (question.hints?.length ?? 0) &&
        <button type="button" onClick={() => setHint(hint + 1)}>{c.showHint} {hint + 1}</button>}
      <button type="button" aria-expanded={revealed} onClick={() => { if (!revealed) onReview(); setRevealed(!revealed); }}>
        {revealed ? (locale === "pl" ? "Ukryj rozwiązanie" : "Hide solution") : c.reveal}
      </button>
    </div>
    {revealed && <div className="lesson-disclosure">
      <strong><MathNotation text={question.answer[locale]} /></strong><p>{question.solution[locale]}</p>
    </div>}
  </section>;
}

function WorkedExample({ stage }: { stage: Extract<AuthoredStage, { id: "example" }> }) {
  const { locale } = useLocale();
  const c = lessonCopy[locale];
  const [shown, setShown] = useState(0);
  return <>
    <p>{stage.prompt[locale]}</p>
    {shown > 0 && <ol className="lesson-working">
      {stage.steps.slice(0, shown).map((step, index) => <li key={index}>
        <MathNotation text={step.calculation} /><p>{step.reason[locale]}</p>
      </li>)}
    </ol>}
    {shown < stage.steps.length && <div className="studio-actions">
      <button type="button" onClick={() => setShown(shown + 1)}>{c.nextStep}</button>
      <button type="button" onClick={() => setShown(stage.steps.length)}>{c.all}</button>
    </div>}
  </>;
}

function TaskPrompt({ task }: { task: GeneratedTask }) {
  return <>
    <div className="lesson-prompt">{task.question.split("\n").map((line, index) =>
      <div key={index}><MathNotation text={line} display /></div>)}</div>
    {"matrices" in task && task.matrices && <div className="given-matrices">
      {task.matrices.map(matrix => <MatrixDisplay key={matrix.label} {...matrix} />)}
    </div>}
  </>;
}

function ReferencePractice({ defaults, available, skillId, context, onDraftChange, showSolution, preferredId }: {
  defaults: readonly MathPractice[]; available: readonly MathPractice[];
  skillId: SkillId; context: Context; onDraftChange: (dirty: boolean) => void; showSolution?: boolean; preferredId?: string;
}) {
  const { locale, difficultyLabels } = useLocale();
  const en = locale === "en";
  const [selected, setSelected] = useState("");
  const [dirty, setDirty] = useState(false);
  const target = available.find(item => `${item.familyId}:${item.difficulty}` === selected);
  const variants = lessonVariants(target ? [target] : defaults, preferredId);
  return <>
    {variants.length > 0 && <EvidencePractice key={selected} variants={variants} skillId={skillId}
      context={target && context === "independent" && !defaults.some(item => item.familyId === target.familyId && item.difficulty === target.difficulty) ? "guided" : context}
      onDraftChange={value => { setDirty(value); onDraftChange(value); }} showSolution={showSolution} />}
    {(available.length > 1 || (available.length === 1 && defaults.length === 0)) && <div className="lesson-types">
      <label htmlFor="lesson-task-type">{en ? "Task types" : "Typy zadań"}</label>
      <select id="lesson-task-type" value={selected} onChange={event => {
        if (dirty && !window.confirm(lessonCopy[locale].discard)) return;
        setSelected(event.currentTarget.value);
      }}>
        <option value="">{en ? "Suggested tasks" : "Proponowane zadania"}</option>
        {[...new Set(available.map(ref => ref.familyId))].map(id => {
          const family = allTemplates.find(template => template.id === id)!;
          return <optgroup label={familyTitle(family, locale)} key={id}>
            {available.filter(ref => ref.familyId === id).map(ref => <option key={ref.difficulty} value={`${id}:${ref.difficulty}`}>
              {familyTitle(family, locale)} · {difficultyLabels[ref.difficulty]}
            </option>)}
          </optgroup>;
        })}
      </select>
    </div>}
  </>;
}

function ReferenceStage({ lesson, stageId, onDraftChange }: {
  lesson: Extract<CourseLesson, { mode: "reference" }>;
  stageId: StageId;
  onDraftChange: (dirty: boolean) => void;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const stage = lesson.stages.find(item => item.id === stageId)!;
  const record = catalogueByLesson.get(lesson.registryLessonId)!;
  const related = lesson.coverage.practiceScope === "related-only";
  const scored = !related && (stageId === "guided" || stageId === "independent" || stageId === "retention");
  const context = scored ? stageId === "guided" ? "guided" : "independent" : "worked";
  return <>
    {!record.catalogBacked && <p>{lesson.objective[locale]}</p>}
    {record.boundary && <p>{record.boundary[locale]}</p>}
    {stage.explanation && <p>{stage.explanation[locale]}</p>}
    {stage.prompt && <p>{stage.prompt[locale]}</p>}
    <p>{related
      ? en ? "Related practice. This lesson’s method is checked on paper." : "Powiązane ćwiczenie. Metodę z tej lekcji sprawdź na kartce."
      : lesson.coverage.practiceScope === "supported-subset"
        ? en ? "Automatic checking covers part of this topic. Check the method on paper."
          : "Automatyczne sprawdzanie obejmuje część tematu. Metodę sprawdź na kartce."
        : en ? "The app checks the result. Justify your method on paper." : "Aplikacja sprawdza wynik. Uzasadnij metodę na kartce."}</p>
    <ReferencePractice defaults={record.catalogBacked ? lesson.practice.slice(0, 1) : lesson.practice}
      available={practiceFor(record.familyRefs)} skillId={lesson.skillId} context={context}
      onDraftChange={onDraftChange} showSolution={stageId !== "intuition"} />
  </>;
}

export function EvidencePractice({ variants, skillId, context, onDraftChange, showSolution = true, reviewId }: {
  variants: readonly GeneratedTask[]; skillId: SkillId; context: Context;
  onDraftChange: (dirty: boolean) => void; showSolution?: boolean; reviewId?: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const { task, attempt, epoch, failed, loading, next } = useEvidenceTask(variants, skillId, context, reviewId);
  const [dirty, setDirty] = useState(false);
  if (!task || !attempt || failed) return <p role="status">{failed
    ? en ? "Learning storage unavailable." : "Zapis nauki niedostępny."
    : loading ? en ? "Loading exercise…" : "Wczytywanie zadania…"
    : en ? "No fresh variants." : "Brak świeżych wariantów."}</p>;
  const localized = localizeTask(task, locale);
  return <>
    {!attempt.fresh && <p role="status">{en ? "No fresh variants. This item is for practice." : "Brak świeżych wariantów. To zadanie służy ćwiczeniu."}</p>}
    {context === "worked"
      ? <section className="lesson-question">
        <TaskPrompt task={localized} />
        {showSolution && <SolutionPanel key={task.id} task={localized} inSession={false} fullReveal onReveal={() => {}} />}
      </section>
      : <GeneratedPractice key={attempt.id} task={task} attempt={attempt} epoch={epoch!}
          onDraftChange={value => { setDirty(value); onDraftChange(value); }} />}
    {!dirty && attempt.fresh && context !== "review" && <button type="button" onClick={next}>
      {en ? "Next variant" : "Kolejny wariant"}
    </button>}
  </>;
}

function GeneratedPractice({ task, attempt, epoch, onDraftChange }: { task: GeneratedTask; attempt: Attempt; epoch: string; onDraftChange: (dirty: boolean) => void }) {
  const { locale, copy } = useLocale();
  const c = lessonCopy[locale];
  const localized = localizeTask(task, locale);
  const spec = getAnswerSpec(localized);
  const [answer, setAnswer] = useState(() => emptyAnswer(spec));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reason, setReason] = useState("");
  const [methodWrong, setMethodWrong] = useState(false);
  const [result, setResult] = useState<CheckResult["kind"] | null>(null);
  const [hints, setHints] = useState(0);
  const [storageFailed, setStorageFailed] = useState(false);
  const [credit, setCredit] = useState<Attempt["credited"]>(null);
  const unsaved = useRef(false);
  const busy = useRef(false);
  const draftHandler = useRef(onDraftChange);
  draftHandler.current = onDraftChange;
  const pendingHelp = useRef(Promise.resolve());
  const markHelp = () => {
    pendingHelp.current = pendingHelp.current.then(async () => {
      try {
        await commitEvidence(crypto.randomUUID(), { kind: "help", attemptId: attempt.id }, Date.now(), epoch);
      } catch {
        unsaved.current = true;
        setStorageFailed(true);
      }
    });
  };
  const dirty = hasUnsubmittedAnswer(answer, submitted);
  useLayoutEffect(() => {
    draftHandler.current(dirty);
    return () => draftHandler.current(false);
  }, [dirty]);
  const message = result === "correct" && methodWrong ? methodCopy[locale].wrong : result === "correct" ? c.correct : result === "incorrect" ? c.wrong : result === "invalid" ? checkAnswer(localized, answer, copy.feedback).message : "";
  return <section className="lesson-question lesson-generated">
    <h3>{c.exact}</h3>
    <TaskPrompt task={localized} />
    <form aria-busy={saving} onSubmit={async event => {
      event.preventDefault();
      if (busy.current) return;
      busy.current = true;
      setSaving(true);
      const checked = checkAnswer(localized, answer, copy.feedback);
      const method: Method = attempt.context !== "review" ? "unassessed" : reason === "normalize" ? "justified" : "needs-work";
      try {
        await pendingHelp.current;
        if (!unsaved.current) {
          const saved = await commitEvidence(crypto.randomUUID(), {
            kind: "answer", attemptId: attempt.id, outcome: checked.kind, method,
          }, Date.now(), epoch);
          setCredit(saved.attempt?.credited ?? null);
        }
      } catch {
        unsaved.current = true;
        setStorageFailed(true);
      } finally { busy.current = false; setSaving(false); }
      setMethodWrong(method === "needs-work");
      setSubmitted(checked.kind !== "invalid");
      setResult(checked.kind);
    }}>
      {attempt.context === "review" && <fieldset className="review-method">
        <legend>{methodCopy[locale].label}</legend>
        {(["substitute", "normalize", "drop"] as const).map(option => <label key={option}>
          <input type="radio" name="review-method" value={option} checked={reason === option} required
            onChange={() => { if (busy.current) return; setReason(option); setSubmitted(false); setResult(null); }} />
          {methodCopy[locale][option]}
        </label>)}
      </fieldset>}
      <AnswerFields spec={spec} value={answer} idPrefix="lesson-" fractionInput
        scalarLabel={locale === "pl" ? "Wynik" : "Result"}
        invalid={result === "invalid"} feedbackId="lesson-feedback"
        onChange={value => {
          if (busy.current) return;
          setAnswer(value);
          setSubmitted(false);
          setResult(null);
        }} />
    </form>
    <p id="lesson-feedback" role="status">{message}</p>
    {credit && !storageFailed && attempt.context !== "review" && <p role="status">{credit === "independent"
      ? locale === "en" ? "Independent result saved." : "Zapisano samodzielny wynik."
      : locale === "en" ? "Practice result saved." : "Zapisano wynik ćwiczenia."}</p>}
    {storageFailed && <p role="status">{locale === "en" ? "Progress not saved." : "Nie zapisano postępu."}</p>}
    {hints > 0 && <p>{localized.hint}</p>}
    {hints > 1 && <p>{localized.nextHint}</p>}
    {hints < 2 && <div className="studio-actions"><button type="button" disabled={saving} onClick={() => { markHelp(); setHints(hints + 1); }}>{c.showHint} {hints + 1}</button></div>}
    <div inert={saving}><SolutionPanel task={localized} inSession={false} fullReveal onReveal={markHelp} notation={text => <MathNotation text={text} />} /></div>
  </section>;
}

export function LessonRunner({ point, onNavigate, onDraftChange }: {
  point: ResumePoint;
  onNavigate: (point?: ResumePoint) => void;
  onDraftChange: (dirty: boolean) => void;
}) {
  const { locale } = useLocale();
  const c = lessonCopy[locale];
  const lesson = courseByLesson.get(point.lessonId)!;
  const definition = learningRegistry.lessons.find(item => item.id === point.lessonId)!;
  const stage = lesson.mode === "authored" ? lesson.stages.find(item => item.id === point.stageId)! : undefined;
  const stageDefinition = definition.stages.find(item => item.id === point.stageId)!;
  const order = stageIds.indexOf(point.stageId);
  const binding = stageDefinition.practice ? lessonPractice[lesson.registryLessonId] : undefined;
  useEffect(() => {
    void commitEvidence(crypto.randomUUID(), { kind: "viewed", ...point }).catch(() => {});
  }, [point.lessonId, point.stageId]);
  const paperReview = () => {
    void commitEvidence(crypto.randomUUID(), { kind: "paper", ...point }).catch(() => {});
  };
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  const changeStage = (stageId: StageId) => onNavigate({ lessonId: point.lessonId, stageId });

  return <article className="studio-panel studio-enter lesson-runner" aria-labelledby="studio-title">
    <div className="lesson-heading">
      <h1 id="studio-title" ref={heading} tabIndex={-1}>{lesson.title[locale]}</h1>
      <button type="button" onClick={() => onNavigate()}>{c.catalogue}</button>
    </div>
    <div className="lesson-stage">
      <label htmlFor="lesson-stage">{c.stage} {order + 1}/{stageIds.length}</label>
      <select id="lesson-stage" aria-label={c.stage} value={point.stageId} onChange={event => changeStage(event.currentTarget.value as StageId)}>
        {definition.stages.map(item => <option value={item.id} key={item.id}>{item.title[locale]}</option>)}
      </select>
    </div>
    {lesson.mode === "reference" && <>
      {point.stageId === "intuition" && stageDefinition.labPresetId && <Suspense fallback={null}><MathematicsLab preset={stageDefinition.labPresetId} locale={locale} /></Suspense>}
      <ReferenceStage lesson={lesson} stageId={point.stageId} onDraftChange={onDraftChange} />
    </>}
    {stage?.id === "foundations" && <>
      <p>{lesson.objective[locale]}</p>
      <p>{stage.explanation[locale]}</p>
      <details>
        <summary>{c.commonError}</summary>
        <p><MathNotation text={stage.typicalError.incorrect} /></p>
        <p>{stage.typicalError.correction[locale]}</p>
      </details>
    </>}
    {point.stageId === "foundations" && lesson.prerequisites.length > 0 && <details>
        <summary>{c.prereq}</summary>
        <ul>{lesson.prerequisites.map(id => {
          const prerequisite = courseByContent.get(id)!;
          return <li key={id}><button type="button" onClick={() => onNavigate({ lessonId: prerequisite.registryLessonId, stageId: "foundations" })}>
            {prerequisite.title[locale]}
          </button></li>;
        })}</ul>
      </details>}
    {stage?.id === "intuition" && <>
      <p>{stage.prompt[locale]}</p>
      {stageDefinition.labPresetId && <Suspense fallback={null}><MathematicsLab preset={stageDefinition.labPresetId} locale={locale} /></Suspense>}
    </>}
    {stage?.id === "example" && <WorkedExample stage={stage} />}
    {(stage?.id === "guided" || stage?.id === "retention") && <PaperReview question={stage.question} onReview={paperReview} />}
    {stage?.id === "independent" && <>
      <ReferencePractice defaults={binding ? [binding] : []} preferredId={binding?.taskId}
        available={practiceFor(catalogueByLesson.get(lesson.registryLessonId)!.familyRefs)}
        skillId={lesson.skillId} context="independent" onDraftChange={onDraftChange} />
      <p>{stage.methodPrompt[locale]}</p>
      {stage.questions.map(question => <PaperReview key={question.id} question={question} onReview={paperReview} />)}
    </>}
    <div className="studio-actions lesson-next">
      {order > 0 && <button type="button" onClick={() => changeStage(stageIds[order - 1])}>{c.previous}</button>}
      {order < stageIds.length - 1
        ? <button className="studio-primary" type="button" onClick={() => changeStage(stageIds[order + 1])}>{c.next}</button>
        : <button className="studio-primary" type="button" onClick={() => onNavigate()}>{c.catalogue}</button>}
    </div>
  </article>;
}

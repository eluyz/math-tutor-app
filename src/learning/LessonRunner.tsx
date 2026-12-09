import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { solutionFor } from "../solutions/model";
import { displayedMatrixNextHint } from "../education/matrixHintDisplay";
import { inspectMistake } from "../diagnostics/model";
import { conceptGuide } from "./content/conceptGuides";
import { firstWorkedVariant, matchesLessonScope, scopedVariants } from "./content/methodScope";
import { TaskVisuals } from "../TaskVisuals";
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

import { MathNotation, TaskNotation } from "./MathNotation";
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

function PaperReview({ question, onReview, independent = false }: { question: PaperQuestion; onReview: () => void; independent?: boolean }) {
  const { locale } = useLocale();
  const c = lessonCopy[locale];
  const [hint, setHint] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [guided, setGuided] = useState(!independent);
  const toggle = () => { if (!revealed) onReview(); setRevealed(!revealed); };
  return <section className="lesson-question">
    <h3>{c.paper}</h3>
    <p><MathNotation text={question.prompt[locale]} /></p>
    <p className="lesson-muted">{c.paperHelp}</p>
    {question.hints?.slice(0, hint).map((text, index) => <p role="status" key={index}><MathNotation text={text[locale]} /></p>)}
    <div className="studio-actions">
      {guided && !revealed && hint < (question.hints?.length ?? 0) &&
        <button type="button" onClick={() => setHint(hint + 1)}>{c.showHint} {hint + 1}</button>}
      {guided || revealed
        ? <button type="button" aria-expanded={revealed} onClick={toggle}>
          {revealed ? (locale === "pl" ? "Ukryj rozwiązanie" : "Hide solution") : c.reveal}
        </button>
        : <>
          <button type="button" onClick={toggle}>{c.comparePaper}</button>
          <button type="button" onClick={() => setGuided(true)}>{c.studyWithHelp}</button>
        </>}
    </div>
    {revealed && <div className="lesson-disclosure">
      <strong><MathNotation text={question.answer[locale]} /></strong><p><MathNotation text={question.solution[locale]} /></p>
    </div>}
  </section>;
}

function WorkedExample({ stage }: { stage: Extract<AuthoredStage, { id: "example" }> }) {
  const { locale } = useLocale();
  const c = lessonCopy[locale];
  const [shown, setShown] = useState(0);
  return <>
    {shown > 0 && <ol className="lesson-working">
      {stage.steps.slice(0, shown).map((step, index) => <li key={index}>
        <MathNotation text={step.calculation} /><p><MathNotation text={step.reason[locale]} /></p>
      </li>)}
    </ol>}
    {shown < stage.steps.length && <div className="studio-actions">
      <button type="button" onClick={() => setShown(shown + 1)}>{c.nextStep}</button>
      <button type="button" onClick={() => setShown(stage.steps.length)}>{c.all}</button>
    </div>}
  </>;
}

function TaskPrompt({ task }: { task: GeneratedTask }) {
  const { locale } = useLocale();
  return <>
    <div className="lesson-prompt"><TaskNotation text={task.question} /></div>
    <TaskVisuals task={task} locale={locale} />
  </>;
}

function ReferencePractice({ defaults, available, skillId, context, onDraftChange, showSolution, preferredId, lessonId, excludeKey }: {
  defaults: readonly MathPractice[]; available: readonly MathPractice[];
  skillId: SkillId; context: Context; onDraftChange: (dirty: boolean) => void; showSolution?: boolean; preferredId?: string;
  lessonId: ResumePoint["lessonId"]; excludeKey?: string;
}) {
  const { locale, difficultyLabels } = useLocale();
  const en = locale === "en";
  const [selected, setSelected] = useState("");
  const [dirty, setDirty] = useState(false);
  const eligible = available.filter(ref => scopedVariants(ref, lessonId).some(task => task.contentKey !== excludeKey));
  const target = eligible.find(item => `${item.familyId}:${item.difficulty}` === selected);
  const scoped = (refs: readonly MathPractice[]) => lessonVariants(refs, preferredId)
    .filter(task => task.contentKey !== excludeKey && matchesLessonScope(lessonId, task));
  const suggested = scoped(defaults);
  const variants = target ? scoped([target]) : suggested.length || !defaults.length ? suggested : scoped(eligible.slice(0, 1));
  return <>
    {variants.length > 0 && <EvidencePractice key={selected} variants={variants} skillId={skillId}
      context={target && context === "independent" && !defaults.some(item => item.familyId === target.familyId && item.difficulty === target.difficulty) ? "practice" : context}
      onDraftChange={value => { setDirty(value); onDraftChange(value); }} showSolution={showSolution} />}
    {variants.length === 0 && defaults.length > 0 && <p role="status">{en ? "No suitable variant." : "Brak odpowiedniego wariantu."}</p>}
    {(eligible.length > 1 || (eligible.length === 1 && defaults.length === 0)) && <div className="lesson-types">
      <label htmlFor="lesson-task-type">{en ? "Task types" : "Typy zadań"}</label>
      <select id="lesson-task-type" value={selected} onChange={event => {
        if (dirty && !window.confirm(lessonCopy[locale].discard)) return;
        setSelected(event.currentTarget.value);
      }}>
        <option value="">{en ? "Suggested tasks" : "Proponowane zadania"}</option>
        {[...new Set(eligible.map(ref => ref.familyId))].map(id => {
          const family = allTemplates.find(template => template.id === id)!;
          return <optgroup label={familyTitle(family, locale)} key={id}>
            {eligible.filter(ref => ref.familyId === id).map(ref => <option key={ref.difficulty} value={`${id}:${ref.difficulty}`}>
              {familyTitle(family, locale)} · {difficultyLabels[ref.difficulty]}
            </option>)}
          </optgroup>;
        })}
      </select>
    </div>}
  </>;
}

function ReferenceStage({ lesson, stageId, onDraftChange, worked, workedKey }: {
  lesson: Extract<CourseLesson, { mode: "reference" }>;
  stageId: StageId;
  worked: ReturnType<typeof useEvidenceTask>; workedKey?: string;
  onDraftChange: (dirty: boolean) => void;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const stage = lesson.stages.find(item => item.id === stageId)!;
  const record = catalogueByLesson.get(lesson.registryLessonId)!;
  const related = lesson.coverage.practiceScope === "related-only";
  const study = stageId === "foundations" || stageId === "intuition" || stageId === "example";
  const mixed = record.assessment === "mixed-no-mastery";
  const context = related ? "worked" : stageId === "guided" ? "guided"
    : stageId === "retention" || mixed ? "practice" : "independent";
  const concept = conceptGuide(lesson.id)!;
  const example = worked.task && localizeTask(worked.task, locale);
  const opening = stageId === "foundations" && example ? solutionFor(example).find(step => step.kind === "working") : undefined;
  return <>
    {!record.catalogBacked && <p><MathNotation text={lesson.objective[locale]} /></p>}
    {record.boundary && <p><MathNotation text={record.boundary[locale]} /></p>}
    {stageId === "foundations" && <>
      <p><MathNotation text={(stage.explanation ?? concept.foundation)[locale]} /></p>
      {opening && <p><MathNotation text={opening.reason} /></p>}
      {example && <details><summary>{lessonCopy[locale].commonError}</summary>
        <p><MathNotation text={example.hint} /></p><p><MathNotation text={displayedMatrixNextHint(example, locale)} /></p>
      </details>}
    </>}
    {stageId === "intuition" && <p><MathNotation text={(stage.prompt ?? concept.intuition)[locale]} /></p>}
    {stageId === "retention" && <p>{en ? "Practice now. Scheduled reviews are separate." : "Utrwalenie bieżące. Zaplanowane powtórki są osobno."}</p>}
    {mixed && <p>{en ? "Mixed practice is recorded separately from skill evidence." : "Ćwiczenia mieszane są zapisywane oddzielnie od samodzielnych wyników."}</p>}
    <p>{related
      ? en ? "Related practice. This lesson’s method is checked on paper." : "Powiązane ćwiczenie. Metodę z tej lekcji sprawdź na kartce."
      : lesson.coverage.practiceScope === "supported-subset"
        ? en ? "Automatic checking covers part of this topic. Check the method on paper."
          : "Automatyczne sprawdzanie obejmuje część tematu. Metodę sprawdź na kartce."
        : en ? "The app checks the result. Justify your method on paper." : "Aplikacja sprawdza wynik. Uzasadnij metodę na kartce."}</p>
    {study
      ? example
        ? <section className="lesson-question" data-worked-task={example.id}>
          <TaskPrompt task={example} />
          {stageId === "example" && <SolutionPanel task={example} inSession={false} fullReveal onReveal={() => {}} notation={text => <MathNotation text={text} />} />}
        </section>
        : <p role="status">{worked.failed ? en ? "Learning storage unavailable." : "Zapis nauki niedostępny."
          : worked.loading ? en ? "Loading example…" : "Wczytywanie przykładu…"
          : en ? "No suitable example." : "Brak odpowiedniego przykładu."}</p>
      : <ReferencePractice defaults={record.catalogBacked ? lesson.practice.slice(0, 1) : lesson.practice}
        available={practiceFor(record.familyRefs)} skillId={lesson.skillId} context={context}
        onDraftChange={onDraftChange} lessonId={lesson.registryLessonId} excludeKey={workedKey} />}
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
  const [validResponse, setValidResponse] = useState(false);
  const [waived, setWaived] = useState(false);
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
  const helpAvailable = waived || validResponse || (attempt.context !== "independent" && attempt.context !== "review");
  const diagnosis = result === "incorrect" ? inspectMistake(localized, answer, copy.feedback) : null;
  const message = result === "correct" && methodWrong ? methodCopy[locale].wrong : result === "correct" ? c.correct : result === "incorrect" ? c.wrong : result === "invalid" ? checkAnswer(localized, answer, copy.feedback).message : "";
  return <section className="lesson-question lesson-generated" data-task-id={task.id}>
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
      if (checked.kind !== "invalid") setValidResponse(true);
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
    {hints > 0 && <p><MathNotation text={localized.hint} /></p>}
    {hints > 1 && <p>{displayedMatrixNextHint(localized, locale)}</p>}
    {diagnosis && <details><summary>{locale === "pl" ? "Sprawdź, gdzie mógł powstać błąd" : "Check where an error may have occurred"}</summary>
      {diagnosis.kind === "possible" ? <ul>{diagnosis.candidates.map(item => <li key={item.errorCode}><MathNotation text={item.explanation} /></li>)}</ul> : <p><MathNotation text={diagnosis.explanation} /></p>}
    </details>}
    {!helpAvailable && <div className="studio-actions"><button type="button" disabled={saving} onClick={() => {
      markHelp(); setWaived(true);
    }}>{c.studyWithHelp}</button></div>}
    {helpAvailable && hints < 2 && <div className="studio-actions"><button type="button" disabled={saving} onClick={() => { markHelp(); setHints(hints + 1); }}>{c.showHint} {hints + 1}</button></div>}
    {helpAvailable && <div inert={saving}><SolutionPanel task={localized} inSession={false} fullReveal onReveal={markHelp} notation={text => <MathNotation text={text} />} /></div>}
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
  const study = order <= stageIds.indexOf("example");
  const authoredExample = lesson.mode === "authored" ? lesson.stages.find(item => item.id === "example") : undefined;
  const record = catalogueByLesson.get(lesson.registryLessonId)!;
  const workedCandidates = useMemo(() => {
    const first = lesson.mode === "reference" ? firstWorkedVariant(lesson.practice, lesson.registryLessonId) : undefined;
    return first ? [first] : [];
  }, [lesson]);
  const worked = useEvidenceTask(workedCandidates, lesson.skillId, "worked", undefined, study);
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
    <Fragment key={point.stageId}>
    {lesson.mode === "reference" && <>
      {point.stageId === "intuition" && stageDefinition.labPresetId && <Suspense fallback={null}><MathematicsLab preset={stageDefinition.labPresetId} locale={locale} /></Suspense>}
      <ReferenceStage lesson={lesson} stageId={point.stageId} onDraftChange={onDraftChange} worked={worked} workedKey={workedCandidates[0]?.contentKey} />
    </>}
    {stage?.id === "foundations" && <>
      <p><MathNotation text={lesson.objective[locale]} /></p>
      <p><MathNotation text={stage.explanation[locale]} /></p>
      <details>
        <summary>{c.commonError}</summary>
        <p><MathNotation text={stage.typicalError.incorrect} /></p>
        <p><MathNotation text={stage.typicalError.correction[locale]} /></p>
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
      <details open><summary>{c.observation}</summary><p><MathNotation text={stage.prompt[locale]} /></p></details>
      {stageDefinition.labPresetId && <Suspense fallback={null}><MathematicsLab preset={stageDefinition.labPresetId} locale={locale} /></Suspense>}
    </>}
    {study && authoredExample && <p className="lesson-prompt" data-worked-case>
      <strong>{c.workedCase}</strong>{" · "}<MathNotation text={authoredExample.prompt[locale]} />
    </p>}
    {stage?.id === "example" && <WorkedExample stage={stage} />}
    {(stage?.id === "guided" || stage?.id === "retention") && <PaperReview question={stage.question} onReview={paperReview} />}
    {stage?.id === "independent" && <>
      <ReferencePractice defaults={binding ? [binding] : []} preferredId={binding?.taskId}
        available={practiceFor(record.familyRefs)}
        skillId={lesson.skillId} context={record.assessment === "mixed-no-mastery" ? "practice" : "independent"}
        onDraftChange={onDraftChange} lessonId={lesson.registryLessonId} />
      <p><MathNotation text={stage.methodPrompt[locale]} /></p>
      {stage.questions.map(question => <PaperReview key={question.id} question={question} onReview={paperReview} independent />)}
    </>}
    </Fragment>
    <div className="studio-actions lesson-next">
      {order > 0 && <button type="button" onClick={() => changeStage(stageIds[order - 1])}>{c.previous}</button>}
      {order < stageIds.length - 1
        ? <button className="studio-primary" type="button" onClick={() => changeStage(stageIds[order + 1])}>{c.next}</button>
        : <button className="studio-primary" type="button" onClick={() => onNavigate()}>{c.catalogue}</button>}
    </div>
  </article>;
}

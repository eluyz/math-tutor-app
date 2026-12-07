import { useLayoutEffect, useState } from "react";
import { AnswerFields } from "../AnswerFields";
import { emptyAnswer } from "../answers";
import { checkAnswer, getAnswerSpec, type CheckResult } from "../exercises";
import type { GeneratedTask } from "../generators";
import { useLocale } from "../locales/LocaleProvider";
import { localizeTask } from "../locales/catalog";
import { hasUnsubmittedAnswer } from "../navigation/unsavedWork";
import { SolutionPanel } from "../solutions/SolutionPanel";
import { MathematicsLab } from "./labs";
import { MathNotation } from "./MathNotation";
import { beginnerByContentId, beginnerByLessonId, type AuthoredStage, type PaperQuestion } from "./content/beginner";
import { stageIds, type ResumePoint, type StageId } from "./contracts";
import { learningRegistry } from "./registry";
import { lessonPractice, lessonTask } from "./lessonPractice";
import "./lesson.css";

export const lessonCopy = {
  pl: {
    catalogue: "Lista lekcji", stage: "Etap lekcji", next: "Następny etap", previous: "Poprzedni etap",
    prereq: "Wymagania wstępne", paper: "Samokontrola na kartce", exact: "Zadanie sprawdzane automatycznie",
    paperHelp: "Rozwiąż na kartce, a potem porównaj tok rozumowania z rozwiązaniem.",
    reveal: "Pokaż rozwiązanie", nextStep: "Pokaż kolejny krok", all: "Pokaż wszystkie kroki",
    showHint: "Pokaż podpowiedź", correct: "Poprawny wynik.", wrong: "Wynik jest inny. Sprawdź obliczenia.",
    discard: "Przejście dalej usunie niezapisaną odpowiedź w lekcji. Kontynuować?",
    commonError: "Częsty błąd",
  },
  en: {
    catalogue: "Lesson list", stage: "Lesson stage", next: "Next stage", previous: "Previous stage",
    prereq: "Prerequisites", paper: "Paper self-check", exact: "Automatically checked exercise",
    paperHelp: "Work on paper, then compare your reasoning with the solution.",
    reveal: "Show solution", nextStep: "Show next step", all: "Show all steps",
    showHint: "Show hint", correct: "Correct answer.", wrong: "The result differs. Check your working.",
    discard: "Leaving this step will discard your unsubmitted lesson answer. Continue?",
    commonError: "Common error",
  },
};

function PaperReview({ question }: { question: PaperQuestion }) {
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
      <button type="button" aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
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

function GeneratedPractice({ task, onDraftChange }: { task: GeneratedTask; onDraftChange: (dirty: boolean) => void }) {
  const { locale, copy } = useLocale();
  const c = lessonCopy[locale];
  const localized = localizeTask(task, locale);
  const spec = getAnswerSpec(localized);
  const [answer, setAnswer] = useState(() => emptyAnswer(spec));
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<CheckResult["kind"] | null>(null);
  const [hints, setHints] = useState(0);
  const dirty = hasUnsubmittedAnswer(answer, submitted);
  useLayoutEffect(() => {
    onDraftChange(dirty);
    return () => onDraftChange(false);
  }, [dirty, onDraftChange]);
  const message = result === "correct" ? c.correct : result === "incorrect" ? c.wrong : result === "invalid" ? checkAnswer(localized, answer, copy.feedback).message : "";
  return <section className="lesson-question lesson-generated">
    <h3>{c.exact}</h3>
    <div className="lesson-prompt">{localized.question.split("\n").map((line, index) =>
      <div key={index}><MathNotation text={line} /></div>)}</div>
    <form onSubmit={event => {
      event.preventDefault();
      const checked = checkAnswer(localized, answer, copy.feedback);
      setSubmitted(checked.kind !== "invalid");
      setResult(checked.kind);
    }}>
      <AnswerFields spec={spec} value={answer} idPrefix="lesson-" fractionInput
        invalid={result === "invalid"} feedbackId="lesson-feedback"
        onChange={value => {
          setAnswer(value);
          setSubmitted(false);
          setResult(null);
        }} />
    </form>
    <p id="lesson-feedback" role="status">{message}</p>
    {hints > 0 && <p>{localized.hint}</p>}
    {hints > 1 && <p>{localized.nextHint}</p>}
    {hints < 2 && <div className="studio-actions"><button type="button" onClick={() => setHints(hints + 1)}>{c.showHint} {hints + 1}</button></div>}
    <SolutionPanel task={localized} inSession={false} onReveal={() => {}} notation={text => <MathNotation text={text} />} />
  </section>;
}

export function LessonRunner({ point, onNavigate, onDraftChange }: {
  point: ResumePoint;
  onNavigate: (point?: ResumePoint) => void;
  onDraftChange: (dirty: boolean) => void;
}) {
  const { locale } = useLocale();
  const c = lessonCopy[locale];
  const lesson = beginnerByLessonId.get(point.lessonId)!;
  const definition = learningRegistry.lessons.find(item => item.id === point.lessonId)!;
  const stage = lesson.stages.find(item => item.id === point.stageId)!;
  const stageDefinition = definition.stages.find(item => item.id === stage.id)!;
  const order = stageIds.indexOf(stage.id);
  const binding = stageDefinition.practice ? lessonPractice[lesson.registryLessonId] : undefined;
  const task = binding ? lessonTask(binding) : undefined;
  const changeStage = (stageId: StageId) => onNavigate({ lessonId: point.lessonId, stageId });

  return <article className="studio-panel studio-enter lesson-runner" aria-labelledby="studio-title">
    <div className="lesson-heading">
      <h1 id="studio-title" tabIndex={-1}>{lesson.title[locale]}</h1>
      <button type="button" onClick={() => onNavigate()}>{c.catalogue}</button>
    </div>
    <div className="lesson-stage">
      <label htmlFor="lesson-stage">{c.stage} {order + 1}/{stageIds.length}</label>
      <select id="lesson-stage" aria-label={c.stage} value={stage.id} onChange={event => changeStage(event.currentTarget.value as StageId)}>
        {definition.stages.map(item => <option value={item.id} key={item.id}>{item.title[locale]}</option>)}
      </select>
    </div>
    {stage.id === "foundations" && <>
      <p>{lesson.objective[locale]}</p>
      <p>{stage.explanation[locale]}</p>
      <details>
        <summary>{c.commonError}</summary>
        <p><MathNotation text={stage.typicalError.incorrect} /></p>
        <p>{stage.typicalError.correction[locale]}</p>
      </details>
      {lesson.prerequisites.length > 0 && <details>
        <summary>{c.prereq}</summary>
        <ul>{lesson.prerequisites.map(id => {
          const prerequisite = beginnerByContentId.get(id)!;
          return <li key={id}><button type="button" onClick={() => onNavigate({ lessonId: prerequisite.registryLessonId, stageId: "foundations" })}>
            {prerequisite.title[locale]}
          </button></li>;
        })}</ul>
      </details>}
    </>}
    {stage.id === "intuition" && <>
      <p>{stage.prompt[locale]}</p>
      {stageDefinition.labPresetId && <MathematicsLab preset={stageDefinition.labPresetId} locale={locale} />}
    </>}
    {stage.id === "example" && <WorkedExample stage={stage} />}
    {(stage.id === "guided" || stage.id === "retention") && <PaperReview question={stage.question} />}
    {stage.id === "independent" && <>
      {task && <GeneratedPractice task={task} onDraftChange={onDraftChange} />}
      <p>{stage.methodPrompt[locale]}</p>
      {/* Retain a paper transfer check and use the registered task for the overlapping drill. */}
      {stage.questions.filter((_, index) => !task || index === 1).map(question => <PaperReview key={question.id} question={question} />)}
    </>}
    <div className="studio-actions lesson-next">
      {order > 0 && <button type="button" onClick={() => changeStage(stageIds[order - 1])}>{c.previous}</button>}
      {order < stageIds.length - 1
        ? <button className="studio-primary" type="button" onClick={() => changeStage(stageIds[order + 1])}>{c.next}</button>
        : <button className="studio-primary" type="button" onClick={() => onNavigate()}>{c.catalogue}</button>}
    </div>
  </article>;
}

import { useLocale } from "../locales/LocaleProvider";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { GeneratedTask } from "../generators";
import { formatRational as f, type AnswerSpec } from "../answers";
import { MatrixDisplay } from "../MatrixDisplay";
import { FunctionStudyGraph } from "../FunctionStudyGraph";
import { isUniversityTask } from "../university/catalog";
import { solutionFor, calculationText } from "./model";
import "./solutions.css";

const plainNotation = (text: string) => text;

export function FinalAnswer({ answer, notation = plainNotation }: { answer: AnswerSpec; notation?: (text: string) => ReactNode }) {
  const { copy } = useLocale();
  const c = copy.solution;
  const roots =
    answer.kind === "roots" && answer.context === "zeros"
      ? copy.answers.zeros
      : c;
  switch (answer.kind) {
    case "primitive":
      return <p className="solution-answer">{notation(`${answer.terms.map((term) => `${f(term.coefficient)}·${term.basis}`).join(" + ")} + C`)}</p>;
    case "system":
      return (
        <>
          <p className="solution-answer">
            {copy.answers.system[answer.classification]}
          </p>
          {answer.classification === "system-one" && (
            <dl>
              {answer.values.map((value, i) => (
                <div key={i}>
                  <dt>{notation(answer.variables[i])}</dt>
                  <dd>{notation(f(value))}</dd>
                </div>
              ))}
            </dl>
          )}
        </>
      );
    case "limit":
      return (
        <p className="solution-answer">
          {answer.value.kind === "finite"
            ? notation(f(answer.value.value))
            : copy.answers.limit[answer.value.kind]}
        </p>
      );
    case "scalar":
      return <p className="solution-answer">{notation(f(answer.value))}</p>;
    case "list":
      return (
        <dl>
          {answer.values.map((value, i) => (
            <div key={i}>
              <dt>{notation(answer.labels[i])}</dt>
              <dd>{notation(f(value))}</dd>
            </div>
          ))}
        </dl>
      );
    case "matrix":
      return <MatrixDisplay label="wynikowa" values={answer.values} />;
    case "choice":
      return (
        <p className="solution-answer">
          {
            notation(answer.options.find((option) => option.value === answer.value)?.label ?? "")
          }
        </p>
      );
    case "multi-choice":
      return <dl className="graph-properties-solution">{answer.fields.map(field=><div key={field.id}>
        <dt>{notation(field.label)}</dt>
        <dd>{notation(field.options.find(option=>option.value===field.value)?.label ?? "")}</dd>
      </div>)}</dl>;
    case "roots":
      return (
        <p className="solution-answer">
          {answer.values.length === 0
            ? roots.none
            : answer.values.length === 1
              ? notation(`${roots.double}: x₀ = ${f(answer.values[0])}`)
              : notation(`${roots.two}: x₁ = ${f(answer.values[0])}; x₂ = ${f(answer.values[1])}`)}
        </p>
      );
  }
}
export function SolutionPanel({
  task,
  inSession,
  onReveal,
  notation = plainNotation,
  fullReveal = false,
}: {
  task: GeneratedTask;
  inSession: boolean;
  onReveal: () => void;
  fullReveal?: boolean;
  notation?: (text: string) => ReactNode;
}) {
  const { copy, locale } = useLocale();
  const c = copy.solution;
  const [opened, setOpened] = useState(false);
  const solution = opened ? solutionFor(task) : null;
  const [visible, setVisible] = useState(0);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (visible)
      panel.current
        ?.querySelectorAll<HTMLElement>("h5")
        .item(visible - 1)
        ?.focus();
  }, [visible]);
  return (
    <section ref={panel} className="solution-panel" aria-label={c.name}>
      {!solution ? (
        <>
          {inSession && <p id="solution-warning">{c.warning}</p>}
          <div className="solution-reveal-options">
            <button
              type="button"
              aria-describedby={inSession ? "solution-warning" : undefined}
              onClick={() => {
                onReveal();
                setOpened(true);
                setVisible(1);
              }}
            >
              {c.show}
            </button>
            {fullReveal && <button type="button" onClick={() => {
              const total = solutionFor(task).length;
              onReveal();
              setOpened(true);
              setVisible(total);
            }}>
              {locale === "pl" ? "Pokaż pełne rozwiązanie" : "Show full solution"}
            </button>}
          </div>
        </>
      ) : (
        <>
          <h4>{c.name}</h4>
          {isUniversityTask(task) && (task.university.kind === "analysis-study-quartic" ||
            task.university.kind === "analysis-study-rational-shift") && (
            <FunctionStudyGraph problem={task.university} locale={locale}/>
          )}
          <p role="status">{c.status(visible, solution.length)}</p>
          <ol>
            {solution.slice(0, visible).map((step, i) => (
              <li
                key={i}
                className={
                  step.kind === "answer" ? "solution-final" : undefined
                }
              >
                <h5 tabIndex={-1}>
                  {c.step(i + 1)} {notation(step.action)}
                </h5>
                <p>{notation(step.reason)}</p>
                {step.kind === "working" ? (
                  step.calculations.map((calculation, j) => (
                    <p className="solution-calculation" key={j}>
                      {notation(calculationText(calculation))}
                    </p>
                  ))
                ) : (
                  <FinalAnswer answer={step.answer} notation={notation} />
                )}
              </li>
            ))}
          </ol>
          <div className="hint-actions">
            <button
              type="button"
              disabled={visible >= solution.length}
              onClick={() =>
                setVisible((n) => Math.min(n + 1, solution.length))
              }
            >
              {c.next}
            </button>
            <button
              type="button"
              disabled={visible >= solution.length}
              onClick={() => setVisible(solution.length)}
            >
              {c.all}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

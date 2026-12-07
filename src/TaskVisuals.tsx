import { IntegratedGraphDisplay } from "./IntegratedGraphDisplay";
import { IntegratedJumpDisplay } from "./IntegratedJumpDisplay";
import { JumpGapUnboundedDisplay } from "./university/graphJumpGapUnboundedDisplay";
import { MatrixDisplay } from "./MatrixDisplay";
import { DeterminantDisplay } from "./DeterminantDisplay";
import { RadicalDeterminantDisplay } from "./RadicalDeterminantDisplay";
import { FunctionGraphDisplay } from "./FunctionGraphDisplay";
import { GraphGapDisplay } from "./GraphGapDisplay";
import { PuncturedSymmetryDisplay } from "./PuncturedSymmetryDisplay";
import { AsymptoteRangeDisplay } from "./AsymptoteRangeDisplay";
import { IntegratedAsymptoteDisplay } from "./IntegratedAsymptoteDisplay";
import { EvenOpenRangeDisplay } from "./university/graphEvenOpenRangeDisplay";
import { SingleHoleRecoveryDisplay } from "./university/graphSingleHoleRecoveryDisplay";
import { DerivativeSketchDisplay } from "./DerivativeSketchDisplay";
import { isUniversityTask } from "./university/catalog";
import { LinearAlgebraDisplay } from "./LinearAlgebraDisplay";
import { isLinearAlgebraProblem, isFunctionGraphProblem } from "./university/schema";
import type { GeneratedTask } from "./generators";
import type { Locale } from "./locales/types";

export function TaskVisuals({ task, locale }: { task: GeneratedTask; locale: Locale }) {
  return <>
    {isUniversityTask(task) && (isFunctionGraphProblem(task.university)) && (
      <FunctionGraphDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-integrated-jump" && (
      <IntegratedJumpDisplay problem={task.university} locale={locale}/>
    )}
    {isUniversityTask(task) && task.university.kind === "function-jump-gap-unbounded" && (
      <JumpGapUnboundedDisplay problem={task.university} locale={locale}/>
    )}
    {isUniversityTask(task) && task.university.kind === "function-integrated-properties" && (
      <IntegratedGraphDisplay problem={task.university} locale={locale}/>
    )}
    {isUniversityTask(task) && task.university.kind === "function-integrated-asymptotes" && (
      <IntegratedAsymptoteDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-even-open-range" && (
      <EvenOpenRangeDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-single-hole-recovery" && (
      <SingleHoleRecoveryDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-asymptote-range" && (
      <AsymptoteRangeDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && (task.university.kind === "function-punctured-symmetry" || task.university.kind === "function-integrated-punctures") && (
      <PuncturedSymmetryDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-disconnected-injectivity" && (
      <GraphGapDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-disconnected-monotonicity" && (
      <GraphGapDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-disconnected-range" && (
      <GraphGapDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "function-disconnected-domain" && (
      <GraphGapDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "derivative-sign-sketch" && (
      <DerivativeSketchDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "determinant" && (
      <DeterminantDisplay matrix={task.university.matrix} locale={locale} />
    )}
    {isUniversityTask(task) && task.university.kind === "determinant-radical-two" && (
      <RadicalDeterminantDisplay problem={task.university} locale={locale} />
    )}
    {isUniversityTask(task) && isLinearAlgebraProblem(task.university) && (
      <LinearAlgebraDisplay problem={task.university} />
    )}
    {"matrices" in task && task.matrices && (
      <div className="given-matrices">
        {task.matrices.map((matrix) => (
          <MatrixDisplay key={matrix.label} {...matrix} />
        ))}
      </div>
    )}
  </>;
}

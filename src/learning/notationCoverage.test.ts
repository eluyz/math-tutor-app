import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { allTemplates, taskPool } from "../generators";
import { localizeTask } from "../locales/catalog";
import { calculationText, solutionFor } from "../solutions/model";
import { StatisticsPractice } from "../statistics/StatisticsPractice";
import { statisticsCurriculum, type StatisticsTopic } from "../statistics/curriculum";
import { course } from "./content/adapter";
import { conceptGuide } from "./content/conceptGuides";
import { labPresetIds } from "./contracts";
import { MathematicsLab } from "./labs";
import { MathNotation, TaskNotation } from "./MathNotation";
import { mathSpans, normalizeMath } from "./mathText";

const locales = ["pl", "en"] as const;
const nested = /\[\[[^\]]+\][,;]\s*\[/;
const markup = (text: string) => renderToStaticMarkup(createElement(MathNotation, { text }));

test("audits all native mathematical family/level presentations in both languages", () => {
  const missingMatrices = new Set<string>();
  const fallbacks = new Set<string>();
  let pairs = 0;
  let fragments = 0;
  for (const family of allTemplates) for (const level of family.supportedDifficulties) {
    const task = taskPool(family.category, level).find(item => item.templateId === family.id)!;
    pairs++;
    for (const locale of locales) {
      const local = localizeTask(task, locale);
      const steps = solutionFor(local);
      const texts = [local.question, local.hint, local.nextHint, ...steps.flatMap(step =>
        [step.action, step.reason, ...(step.kind === "working" ? step.calculations.map(calculationText) : [])])];
      for (const text of texts) {
        fragments++;
        const rendered = text === local.question ? renderToStaticMarkup(createElement(TaskNotation, { text })) : markup(text);
        if (rendered.includes("data-math-fallback")) fallbacks.add(`${family.id}/${level}/${locale}: ${text}`);
        if (nested.test(normalizeMath(text)) && !rendered.includes("<mtable")) missingMatrices.add(`${family.id}/${level}/${locale}: ${text}`);
      }
    }
  }
  expect(allTemplates).toHaveLength(266);
  expect(pairs).toBe(857);
  expect([...missingMatrices]).toEqual([]);
  expect([...fallbacks]).toEqual([]);
  console.info(`Notation inventory: ${pairs} native Mathematics family/level pairs, ${fragments} bilingual prompt, hint and solution fragments`);
}, 120_000);

test("audits all learning routes and renders the nine labs and six Statistics topics in PL/EN", () => {
  let fragments = 0;
  const failures: string[] = [];
  function visit(value: unknown, route: string) {
    if (typeof value === "string") {
      fragments++;
      const rendered = renderToStaticMarkup(createElement(TaskNotation, { text: value }));
      if (rendered.includes("data-math-fallback") || nested.test(normalizeMath(value)) && !rendered.includes("<mtable")) {
        failures.push(`${route}: ${[...rendered.matchAll(/data-math-fallback="[^"]*">([^<]+)/g)].map(match => match[1]).join(" | ") || value}`);
      }
    } else if (value && typeof value === "object") {
      for (const field of Object.values(value)) visit(field, route);
    }
  }
  for (const entry of course) {
    visit(entry.stages, entry.id);
    if (entry.mode === "reference") visit(conceptGuide(entry.id), entry.id);
  }
  expect(course).toHaveLength(112);
  expect([...new Set(failures)]).toEqual([]);
  expect(labPresetIds).toHaveLength(9);
  const topics = statisticsCurriculum.flatMap<StatisticsTopic>(track => track.topics.filter(item => "lesson" in item).map(item => item.id));
  expect(topics).toHaveLength(6);
  for (const locale of locales) {
    for (const preset of labPresetIds) {
      const rendered = renderToStaticMarkup(createElement(MathematicsLab, { preset, locale }));
      expect(rendered).toContain("mt-lab");
      expect(rendered, preset).not.toContain("data-math-fallback");
      if (preset === "bowl-saddle-slices") expect(rendered).toContain("<mtable><mtr>");
      if (preset === "outlier-and-frequency") expect(rendered).toContain("<mfrac>");
      if (preset === "line-intersections") expect(rendered).toContain('<mo fence="true" stretchy="true" symmetric="true" style="font-size:3.3em">{</mo><mtable columnalign="right left">');
    }
    for (const topic of topics) expect(renderToStaticMarkup(createElement(StatisticsPractice, { locale, topic }))).toContain('id="statistics-question"');
  }
  expect(mathSpans("Plain instruction.")).toEqual([{ text: "Plain instruction.", math: false }]);
  console.info(`Notation routes: ${course.length} lessons, ${fragments} stage and bridge fields, ${topics.length} Statistics topics, ${labPresetIds.length} labs`);
});

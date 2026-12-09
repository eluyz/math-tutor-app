import { MathNotation } from "../MathNotation";
import { useId, type ReactNode } from "react";
import type { Locale } from "../../locales/types";
import "./labs.css";

const pick = (locale: Locale, pl: string, en: string) => locale === "pl" ? pl : en;

export type FrameProps = {
  locale: Locale; className?: string; title: string; formula: ReactNode; prediction: string;
  explanation: string; question: string; answer: string; children: ReactNode;
};
export function Frame({ locale, title, formula, prediction, explanation, question, answer, children, className }: FrameProps) {
  const titleId = useId();
  return <section className={className ? `mt-lab ${className}` : "mt-lab"} lang={locale} aria-labelledby={titleId}>
    <h2 id={titleId}>{title}</h2><p className="mt-lab-formula">{typeof formula === "string" ? <MathNotation text={formula} /> : formula}</p>
    <p><MathNotation text={prediction} /></p>{children}
    <p><MathNotation text={explanation} /></p>
    <div className="mt-lab-check">
      <h3>{pick(locale, "Sprawdź zrozumienie", "Check your understanding")}</h3>
      <p><MathNotation text={question} /></p>
      <details><summary>{pick(locale, "Pokaż wyjaśnienie", "Show explanation")}</summary><p><MathNotation text={answer} /></p></details>
    </div>
  </section>;
}
export function Readings({ items }: { items: readonly (readonly [string, ReactNode])[] }) {
  return <dl className="mt-lab-readings" aria-live="polite" aria-atomic="true">{items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}


export function Slider({ locale, label, value, min, max, step = 1, change }: {
  locale: Locale; label: string; value: number; min: number; max: number; step?: number; change: (value: number) => void;
}) {
  const reading = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format(value);
  return <label className="mt-lab-control">{label}: <strong>{reading}</strong>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={event => change(Number(event.currentTarget.value))} aria-valuetext={reading} />
  </label>;
}

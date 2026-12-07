import { useId, type ReactNode } from "react";
import type { Locale } from "../../locales/types";
import "./labs.css";

const pick = (locale: Locale, pl: string, en: string) => locale === "pl" ? pl : en;

export function Frame({ locale, title, formula, prediction, explanation, question, answer, children, className }: { locale: Locale; className?: string;
  title: string; formula: ReactNode; prediction: string; explanation: string; question: string; answer: string; children: ReactNode;
}) {
  const titleId = useId();
  return <section className={className ? `mt-lab ${className}` : "mt-lab"} lang={locale} aria-labelledby={titleId}>
    <h2 id={titleId}>{title}</h2><p className="mt-lab-formula">{formula}</p>
    <p>{prediction}</p>{children}
    <p>{explanation}</p>
    <div className="mt-lab-check">
      <h3>{pick(locale, "Sprawdź zrozumienie", "Check your understanding")}</h3>
      <p>{question}</p>
      <details><summary>{pick(locale, "Pokaż wyjaśnienie", "Show explanation")}</summary><p>{answer}</p></details>
    </div>
  </section>;
}
export function Readings({ items }: { items: readonly (readonly [string, ReactNode])[] }) {
  return <dl className="mt-lab-readings" aria-live="polite" aria-atomic="true">{items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}

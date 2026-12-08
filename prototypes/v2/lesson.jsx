import React, { useState } from "react";
import { assessAnswer, limitText } from "../../src/answers";
import {
  rationalProblem,
  presentSequence,
} from "../../src/university/sequences";
import { polynomialText } from "../../src/university/polynomial";
import { calculationText } from "../../src/solutions/types";
import { Lab } from "./graphs";

export const stages = [
  ["Podstawy", "Foundations"],
  ["Intuicja", "Intuition"],
  ["Przykład", "Example"],
  ["Z prowadzeniem", "Guided practice"],
  ["Samodzielnie", "Independent practice"],
  ["Utrwalenie", "Retention"],
];
const titles = [
  ["Co oznacza numer wyrazu?", "What does a term number mean?"],
  ["Do czego zbliżają się punkty?", "Where are the points heading?"],
  ["Jak znaleźć granicę?", "How do you find a limit?"],
  ["Wybierz pierwszy krok", "Choose your first step"],
  ["Wyznacz granicę na kartce", "Find the limit on paper"],
  ["Zaplanuj powrót do tematu", "Plan a return to the topic"],
];
export function Fraction({ top, bottom }) {
  return (
    <math display="inline">
      <mfrac>
        <mrow>
          <mtext>{top}</mtext>
        </mrow>
        <mrow>
          <mtext>{bottom}</mtext>
        </mrow>
      </mfrac>
    </math>
  );
}
function Guide({ l }) {
  const [method, setMethod] = useState(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const t = (pl, en) => (l ? en : pl);
  return (
    <>
      <p>
        {t(
          "Dla n ≥ 1 przyjrzyj się ilorazowi. Który krok pokaże, co zostaje dla dużych n?",
          "For n ≥ 1, look at the fraction. Which step reveals what remains for large n?",
        )}
      </p>
      <div className="formula">
        aₙ = <Fraction top="3n + 4" bottom="n" />
      </div>
      <div className="choices">
        {[
          [
            t(
              "Podziel licznik i mianownik przez n",
              "Divide top and bottom by n",
            ),
            true,
          ],
          [t("Podstaw n = 1", "Substitute n = 1"), false],
        ].map(([label, v]) => (
          <button
            key={String(v)}
            aria-pressed={method === v}
            onClick={() => setMethod(v)}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status">
        {method === null
          ? ""
          : method
            ? t(
                "Tak. Otrzymujesz 3 + 4/n, ponieważ n/n = 1.",
                "Yes. This gives 3 + 4/n because n/n = 1.",
              )
            : t(
                "To daje pierwszy wyraz. Szukamy zachowania dla coraz większych numerów. Spróbuj ponownie.",
                "That gives the first term. We need the behaviour at ever larger indices. Try again.",
              )}
      </p>
      {method && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFeedback(
              assessAnswer(
                { kind: "scalar", value: { numerator: 3n, denominator: 1n } },
                answer,
              ).kind,
            );
          }}
        >
          <label>
            {t(
              "Gdy 4/n dąży do zera, jaka liczba pozostaje?",
              "When 4/n tends to zero, which number remains?",
            )}
            <input
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setFeedback(null);
              }}
            />
          </label>
          <button className="primary">{t("Sprawdź krok", "Check step")}</button>
          <p role="status">
            {feedback === "correct"
              ? t("Tak, granica wynosi 3.", "Yes, the limit is 3.")
              : feedback
                ? t(
                    "Wpisz stałą z wyrażenia 3 + 4/n.",
                    "Enter the constant in 3 + 4/n.",
                  )
                : ""}
          </p>
        </form>
      )}
    </>
  );
}
function Solo({ l, onEvidence }) {
  const [variant, setVariant] = useState(15);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [help, setHelp] = useState(0);
  const t = (pl, en) => (l ? en : pl);
  const p = rationalProblem(variant, "easy");
  const task = presentSequence(p, l ? "en" : "pl");
  function check(e) {
    e.preventDefault();
    const { kind } = assessAnswer(task.answer, {
      kind: "limit",
      classification: "finite",
      value: answer,
    });
    setResult(kind);
    if (kind === "invalid") return;
    onEvidence(variant, kind === "correct" ? "solved" : "exposed");
  }
  return (
    <>
      <p>
        {t(
          "Oblicz dokładną wartość dla n → +∞. Na kartce zapisz, dlaczego możesz wykonać wybrane przekształcenie.",
          "Find the exact value as n → +∞. On paper, explain why your chosen transformation is valid.",
        )}
      </p>
      <div className="formula">
        aₙ ={" "}
        <Fraction
          top={polynomialText(p.expression.numerator, "n")}
          bottom={polynomialText(p.expression.denominator, "n")}
        />
      </div>
      <form onSubmit={check}>
        <label>
          {t("Granica (liczba lub ułamek)", "Limit (number or fraction)")}
          <input
            maxLength="100"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setResult(null);
            }}
          />
        </label>
        <button className="primary">
          {t("Sprawdź wynik", "Check answer")}
        </button>
      </form>
      <p role="status">
        {result === "correct"
          ? t(
              "Poprawnie. Porównaj swoje uzasadnienie z rozwiązaniem.",
              "Correct. Compare your reasoning with the worked solution.",
            )
          : result === "incorrect"
            ? t(
                "Jeszcze raz sprawdź współczynniki przy n. Stałe podzielone przez n znikają w granicy.",
                "Check the coefficients of n again. Constants divided by n vanish in the limit.",
              )
            : result === "invalid"
              ? t(
                  "Wpisz liczbę lub ułamek z niezerowym mianownikiem.",
                  "Enter a number or a fraction with a nonzero denominator.",
                )
              : ""}
      </p>
      <div className="choices">
        {help < 2 && (
          <button
            onClick={() => {
              onEvidence(variant, "exposed");
              setHelp(help + 1);
            }}
          >
            {t("Podpowiedź", "Hint")} {help + 1}
          </button>
        )}
        {help < 3 && (
          <button
            onClick={() => {
              onEvidence(variant, "exposed");
              setHelp(3);
            }}
          >
            {t("Pokaż rozwiązanie", "Show solution")}
          </button>
        )}
        <button
          onClick={() => {
            setVariant((v) => (v === 18 ? 15 : v + 1));
            setResult(null);
            setAnswer("");
            setHelp(0);
          }}
        >
          {t("Inny wariant", "Another variant")}
        </button>
      </div>
      {help > 0 && <p>{task.hint}</p>}
      {help > 1 && <p>{task.nextHint}</p>}
      {help === 3 && (
        <ol className="working">
          {task.solution.map((s, i) => (
            <li key={i}>
              <strong>
                {s.kind === "answer" ? limitText(s.answer.value) : s.action}
              </strong>
              <p>{s.reason}</p>
              {s.calculations?.map((c, j) => (
                <div key={j} className="math">
                  {calculationText(c)}
                </div>
              ))}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
export function Lesson({ l, stage, onEvidence, focus, toggleFocus }) {
  const t = (pl, en) => (l ? en : pl);
  return (
    <>
      <header className="sectiontop">
        <div>
          <small>
            {t("Matematyka / Granice ciągów", "Mathematics / Sequence limits")}
          </small>
          <h1>{titles[stage][l]}</h1>
        </div>
        <button aria-pressed={focus} onClick={toggleFocus}>
          {focus
            ? t("Zakończ skupienie", "Exit focus")
            : t("Tryb skupienia", "Focus mode")}
        </button>
      </header>
      <nav className="steps" aria-label={t("Etapy lekcji", "Lesson stages")}>
        {stages.map((s, i) => (
          <a
            key={i}
            href={"#lesson/" + i}
            aria-current={i === stage ? "step" : undefined}
          >
            {i + 1}. {s[l]}
          </a>
        ))}
      </nav>
      <article className="sheet">
        <small>
          {t("Etap", "Stage")} {stage + 1} / 6
        </small>
        <h2>{stages[stage][l]}</h2>
        {stage === 0 && (
          <>
            <p>
              {t(
                "Ustaw kartki w kolejności i ponumeruj je od 1. Na kartce o numerze n zapisz 2 + 1/n. Lista zapisanych liczb to ciąg. Symbol aₙ oznacza liczbę na n-tej kartce.",
                "Line up sheets of paper and number them from 1. On sheet n write 2 + 1/n. The resulting list of numbers is a sequence. The symbol aₙ means the number on sheet n.",
              )}
            </p>
            <div className="formula">a₁ = 3　 a₂ = 2½　 a₄ = 2¼</div>
            <details>
              <summary>
                {t(
                  "Przypomnij mi, jak działają ułamki",
                  "Remind me how fractions work",
                )}
              </summary>
              <p>
                {t(
                  "Podziel jedną całość na cztery równe części. Jedna część to 1/4. Gdy dzielisz tę samą całość na więcej równych części, każda jest mniejsza.",
                  "Divide one whole into four equal parts. One part is 1/4. Dividing the same whole into more equal parts makes each piece smaller.",
                )}
              </p>
            </details>
            <p>
              {t(
                "Strzałka n → ∞ oznacza, że rozważamy coraz większe numery. Nie podstawiamy nieskończoności za liczbę.",
                "The arrow n → ∞ means we consider ever larger indices. Infinity is not a number to substitute.",
              )}
            </p>
          </>
        )}
        {stage === 1 && <Lab kind={0} l={l} />}
        {stage === 2 && (
          <>
            <div className="formula">
              aₙ = <Fraction top="2n + 1" bottom="n" />
            </div>
            <ol className="working">
              {[
                [
                  t("Rozdziel licznik", "Split the numerator"),
                  "2n/n + 1/n",
                  t(
                    "Oba składniki dzielisz przez to samo niezerowe n.",
                    "Both terms are divided by the same nonzero n.",
                  ),
                ],
                [
                  t("Uprość iloraz", "Simplify the ratio"),
                  "2 + 1/n",
                  t(
                    "W pierwszym składniku n/n = 1. W drugim nadal dzielisz jedną całość na n części.",
                    "In the first term n/n = 1. The second still divides one whole into n parts.",
                  ),
                ],
                [
                  t("Sprawdź odległość od 2", "Measure the distance from 2"),
                  "|aₙ − 2| = 1/n",
                  t(
                    "Każdy kolejny wyraz można utrzymać dowolnie blisko 2, wybierając dostatecznie duże n. Granica wynosi 2, choć żaden wyraz nie jest równy 2.",
                    "Every later term can be kept as close to 2 as desired by taking n sufficiently large. The limit is 2 even though no term equals 2.",
                  ),
                ],
              ].map(([label, math, why]) => (
                <li key={math}>
                  <strong>{label}</strong>
                  <div className="math">{math}</div>
                  <p>{why}</p>
                </li>
              ))}
            </ol>
          </>
        )}
        {stage === 3 && <Guide l={l} />}
        {stage === 4 && <Solo l={l} onEvidence={onEvidence} />}
        {stage === 5 && (
          <>
            <p>
              {t(
                "Wyjaśnij na głos, dlaczego kilka punktów na wykresie nie wystarcza do ustalenia granicy. Następnie rozwiąż świeży wariant bez podpowiedzi.",
                "Explain aloud why a few plotted points cannot establish a limit. Then solve a fresh variant without hints.",
              )}
            </p>
            <a href="#lesson/4">
              {t("Wróć do zadania", "Return to the exercise")} →
            </a>
            <p>
              {t(
                "Plan utrwalenia obejmuje powroty po 1, 3, 7 i 14 dniach. Każdorazowo zapisz metodę i uzasadnij wynik.",
                "Revisit after 1, 3, 7 and 14 days. Each time write down the method and justify the result.",
              )}
            </p>
          </>
        )}
        <footer>
          <a
            className="primary"
            href={stage === 5 ? "#progress" : "#lesson/" + (stage + 1)}
          >
            {stage === 5
              ? t("Zobacz postępy", "View progress")
              : t("Następny etap", "Next stage")}{" "}
            →
          </a>
        </footer>
      </article>
    </>
  );
}

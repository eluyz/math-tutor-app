import { useId, useState, type ReactNode } from "react";
import type { Locale } from "../../locales/types";
import type { LabPresetId } from "../contracts";
import { sequenceAt, tangentAt, tangentValue, secantSlope, riemannAt, sequenceRange, tangentRange, riemannRange, type RiemannMethod } from "./math";
import "./labs.css";

type Props = { locale: Locale };
type Range = { min: number; max: number; step: number; initial: number };
type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];
type Project = (x: number) => number;
const fmt = (locale: Locale, n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format(n);
const pick = (locale: Locale, pl: string, en: string) => locale === "pl" ? pl : en;

function Slider({ locale, label, range, value, change }: Props & { label: string; range: Range; value: number; change: (n: number) => void }) {
  return <label className="mt-lab-control">{label}: <strong>{fmt(locale, value)}</strong>
    <input type="range" min={range.min} max={range.max} step={range.step} value={value}
      onChange={event => change(Number(event.currentTarget.value))} aria-valuetext={fmt(locale, value)} />
  </label>;
}
function Frame({ locale, title, formula, prediction, explanation, question, answer, children }: Props & {
  title: string; formula: string; prediction: string; explanation: string; question: string; answer: string; children: ReactNode;
}) {
  const titleId = useId();
  return <section className="mt-lab" lang={locale} aria-labelledby={titleId}>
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
function Readings({ items }: { items: readonly (readonly [string, string])[] }) {
  return <dl className="mt-lab-readings" aria-live="polite" aria-atomic="true">{items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
function Plot({ locale, bounds, xticks, yticks, xLabel, yLabel, children }: Props & {
  bounds: Bounds; xticks: readonly number[]; yticks: readonly number[]; xLabel: string; yLabel: string;
  children: (X: Project, Y: Project) => ReactNode;
}) {
  const clip = useId();
  const [xmin, xmax, ymin, ymax] = bounds;
  const X: Project = x => 45 + (x - xmin) / (xmax - xmin) * 270;
  const Y: Project = y => 225 - (y - ymin) / (ymax - ymin) * 200;
  return <svg className="mt-lab-plot" viewBox="0 0 345 260" aria-hidden="true" focusable="false">
    <defs><clipPath id={clip}><rect x="45" y="25" width="270" height="200" /></clipPath></defs>
    <rect className="mt-lab-border" x="45" y="25" width="270" height="200" />
    {xticks.map(x => <g key={x}><path className="mt-lab-grid" d={`M${X(x)} 25V225`} /><text x={X(x)} y="243" textAnchor="middle">{fmt(locale, x)}</text></g>)}
    {yticks.map(y => <g key={y}><path className="mt-lab-grid" d={`M45 ${Y(y)}H315`} /><text x="39" y={Y(y) + 4} textAnchor="end">{fmt(locale, y)}</text></g>)}
    {xmin <= 0 && xmax >= 0 && <path className="mt-lab-axis" d={`M${X(0)} 25V225`} />}
    {ymin <= 0 && ymax >= 0 && <path className="mt-lab-axis" d={`M45 ${Y(0)}H315`} />}
    <g clipPath={`url(#${clip})`}>{children(X, Y)}</g>
    <text x="330" y="243" textAnchor="middle">{xLabel}</text><text x="45" y="15">{yLabel}</text>
  </svg>;
}
function curve(X: Project, Y: Project, points: readonly Point[]) {
  return points.map(([x, y], i) => (i ? "L" : "M") + X(x) + " " + Y(y)).join(" ");
}

export function SequenceLab({ locale }: Props) {
  const [n, setN] = useState<number>(sequenceRange.initial);
  const s = sequenceAt(n);
  const t = (pl: string, en: string) => pick(locale, pl, en);
  const f = (v: number) => fmt(locale, v);
  return <Frame locale={locale} title={t("Granice ciągów", "Sequence limits")} formula="aₙ = 2 + 1/n, n = 1, 2, …"
    prediction={t("Przewidź, co stanie się z odległością od 2, gdy zwiększysz n.", "Predict what happens to the distance from 2 as n increases.")}
    explanation={t("Odległość wynosi dokładnie 1/n. Dla dowolnego ε > 0 każdy całkowity n > 1/ε spełnia 1/n < ε. Wykres pokazuje skończenie wiele punktów; argument dotyczy wszystkich dalszych wyrazów.", "The distance is exactly 1/n. For any ε > 0 every integer n > 1/ε satisfies 1/n < ε. The graph shows finitely many points; the argument applies to all later terms.")}
    question={t("Jaki najmniejszy n daje odległość ściśle mniejszą niż 0,01? Czy wyraz może być równy 2?", "What is the smallest n with distance strictly below 0.01? Can a term equal 2?")}
    answer={t("n = 101, ponieważ n = 100 daje dokładnie 0,01. Żaden wyraz nie jest równy 2, bo 1/n > 0.", "n = 101, since n = 100 gives exactly 0.01. No term equals 2 because 1/n > 0.")}>
    <Slider locale={locale} label={t("Numer wyrazu n", "Term index n")} range={sequenceRange} value={n} change={setN} />
    <Plot locale={locale} bounds={[0, 124, 1.8, 3.1]} xticks={[1, 30, 60, 90, 120]} yticks={[2, 2.5, 3]} xLabel="n" yLabel="aₙ">
      {(X, Y) => <><path className="mt-lab-reference" d={`M45 ${Y(2)}H315`} />
        {Array.from({ length: sequenceRange.max }, (_, i) => sequenceAt(i + 1)).map(p => <circle key={p.n} className="mt-lab-point" cx={X(p.n)} cy={Y(p.term)} r="1.7" />)}
        <circle className="mt-lab-halo" cx={X(n)} cy={Y(s.term)} r="6" /><circle className="mt-lab-point" cx={X(n)} cy={Y(s.term)} r="3" /></>}
    </Plot>
    <p className="mt-lab-legend">{t("Punkty: wyrazy. Okrąg: wybrany wyraz. Linia przerywana: granica y = 2.", "Dots: terms. Ring: selected term. Dashed line: limit y = 2.")}</p>
    <Readings items={[["n", f(n)], ["aₙ", "≈ " + f(s.term)], [t("Granica", "Limit"), "2"], [t("Odległość", "Distance"), "1/" + n + " ≈ " + f(s.distance)]]} />
  </Frame>;
}

export function DerivativeLab({ locale }: Props) {
  const [x, setX] = useState<number>(tangentRange.initial);
  const [h, setH] = useState(0.5);
  const d = tangentAt(x);
  const t = (pl: string, en: string) => pick(locale, pl, en);
  const f = (v: number) => fmt(locale, v);
  return <Frame locale={locale} title={t("Pochodna i styczna", "Derivative and tangent")} formula="f(x) = x², x ∈ ℝ"
    prediction={t("Przewidź znak nachylenia po lewej i prawej stronie zera. Zmień x i krok h.", "Predict the slope sign on each side of zero. Change x and the step h.")}
    explanation={t("Dla h ≠ 0 nachylenie siecznej wynosi ((x+h)²−x²)/h = 2x+h. Gdy h dąży do zera, nachylenie dąży do 2x. Styczna ma równanie y = 2x₀·x − x₀².", "For h ≠ 0 the secant slope is ((x+h)²−x²)/h = 2x+h. As h tends to zero, the slope tends to 2x. The tangent equation is y = 2x₀·x − x₀².")}
    question={t("Gdzie styczna jest pozioma? Czy przy x₀ = −1 funkcja rośnie lokalnie?", "Where is the tangent horizontal? Is the function increasing locally at x₀ = −1?")}
    answer={t("Przy x₀ = 0, bo 2x₀ = 0. Przy −1 pochodna wynosi −2, więc funkcja lokalnie maleje.", "At x₀ = 0 because 2x₀ = 0. At −1 the derivative is −2, so the function is locally decreasing.")}>
    <Slider locale={locale} label={t("Punkt styczności x₀", "Point of tangency x₀")} range={tangentRange} value={x} change={setX} />
    <label className="mt-lab-control">{t("Krok siecznej h (różny od zera)", "Secant step h (nonzero)")}
      <select value={h} onChange={event => setH(Number(event.currentTarget.value))}>
        {[-1, -0.5, -0.25, -0.125, 0.125, 0.25, 0.5, 1].map(v => <option key={v} value={v}>{f(v)}</option>)}
      </select>
    </label>
    <Plot locale={locale} bounds={[-3.2, 3.2, -1, 9.5]} xticks={[-3,-2,-1,0,1,2,3]} yticks={[0,2,4,6,8]} xLabel="x" yLabel="y">
      {(X, Y) => <><path className="mt-lab-curve" d={curve(X, Y, Array.from({length: 121}, (_, i) => {const a = -3 + i / 20; return [a, a * a] as const;}))} />
        <path className="mt-lab-reference" d={curve(X, Y, [[-3, tangentValue(-3,x)], [3,tangentValue(3,x)]])} />
        <path className="mt-lab-secant" d={curve(X, Y, [[x,d.y],[x+h,(x+h)**2]])} />
        <circle className="mt-lab-point" cx={X(x)} cy={Y(d.y)} r="4.5" />
        <rect className="mt-lab-secondary-point" x={X(x+h)-3} y={Y((x+h)**2)-3} width="6" height="6" /></>}
    </Plot>
    <p className="mt-lab-legend">{t("Krzywa: parabola. Linia przerywana: styczna. Odcinek kropkowany: sieczna od kółka do kwadratu. Skale osi są różne; odczytaj nachylenie liczbowo.", "Curve: parabola. Dashed line: tangent. Dotted segment: secant from circle to square. Axis scales differ; read the numerical slope.")}</p>
    <Readings items={[["x₀", f(x)], ["f(x₀)", f(d.y)], ["f′(x₀)", f(d.slope)], ["h", f(h)], [t("Nachylenie siecznej", "Secant slope"), f(secantSlope(x,h))]]} />
  </Frame>;
}

export function IntegralLab({ locale }: Props) {
  const [n, setN] = useState<number>(riemannRange.initial);
  const [method, setMethod] = useState<RiemannMethod>("left");
  const r = riemannAt(n, method);
  const t = (pl: string, en: string) => pick(locale, pl, en);
  const f = (v: number) => fmt(locale, v);
  return <Frame locale={locale} title={t("Całka i pole", "Integral and area")} formula="f(x) = x, x ∈ [0, 2]"
    prediction={t("Zwiększ liczbę prostokątów. Przewidź, która metoda zaniża pole i która je zawyża.", "Increase the rectangle count. Predict which method underestimates and which overestimates the area.")}
    explanation={t("Pole trójkąta wynosi 2·2/2 = 2. Suma lewa ma niedobór 2/n, prawa nadmiar 2/n, a środkowa dla tej funkcji liniowej jest dokładna. Ponieważ f(x) ≥ 0, całka oznaczona jest tu równa polu geometrycznemu.", "The triangle area is 2·2/2 = 2. The left sum is short by 2/n, the right exceeds it by 2/n, and the midpoint sum is exact for this linear function. Since f(x) ≥ 0, the definite integral equals geometric area here.")}
    question={t("Ile wynosi suma lewa dla n = 4? Co stanie się z błędem przy n = 8?", "What is the left sum at n = 4? What happens to the error at n = 8?")}
    answer={t("Suma to 1,5, niedobór 0,5. Dla n = 8 suma wynosi 1,75, a niedobór maleje do 0,25.", "The sum is 1.5, short by 0.5. At n = 8 the sum is 1.75, short by 0.25.")}>
    <Slider locale={locale} label={t("Liczba prostokątów n", "Rectangle count n")} range={riemannRange} value={n} change={setN} />
    <label className="mt-lab-control">{t("Punkt próbkowania", "Sample point")}
      <select value={method} onChange={event => setMethod(event.currentTarget.value as RiemannMethod)}>
        <option value="left">{t("Lewy", "Left")}</option><option value="right">{t("Prawy", "Right")}</option><option value="midpoint">{t("Środkowy", "Midpoint")}</option>
      </select>
    </label>
    <Plot locale={locale} bounds={[-0.1, 2.2, -0.1, 2.2]} xticks={[0,0.5,1,1.5,2]} yticks={[0,0.5,1,1.5,2]} xLabel="x" yLabel="y">
      {(X, Y) => <><path className="mt-lab-area" d={curve(X,Y,[[0,0],[2,2],[2,0],[0,0]])} />
        {r.rectangles.map((rect,i) => <rect key={i} className="mt-lab-rectangle" x={X(rect.left)} y={Y(rect.height)} width={X(rect.right)-X(rect.left)} height={Y(0)-Y(rect.height)} />)}
        <path className="mt-lab-curve" d={curve(X,Y,[[0,0],[2,2]])} /></>}
    </Plot>
    <p className="mt-lab-legend">{t("Linia: f(x). Jasny trójkąt: dokładne pole. Prostokąty z obrysem: przybliżenie.", "Line: f(x). Light triangle: exact area. Outlined rectangles: approximation.")}</p>
    <Readings items={[[t("Szerokość Δx", "Width Δx"), "≈ " + f(r.width)], [t("Suma", "Sum"), "≈ " + f(r.sum)], [t("Dokładne pole", "Exact area"), "2"], [t("Suma − pole", "Sum − area"), "≈ " + f(r.error)]]} />
  </Frame>;
}

export function MathematicsLab({ preset, locale }: Props & { preset: LabPresetId }) {
  switch (preset) {
    case "sequence-approach": return <SequenceLab locale={locale} />;
    case "parabola-tangent": return <DerivativeLab locale={locale} />;
    case "linear-left-sum": return <IntegralLab locale={locale} />;
  }
}

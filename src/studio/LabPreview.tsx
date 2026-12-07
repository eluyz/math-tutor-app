import { useId, useState } from "react";

export const labNames = [
  ["Granice ciągów", "Sequence limits"],
  ["Pochodna i styczna", "Derivative and tangent"],
  ["Całka i pole", "Integral and area"],
];
const controls = [
  ["Numer wyrazu", "Term number"],
  ["Punkt styczności", "Point of tangency"],
  ["Liczba prostokątów", "Number of rectangles"],
];
const ranges = [
  [1, 16, 1, 6],
  [-2, 2, 0.25, 1],
  [1, 16, 1, 4],
];
const prompts = [
  [
    "Zwiększ n. Jak zmienia się odległość punktu od prostej y = 2?",
    "Increase n. How does the distance to the line y = 2 change?",
  ],
  [
    "Przesuń punkt po paraboli. Gdzie styczna staje się pozioma?",
    "Move the point along the parabola. Where does its tangent become horizontal?",
  ],
  [
    "Podziel odcinek od 0 do 2. Ile pola pod prostą brakuje lewym prostokątom?",
    "Split the interval from 0 to 2. How much area below the line do the left rectangles miss?",
  ],
];
export function Plot({ kind = 0, value = 6, compact = false }: { kind?: number; value?: number; compact?: boolean }) {
  const clip = useId();
  const bounds = [
    [0, 17, 1.8, 3.2],
    [-2.4, 2.4, -1.5, 5],
    [-0.2, 2.3, -0.25, 2.4],
  ][kind];
  const [xmin, xmax, ymin, ymax] = bounds;
  const X = (x: number) => 36 + ((x - xmin) / (xmax - xmin)) * 324;
  const Y = (y: number) => 170 - ((y - ymin) / (ymax - ymin)) * 146;
  const xticks = [
    [1, 4, 8, 12, 16],
    [-2, -1, 0, 1, 2],
    [0, 1, 2],
  ][kind];
  const yticks = [
    [2, 2.5, 3],
    [-1, 0, 2, 4],
    [0, 1, 2],
  ][kind];
  const path = (fn: (x: number) => number) =>
    Array.from({ length: 101 }, (_, i) => {
      const x = xmin + ((xmax - xmin) * i) / 100;
      return (i ? "L" : "M") + X(x) + " " + Y(fn(x));
    }).join(" ");
  return (
    <svg
      viewBox="0 0 382 200"
      className={"plot " + (compact ? "compact" : "")}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clip}>
          <rect x="36" y="24" width="324" height="146" />
        </clipPath>
      </defs>
      {xticks.map((x) => (
        <g key={x}>
          <path className="gridline" d={"M" + X(x) + " 24v146"} />
          <text x={X(x)} y="189" textAnchor="middle">
            {x}
          </text>
        </g>
      ))}
      {yticks.map((y) => (
        <g key={y}>
          <path className="gridline" d={"M36 " + Y(y) + "h324"} />
          <text x="29" y={Y(y) + 4} textAnchor="end">
            {y}
          </text>
        </g>
      ))}
      <g clipPath={"url(#" + clip + ")"}>
        {kind === 0 && (
          <>
            <path className="reference" d={"M36 " + Y(2) + "h324"} />
            {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => (
              <circle
                key={n}
                className="point"
                cx={X(n)}
                cy={Y(2 + 1 / n)}
                r={value === n ? 6 : 3.3}
              />
            ))}
            <circle
              className="halo"
              cx={X(value)}
              cy={Y(2 + 1 / value)}
              r="9"
            />
          </>
        )}
        {kind === 1 && (
          <>
            <path className="curve" d={path((x) => x * x)} />
            <path
              className="tangent"
              d={path((x) => 2 * value * x - value * value)}
            />
            <circle
              className="point"
              cx={X(value)}
              cy={Y(value * value)}
              r="5"
            />
          </>
        )}
        {kind === 2 && (
          <>
            {Array.from({ length: value }, (_, i) => {
              const x = (2 * i) / value;
              return (
                <rect
                  className="bar"
                  key={i}
                  x={X(x)}
                  y={Y(x)}
                  width={X(2 / value) - X(0)}
                  height={Y(0) - Y(x)}
                />
              );
            })}
            <path
              className="curve"
              d={"M" + X(0) + " " + Y(0) + "L" + X(2) + " " + Y(2)}
            />
          </>
        )}
      </g>
      <text x="368" y="188">
        {kind === 0 ? "n" : "x"}
      </text>
      <text x="27" y="16">
        {kind === 0 ? "aₙ" : "y"}
      </text>
    </svg>
  );
}
export function Lab({ kind, l }: { kind: number; l: 0 | 1 }) {
  const [min, max, step, initial] = ranges[kind];
  const [value, setValue] = useState(initial);
  const number = (n: number) =>
    new Intl.NumberFormat(l ? "en" : "pl", { maximumFractionDigits: 4 }).format(
      n,
    );
  const readings = [
    [
      "aₙ ≈ " + number(2 + 1 / value),
      (l ? "Distance" : "Odległość") + " = 1/" + value,
    ],
    [
      "f(" + number(value) + ") = " + number(value * value),
      (l ? "Slope" : "Nachylenie") + " = " + number(2 * value),
    ],
    [
      (l ? "Sum" : "Suma") + " = " + number(2 - 2 / value),
      (l ? "Exact area" : "Dokładne pole") + " = 2",
    ],
  ];
  return (
    <section className="labpanel">
      <p>{prompts[kind][l]}</p>
      <div className="graphbox">
        <b className="math">
          {["aₙ = 2 + 1/n", "f(x) = x²", "f(x) = x"][kind]}
        </b>
        <Plot kind={kind} value={value} />
      </div>
      <label className="slider">
        {controls[kind][l]} <strong>{number(value)}</strong>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
        />
      </label>
      <output className="readings">
        {readings[kind].map((r) => (
          <span key={r}>{r}</span>
        ))}
      </output>
      <details>
        <summary>{l ? "Why does this happen?" : "Skąd ten wynik?"}</summary>
        <p>
          {
            [
              [
                "Odległość to 1/n. Aby była mniejsza niż 0,01, wystarczy n > 100. Dla każdej dodatniej tolerancji ε wybierz n > 1/ε.",
                "The distance is 1/n. For a distance below 0.01 take n > 100. For any positive tolerance ε take n > 1/ε.",
              ],
              [
                "Nachylenie siecznej od x do x+h wynosi ((x+h)²−x²)/h = 2x+h dla h ≠ 0. Gdy h dąży do zera, zostaje 2x. Nachylenie jest zerowe przy x = 0.",
                "The secant slope from x to x+h is ((x+h)²−x²)/h = 2x+h for h ≠ 0. As h tends to zero this approaches 2x. The slope is zero at x = 0.",
              ],
              [
                "Trójkąt ma pole 2·2/2 = 2. Nad każdym prostokątem zostaje mały trójkąt o podstawie i wysokości 2/n. Ich łączne pole to 2/n.",
                "The triangle has area 2·2/2 = 2. Above each rectangle sits a triangle with base and height 2/n. Their combined area is 2/n.",
              ],
            ][kind][l]
          }
        </p>
      </details>
    </section>
  );
}

import { useId, type ReactNode } from "react";
import type { Locale } from "../../../locales/types";
import { coefficientMin, coefficientMax, type Entries, type Pair } from "./model";
import "../labs.css";
import "./local.css";

export const tr = (locale: Locale, pl: string, en: string) => locale === "pl" ? pl : en;
export type LabProps = {locale: Locale};
export function LabFrame({locale,title,formula,prediction,explanation,question,answer,children}: LabProps & {
  title:string; formula:ReactNode; prediction:string; explanation:string; question:string; answer:string; children:ReactNode;
}) {
  const id = useId();
  return <section className="mt-lab mt-lab-linear" lang={locale} aria-labelledby={id}>
    <h2 id={id}>{title}</h2><p className="mt-lab-formula">{formula}</p><p>{prediction}</p>
    {children}<p>{explanation}</p>
    <div className="mt-lab-check"><h3>{tr(locale,"Sprawdź zrozumienie","Check your understanding")}</h3>
      <p>{question}</p><details><summary>{tr(locale,"Pokaż wyjaśnienie","Show explanation")}</summary><p>{answer}</p></details>
    </div>
  </section>;
}
export function Controls({values,labels,onChange}: {values:Entries;labels:readonly string[];onChange:(v:Entries)=>void}) {
  return <div className="mt-linear-controls">{values.map((value,i)=>
    <label key={i} className="mt-lab-control">{labels[i]}: <strong>{value}</strong>
      <input type="range" min={coefficientMin} max={coefficientMax} step={1} value={value}
        aria-valuetext={String(value)} onChange={event=>{
          const next = [...values] as [number,number,number,number];
          next[i] = Number(event.currentTarget.value); onChange(next);
        }} />
    </label>)}</div>;
}
export function Readings({items}:{items:readonly (readonly [string,ReactNode])[]}) {
  return <dl className="mt-lab-readings" aria-live="polite" aria-atomic="true">{items.map(([name,value])=>
    <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
type Projection = (v:number)=>number;
export function SquarePlot({extent,ticks,children}:{extent:number;ticks:readonly number[];children:(X:Projection,Y:Projection)=>ReactNode}) {
  const clip = useId();
  const X:Projection = x => 42 + (x+extent)*252/(2*extent);
  const Y:Projection = y => 270 - (y+extent)*252/(2*extent);
  return <svg className="mt-lab-plot mt-linear-plot" viewBox="0 0 330 310" aria-hidden="true" focusable="false">
    <defs><clipPath id={clip}><rect x="42" y="18" width="252" height="252"/></clipPath></defs>
    <rect className="mt-lab-border" x="42" y="18" width="252" height="252"/>
    {ticks.map(v=><g key={v}><path className="mt-lab-grid" d={`M${X(v)} 18V270 M42 ${Y(v)}H294`}/>
      <text x={X(v)} y="287" textAnchor="middle">{v}</text><text x="35" y={Y(v)+4} textAnchor="end">{v}</text></g>)}
    <path className="mt-lab-axis" d={`M${X(0)} 18V270 M42 ${Y(0)}H294`}/>
    <g clipPath={`url(#${clip})`}>{children(X,Y)}</g><text x="307" y="287">x</text><text x="30" y="13">y</text>
  </svg>;
}
export const pathFor = (points:readonly Pair[], X:Projection,Y:Projection) =>
  points.map(([x,y],i)=>`${i?"L":"M"}${X(x)} ${Y(y)}`).join(" ");

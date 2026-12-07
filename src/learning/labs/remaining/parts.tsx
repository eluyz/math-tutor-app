import { useId,type ReactNode } from "react";
import type { Locale } from "../../../locales/types";
import type { Pair } from "./model";
import "../labs.css";
import "./remaining.css";

export type LabProps={locale:Locale};
export const tr=(l:Locale,pl:string,en:string)=>l==="pl"?pl:en;
export const fmt=(l:Locale,v:number)=>new Intl.NumberFormat(l,{maximumFractionDigits:6}).format(v);
export function Frame({locale,title,formula,prediction,explanation,question,answer,children}:LabProps&{
  title:string;formula:ReactNode;prediction:string;explanation:string;question:string;answer:string;children:ReactNode;
}){
  const id=useId();
  return <section className="mt-lab mt-remaining-lab" lang={locale} aria-labelledby={id}>
    <h2 id={id}>{title}</h2><p className="mt-lab-formula">{formula}</p><p>{prediction}</p>{children}
    <p>{explanation}</p><div className="mt-lab-check"><h3>{tr(locale,"Sprawdź zrozumienie","Check your understanding")}</h3>
      <p>{question}</p><details><summary>{tr(locale,"Pokaż wyjaśnienie","Show explanation")}</summary><p>{answer}</p></details>
    </div>
  </section>;
}
export function Slider({locale,label,value,min,max,step=1,change}:LabProps&{label:string;value:number;min:number;max:number;step?:number;change:(n:number)=>void}){
  return <label className="mt-lab-control">{label}: <strong>{fmt(locale,value)}</strong>
    <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={fmt(locale,value)} onChange={e=>change(Number(e.currentTarget.value))}/>
  </label>;
}
export function Readings({items}:{items:readonly (readonly [string,ReactNode])[]}){
  return <dl className="mt-lab-readings" aria-live="polite" aria-atomic="true">{items.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
type Projection=(n:number)=>number;
export type Bounds=readonly [number,number,number,number];
export function Plot({locale,bounds,xticks,yticks,xLabel,yLabel,square=false,children}:LabProps&{
  bounds:Bounds;xticks:readonly number[];yticks:readonly number[];xLabel:string;yLabel:string;square?:boolean;children:(X:Projection,Y:Projection)=>ReactNode;
}){
  const clip=useId(),[xmin,xmax,ymin,ymax]=bounds;
  const left=44,top=18,w=252,h=square?252:168,bottom=top+h;
  const X:Projection=x=>left+(x-xmin)*w/(xmax-xmin);
  const Y:Projection=y=>bottom-(y-ymin)*h/(ymax-ymin);
  return <svg className="mt-lab-plot mt-remaining-plot" viewBox={`0 0 330 ${bottom+40}`} aria-hidden="true" focusable="false">
    <defs><clipPath id={clip}><rect x={left} y={top} width={w} height={h}/></clipPath></defs>
    <rect className="mt-lab-border" x={left} y={top} width={w} height={h}/>
    {xticks.map(x=><g key={x}><path className="mt-lab-grid" d={`M${X(x)} ${top}V${bottom}`}/><text x={X(x)} y={bottom+15} textAnchor="middle">{fmt(locale,x)}</text></g>)}
    {yticks.map(y=><g key={y}><path className="mt-lab-grid" d={`M${left} ${Y(y)}h${w}`}/><text x={left-6} y={Y(y)+4} textAnchor="end">{fmt(locale,y)}</text></g>)}
    {xmin<=0&&xmax>=0&&<path className="mt-lab-axis" d={`M${X(0)} ${top}V${bottom}`}/>}
    {ymin<=0&&ymax>=0&&<path className="mt-lab-axis" d={`M${left} ${Y(0)}h${w}`}/>}
    <g clipPath={`url(#${clip})`}>{children(X,Y)}</g>
    <text x={left+w} y={bottom+31} textAnchor="end">{xLabel}</text><text x={left} y="12">{yLabel}</text>
  </svg>;
}
export const pathFor=(points:readonly Pair[],X:Projection,Y:Projection)=>points.map(([x,y],i)=>`${i?"L":"M"}${X(x)} ${Y(y)}`).join(" ");
export const samples=(min:number,max:number,fn:(x:number)=>number):Pair[]=>Array.from({length:81},(_,i)=>{const x=min+(max-min)*i/80;return [x,fn(x)];});

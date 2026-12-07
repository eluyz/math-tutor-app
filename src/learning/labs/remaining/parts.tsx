import { useId,type ReactNode } from "react";
import type { Locale } from "../../../locales/types";
import type { Pair } from "./model";
import { Frame as SharedFrame, type FrameProps } from "../presentation";
export { Readings, Slider } from "../presentation";
import "./remaining.css";

export type LabProps={locale:Locale};
export const tr=(l:Locale,pl:string,en:string)=>l==="pl"?pl:en;
export const fmt=(l:Locale,v:number)=>new Intl.NumberFormat(l,{maximumFractionDigits:6}).format(v);
export function Frame(props: FrameProps) {
  return <SharedFrame {...props} className="mt-remaining-lab" />;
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

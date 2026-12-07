import { rational as r, type Rational } from "../../../rational";
import { polynomialValue } from "../../../university/polynomial";
import { pointLimit } from "../../../university/functionLimits";
import { gradient } from "../../../university/partialGradient";
import { determinantHessian, hessianClassification, type HessianProblem } from "../../../university/hessian";
import { rectangleValue } from "../../../university/multivarExtrema";
import { summarizeIntegerDataset } from "../../../statistics/descriptive";

export type Pair = readonly [number,number];
export const num=(v:Rational)=>Number(v.numerator)/Number(v.denominator);
function bounded(v:number,min:number,max:number,step=1){
  if(!Number.isFinite(v)||v<min||v>max||!Number.isInteger(v/step)) throw new RangeError("Invalid lab parameter");
}
const quarter=(x:number)=>r(x*4,4);
export function functionAt(h:number,k:number,open:boolean,x:number){
  bounded(h,-2,2);bounded(k,-2,2);bounded(x,open?-1.75:-2,2,.25);
  const polynomial=[r(h*h+k),r(-2*h),r(1)];
  const value=polynomialValue(polynomial,quarter(x));
  const left=(h+2)**2+k,right=(2-h)**2+k;
  const max=Math.max(left,right);
  return {value, min:k, max, minIncluded:!open||h!==-2, maxIncluded:!open||right>=left,
    left,right,vertex:[h,k] as Pair};
}
export const distances=[1,.5,.25,.125,.0625] as const;
export type Side="left"|"right";
export function limitAt(c:number,j:number,p:number|null,side:Side,delta:number){
  bounded(c,-2,2);bounded(j,0,2);if(p!==null)bounded(p,-3,5);
  if(!distances.some(d=>d===delta)||(side!=="left"&&side!=="right"))throw new RangeError("Invalid approach");
  const x=side==="left"?-delta:delta;
  const branch=(offset:number)=>[r(offset),r(1)];
  const left=pointLimit(branch(c),[r(1)],r(0),"left");
  const right=pointLimit(branch(c+j),[r(1)],r(0),"right");
  if(left.kind!=="finite"||right.kind!=="finite")throw new Error("Expected finite branch limits");
  const l=num(left.value),rr=num(right.value);
  const value=polynomialValue(branch(side==="left"?c:c+j),r(x*16,16));
  return {x,value,left:l,right:rr,limit:l===rr?l:null,point:p,
    continuity:l!==rr?"jump" as const:p===l?"continuous" as const:"removable" as const};
}
export type Surface="bowl"|"cap"|"saddle";
export function surfaceCoefficients(mode:Surface):Pair{
  switch(mode){case "bowl":return [1,1];case "cap":return [-1,-1];case "saddle":return [1,-1];default:throw new RangeError("Unknown surface");}
}
export function surfaceAt(mode:Surface,x:number,y:number){
  bounded(x,-2,2,.25);bounded(y,-2,2,.25);
  const [a,c]=surfaceCoefficients(mode);
  const zero=r(0);
  const problem:HessianProblem={kind:"multivar-hessian-classify",a:r(a),b:zero,c:r(c),d:zero,e:zero,offset:zero,h:zero,k:zero,degenerate:false};
  const value=rectangleValue({kind:"multivar-rectangle-extrema",a:r(a),b:r(c),c:zero,h:zero,k:zero,x0:r(-2),x1:r(2),y0:r(-2),y1:r(2)},quarter(x),quarter(y));
  const g=gradient({kind:"multivar-gradient-point",a:r(a),b:zero,c:r(c),d:zero,e:zero,constant:zero,x:quarter(x),y:quarter(y),target:"x"});
  return {a,c,value,gradient:g,det:determinantHessian(problem),classification:hessianClassification(problem),stationary:x===0&&y===0};
}
export function contours(mode:Surface,level:number):readonly (readonly Pair[])[]{
  bounded(level,-4,4,.5);
  const [a,c]=surfaceCoefficients(mode);
  if(a===c){
    const radiusSquared=level/a;
    if(radiusSquared<0)return [];
    if(radiusSquared===0)return [[[0,0]]];
    const radius=Math.sqrt(radiusSquared);
    return [Array.from({length:129},(_,i)=>[radius*Math.cos(i*Math.PI/64),radius*Math.sin(i*Math.PI/64)] as Pair)];
  }
  if(level===0)return [[[-2,-2],[2,2]],[[-2,2],[2,-2]]];
  const abs=Math.abs(level),end=Math.sqrt(4-abs);
  const t=Array.from({length:65},(_,i)=>-end+2*end*i/64);
  return [-1,1].map(sign=>t.map(v=>level>0?[sign*Math.sqrt(abs+v*v),v] as Pair:[v,sign*Math.sqrt(abs+v*v)] as Pair));
}
export function statisticsAt(z:number){
  bounded(z,-10,20);
  const values=[1,2,2,3,z];
  const summary=summarizeIntegerDataset(values);
  const ordered=[...values].sort((a,b)=>a-b);
  const frequencies=[...new Set(ordered)].map(value=>{const count=values.filter(v=>v===value).length;return {value,count,relative:r(count,values.length)};});
  return {values,ordered,frequencies,sum:values.reduce((a,b)=>a+b,0),...summary};
}

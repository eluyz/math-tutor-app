import { describe,it,expect } from "vitest";
import { functionAt,limitAt,surfaceAt,contours,statisticsAt,num,distances,type Surface } from "./model";

describe("function graph and range",()=>{
  it("checks all 825 control configurations against independent endpoint and value oracle",()=>{
    let count=0;
    for(let h=-2;h<=2;h++)for(let k=-2;k<=2;k++)for(const open of [false,true])for(let q=open?-7:-8;q<=8;q++){
      const x=q/4,m=functionAt(h,k,open,x);
      expect(m.value.numerator*16n).toBe(BigInt((q-4*h)**2+16*k)*m.value.denominator);
      const endpointCandidates=[{x:-2,y:(-2-h)**2+k,included:!open},{x:2,y:(2-h)**2+k,included:true},{x:h,y:k,included:!open||h>-2}];
      const min=Math.min(...endpointCandidates.map(p=>p.y)),max=Math.max(...endpointCandidates.map(p=>p.y));
      expect([m.min,m.max]).toEqual([min,max]);
      expect(m.minIncluded).toBe(endpointCandidates.some(p=>p.y===min&&p.included));
      expect(m.maxIncluded).toBe(endpointCandidates.some(p=>p.y===max&&p.included));
      count++;
    }
    expect(count).toBe(825);
  });
  it("handles excluded vertex, excluded maximum and equal endpoint values",()=>{
    expect(functionAt(-2,0,true,0)).toMatchObject({min:0,max:16,minIncluded:false,maxIncluded:true});
    expect(functionAt(2,0,true,0)).toMatchObject({min:0,max:16,minIncluded:true,maxIncluded:false});
    expect(functionAt(0,0,true,2)).toMatchObject({min:0,max:4,minIncluded:true,maxIncluded:true});
    expect(()=>functionAt(0,0,true,-2)).toThrow(RangeError);
  });
});
describe("one-sided limits and continuity",()=>{
  it("checks all 1500 states with analytic branch limits and exact substituted values",()=>{
    let count=0;
    for(let c=-2;c<=2;c++)for(let j=0;j<=2;j++)for(const p of [null,-3,-2,-1,0,1,2,3,4,5])for(const side of ["left","right"] as const)for(const d of distances){
      const m=limitAt(c,j,p,side,d),x=side==="left"?-d:d;
      expect(m.x).toBe(x);
      expect(m.value.numerator*16n).toBe(BigInt((x+c+(side==="right"?j:0))*16)*m.value.denominator);
      expect([m.left,m.right,m.limit]).toEqual([c,c+j,j===0?c:null]);
      expect(m.continuity).toBe(j!==0?"jump":p===c?"continuous":"removable");
      count++;
    }
    expect(count).toBe(1500);
  });
  it("distinguishes a missing point from zero and never evaluates at delta=0",()=>{
    expect(limitAt(0,0,null,"left",.5)).toMatchObject({point:null,limit:0,continuity:"removable"});
    expect(limitAt(0,0,0,"right",.5).continuity).toBe("continuous");
    expect(()=>limitAt(0,0,0,"left",0)).toThrow(RangeError);
  });
});
describe("two-variable extrema",()=>{
  const modes:readonly Surface[]=["bowl","cap","saddle"];
  const oracle={bowl:[1,1,"minimum"],cap:[-1,-1,"maximum"],saddle:[1,-1,"saddle"]} as const;
  it("checks all 867 points with exact values, central differences and stationary classification",()=>{
    let count=0;
    for(const mode of modes)for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
      const x=i/4,y=j/4,[a,c,kind]=oracle[mode],m=surfaceAt(mode,x,y);
      const f=(u:number,v:number)=>a*u*u+c*v*v;
      expect(m.value.numerator*16n).toBe(BigInt(a*i*i+c*j*j)*m.value.denominator);
      const step=.125;
      expect(num(m.gradient[0])).toBe((f(x+step,y)-f(x-step,y))/(2*step));
      expect(num(m.gradient[1])).toBe((f(x,y+step)-f(x,y-step))/(2*step));
      expect(num(m.det)).toBe(4*a*c);
      expect(m.classification).toBe(kind);
      expect(m.stationary).toBe(i===0&&j===0);
      count++;
    }
    expect(count).toBe(867);
  });
  it("checks all 51 contour levels, analytic branch counts and all sampled points",()=>{
    for(const mode of modes)for(let i=-8;i<=8;i++){
      const level=i/2,[a,c]=oracle[mode],paths=contours(mode,level);
      expect(paths.length).toBe(mode==="saddle"?2:level/a<0?0:1);
      for(const path of paths){
        expect(path.length).toBeGreaterThan(0);
        for(const [x,y] of path){
          expect(Math.abs(x)).toBeLessThanOrEqual(2+1e-12);
          expect(Math.abs(y)).toBeLessThanOrEqual(2+1e-12);
          expect(a*x*x+c*y*y).toBeCloseTo(level,10);
        }
      }
    }
    expect(contours("bowl",0)).toEqual([[[0,0]]]);
    expect(contours("cap",1)).toEqual([]);
    expect(contours("saddle",0)).toEqual([[[-2,-2],[2,2]],[[-2,2],[2,-2]]]);
  });
});
describe("outlier statistics",()=>{
  it("checks all 31 datasets against pairwise squared-distance variance identity",()=>{
    for(let z=-10;z<=20;z++){
      const m=statisticsAt(z),v=[1,2,2,3,z];
      const sum=v.reduce((s,n)=>s+n,0);
      const squaredPairs=v.reduce((s,a,i)=>s+v.slice(i+1).reduce((t,b)=>t+(a-b)**2,0),0);
      expect(m.mean.numerator*5n).toBe(BigInt(sum)*m.mean.denominator);
      expect(m.median).toEqual({numerator:2n,denominator:1n});
      expect(m.populationVariance.numerator*25n).toBe(BigInt(squaredPairs)*m.populationVariance.denominator);
      expect(num(m.populationVariance)).toBeLessThan(55);
      expect(m.ordered).toEqual([...v].sort((a,b)=>a-b));
      expect(m.frequencies.reduce((s,f)=>s+f.count,0)).toBe(5);
      for(const f of m.frequencies){
        expect(f.count).toBe(v.filter(n=>n===f.value).length);
        expect(f.relative.numerator*5n).toBe(BigInt(f.count)*f.relative.denominator);
      }
    }
    expect(num(statisticsAt(4).populationVariance)).toBe(1.04);
    expect(num(statisticsAt(14).populationVariance)).toBe(23.44);
    expect(num(statisticsAt(2).populationVariance)).toBe(.4);
  });
});
it.each([NaN,Infinity,-100,100,.1])("rejects invalid bounded controls %s",v=>{
  expect(()=>functionAt(v,0,false,0)).toThrow(RangeError);
  expect(()=>limitAt(v,0,0,"left",.5)).toThrow(RangeError);
  expect(()=>surfaceAt("bowl",v,0)).toThrow(RangeError);
  expect(()=>contours("bowl",v)).toThrow(RangeError);
  expect(()=>statisticsAt(v)).toThrow(RangeError);
});

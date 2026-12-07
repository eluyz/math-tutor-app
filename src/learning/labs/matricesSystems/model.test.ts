import { describe,expect,it } from "vitest";
import { matrixAt,swapColumns,systemAt,visiblePoint,asNumber,type Entries } from "./model";

function* allEntries(): Generator<Entries> {
  for(let a=-3;a<=3;a++) for(let b=-3;b<=3;b++) for(let c=-3;c<=3;c++) for(let d=-3;d<=3;d++) yield [a,b,c,d];
}
describe("determinant lab: independent geometric oracle",()=>{
  it("checks all 2401 matrices against signed shoelace area, rank and swapped columns",()=>{
    let count=0;
    for(const entries of allEntries()){
      const [a,c,b,d]=entries;
      const points=[[0,0],[a,c],[a+b,c+d],[b,d]];
      const shoelace=points.reduce((total,p,i)=>{
        const q=points[(i+1)%points.length];
        return total+p[0]*q[1]-p[1]*q[0];
      },0)/2;
      const m=matrixAt(entries);
      expect(m.vertices).toEqual(points);
      expect(m.signedArea).toBe(shoelace);
      expect(m.area).toBe(Math.abs(shoelace));
      expect(m.orientation).toBe(shoelace>0?"positive":shoelace<0?"negative":"degenerate");
      expect(m.rank).toBe(shoelace!==0?2:entries.every(x=>x===0)?0:1);
      const swapped=matrixAt(swapColumns(entries));
      expect(swapped.signedArea).toBe(shoelace===0?0:-shoelace);
      expect(swapped.area).toBe(m.area);
      expect(swapColumns(swapColumns(entries))).toEqual(entries);
      count++;
    }
    expect(count).toBe(2401);
  });
  it("handles opposite, zero and vertical dependent columns",()=>{
    expect(matrixAt([2,0,-3,0]).segment).toEqual([[-3,0],[2,0]]);
    expect(matrixAt([0,2,0,3]).segment).toEqual([[0,0],[0,5]]);
    expect(matrixAt([0,0,2,2]).rank).toBe(1);
    expect(matrixAt([0,0,0,0]).rank).toBe(0);
  });
});
describe("line systems lab: independent algebraic oracle",()=>{
  it("checks all 2401 bounded systems by slope comparison and exact substitution",()=>{
    let count=0,one=0,none=0,many=0;
    for(const values of allEntries()){
      const [m1,b1,m2,b2]=values;
      const expected=m1!==m2?"system-one":b1===b2?"system-many":"system-none";
      const result=systemAt(values);
      expect(result.kind).toBe(expected);
      if(result.kind==="system-one"){
        one++;
        const {x,y}=result;
        expect(x.numerator*BigInt(m1-m2)).toBe(BigInt(b2-b1)*x.denominator);
        for(const [m,b] of [[m1,b1],[m2,b2]]){
          const rhs=BigInt(m)*x.numerator+BigInt(b)*x.denominator;
          expect(y.numerator*x.denominator).toBe(rhs*y.denominator);
        }
        expect(x.denominator>0n&&y.denominator>0n).toBe(true);
        expect(visiblePoint([asNumber(x),asNumber(y)],6.5)).toBe(Math.abs(asNumber(y))<=6.5&&Math.abs(asNumber(x))<=6.5);
      }else if(result.kind==="system-none") none++;
      else many++;
      count++;
    }
    expect([count,one,none,many]).toEqual([2401,2058,294,49]);
  }, 30000);
  it("preserves fractional coordinates and never fabricates a point",()=>{
    expect(systemAt([2,0,-1,1])).toEqual({kind:"system-one",x:{numerator:1n,denominator:3n},y:{numerator:2n,denominator:3n}});
    expect(systemAt([2,1,2,-1])).toEqual({kind:"system-none"});
    expect(systemAt([2,1,2,1])).toEqual({kind:"system-many"});
    const outside=systemAt([3,-3,2,3]);
    expect(outside.kind).toBe("system-one");
    if(outside.kind==="system-one") expect(visiblePoint([asNumber(outside.x),asNumber(outside.y)],6.5)).toBe(false);
  });
});
it.each([NaN,Infinity,-4,4,0.5])("rejects out-of-domain entries %s",bad=>{
  const values:Entries=[0,0,0,bad];
  expect(()=>matrixAt(values)).toThrow(RangeError);
  expect(()=>systemAt(values)).toThrow(RangeError);
  expect(()=>swapColumns(values)).toThrow(RangeError);
});

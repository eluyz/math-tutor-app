// MT-V2-004 standalone audit; no imports from the production engine.
import {readFileSync} from "node:fs";
const d=JSON.parse(readFileSync(new URL("../../../src/learning/content/beginner-path.json", import.meta.url),"utf8"));
function audit(d){
 let checks=0;const assert=(ok,label)=>{checks++;if(!ok)throw Error(label);};
 const localized=(x,label)=>{for(const lang of ["pl","en"])assert(typeof x?.[lang]==="string"&&x[lang].trim().length>0,label+"/"+lang);};
 const seen=new Set(),skills=new Set(),ids=new Set(),anchors=new Set();let steps=0,questions=0,hints=0,edges=0;
 assert(d.schemaVersion===1,"schema");localized(d.notationConvention,"notation");
 assert(d.lessons.length===26,"lesson count");
 for(const l of d.lessons){
  assert(/^mathematics\.beginner-[a-z]+(?:-[a-z]+)*$/.test(l.id)&&!seen.has(l.id),l.id+" identity");
  assert(l.subject==="mathematics"&&l.contentStatus==="authored",l.id+" status");
  assert(!skills.has(l.skillId),l.id+" skill collision");skills.add(l.skillId);
  assert(!anchors.has(l.registryLessonId),l.id+" lesson collision");anchors.add(l.registryLessonId);
  assert(new Set(l.prerequisites).size===l.prerequisites.length,l.id+" duplicate dependency");
  for(const p of l.prerequisites){assert(seen.has(p),l.id+" missing/cyclic/out-of-order prerequisite "+p);edges++;}
  seen.add(l.id);localized(l.title,l.id+" title");localized(l.objective,l.id+" objective");
  assert(l.stages.map(s=>s.id).join(",")==="foundations,intuition,example,guided,independent,retention",l.id+" stage order");
  const [f,i,e,g,s,t]=l.stages;
  localized(f.explanation,l.id+" foundations");assert(f.typicalError.incorrect.length>0,l.id+" error");localized(f.typicalError.correction,l.id+" correction");
  localized(i.prompt,l.id+" intuition");localized(e.prompt,l.id+" example");assert(e.steps.length>=2,l.id+" steps");
  for(const x of e.steps){assert(x.calculation.trim().length>0,l.id+" calculation");localized(x.reason,l.id+" reason");steps++;}
  assert(g.question.hints.length===2,l.id+" hints");for(const h of g.question.hints){localized(h,l.id+" hint");hints++;}
  assert(s.questions.length+(s.replacedQuestionId?1:0)===2,l.id+" independent count");if(s.replacedQuestionId){assert(!ids.has(s.replacedQuestionId)&&s.replacedQuestionId.endsWith("-i1"),l.id+" replacement identity");ids.add(s.replacedQuestionId);};localized(s.methodPrompt,l.id+" method");
  for(const q of [g.question,...s.questions,t.question]){assert(!ids.has(q.id),q.id+" duplicate");ids.add(q.id);questions++;for(const k of ["prompt","answer","solution"])localized(q[k],q.id+" "+k);assert(q.assessment==="paper-review",q.id+" mode");}
  assert(l.mastery.minimumDistinctUnseenFirstAttemptUnaided===2&&l.mastery.requiresJustifiedMethod&&l.mastery.requiresDelayedUnaidedTransfer&&l.mastery.evidenceStatus==="proposal-paper-review-only",l.id+" evidence");
  assert(l.mastery.reviewOffsetsDays.join(",")==="1,3,7,14",l.id+" schedule");
 }
 assert(d.lessons.filter(l=>!l.prerequisites.length).length===1,"single root");
 const byId=new Map(d.lessons.map(l=>[l.id,l]));const reached=new Set();
 function visit(id){if(reached.has(id))return;reached.add(id);for(const p of byId.get(id).prerequisites)visit(p);}
 visit("mathematics.beginner-mixed-limits");assert(reached.size===d.lessons.length,"capstone does not reach every prerequisite");
 return {checks,lessons:d.lessons.length,edges,stages:d.lessons.length*6,steps,questions,hints};
}
function oracle(d){
 // Independently calculated keys in authored order; numeric results are derived from operands.
 const minus=x=>String(x).replaceAll("-","−");
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const frac=(a,b)=>{if(b<0){a=-a;b=-b;}const g=gcd(a,b);a/=g;b/=g;return b===1?minus(a):minus(a)+"/"+b;};
 const yn=x=>x?["Tak","Yes"]:["Nie","No"];
 const cmp=(a,b)=>a>b?">":a<b?"<":"=";
 const sorted=(...a)=>a.sort((x,y)=>x-y).join(" < ");
 const limRatio=(a,p,b,q)=>p<q?"0":p===q?frac(a,b):a*b>0?"+∞":"−∞";
 const E=k=>k<0?"e^("+minus(k)+")":"e^"+k;
 const conj=(a,b)=>frac(b,2*a);
 const keys={
 "number-sense":[cmp(8,5),cmp(0,9),sorted(20,2,11),cmp(13,13)],
 "arithmetic":[7*4,16-7,35/5,9*6],
 "signed":[(-4)*(-3),-8+3,12/(-4),-7-(-9)],
 "order":[2+3*4,(5+1)*3,24/4*2,10-3+2],
 "fraction-meaning":[`${2*4}/${3*4}`,frac(15,25),frac(6,10),frac(-14,21)],
 "fraction-operations":[frac(2*5,3*4),frac(3*6+4,4*6),frac(-2*15,5*4),frac(3*7,-6*7)],
 "powers":[`${minus(-(2**2))}; ${(-2)**2}`,frac(1,3**2),(2**3)**2,frac(5**4,5**6)],
 "roots":[Math.abs(-7),Math.sqrt(81),Math.cbrt(-27),frac(Math.sqrt(49),Math.sqrt(4))],
 "symbols":[4*(-3),(-4)**2+1,yn(Number.isInteger(-2)&&-2>=1),5-2*(-1)],
 "brackets":["x²−4","3x−12","−2x−5","x²+6x+9"],
 "like-terms":[`2x²+${4-1}x`,`${3*2}x²`,`${7-4}x²+2x`,Math.max(...[0,2])],
 "factor-cancel":[`${6/3}x+${9/3}`,"2x+1; x≠0","x−4; x≠−4","5+2/n"],
 "equations":[`x=${(14-2)/3}`,`x≥${minus(6/-3)}`,`(${5-2},${5+2})`,`x=${8/2+1}`],
 "functions":[(-2)**2-1,"ℝ∖{−2}",`(2,${3*2-2})`,"[−1,∞)"],
 "sequence-notation":[2*3+1,frac(3,6),2+3*(4-1),(-1)**5],
 "sequence-properties":[yn(3*3+1>3*2+1),`2; ${2+1}`,["Ściśle malejący","Strictly decreasing"],["Tak, oba","Yes, both"]],
 "limit-meaning":[Math.floor(1/(1/10))+1,5,yn((-1)**2===(-1)**3),Math.floor(3/(1/4))+1],
 "linear-ratio":[limRatio(4,1,2,1),limRatio(5,1,3,1),limRatio(-2,1,1,1),limRatio(7,1,4,1)],
 "polynomial-limits":[limRatio(2,1,1,2),limRatio(4,2,-2,2),limRatio(3,3,1,0),limRatio(2,1,1,2)],
 "radical-ratio":[Math.sqrt(9),-Math.sqrt(1),frac(3,Math.sqrt(4)),frac(Math.sqrt(25),2)],
 "conjugate":[conj(1,4),0,conj(2,1),minus(-Number(conj(1,6)))],
 "geometric-exponential":[0,frac(2,5),0,yn(false)],
 "logarithms":[Math.round(Math.log(8)/Math.log(2)),Math.round(Math.log(Math.exp(-4))),Math.sqrt(16),Math.round(Math.log(1/9)/Math.log(3))],
 "euler":[E(3),E(-2),E(5*2),E(-2/2)],
 "convergence-theorems":[2,yn(true),3,yn(3===1)],
 "mixed-limits":[limRatio(1,2,3,2),E(3),0,0]
 };
 let answerChecks=0,identityChecks=0,limitChecks=0;
 const check=(v,m)=>{if(!v)throw Error(m)};
 for(const l of d.lessons){const k=l.id.slice("mathematics.beginner-".length),a=keys[k];check(a?.length===4,k+" missing oracle");const qs=l.stages.flatMap(s=>s.questions??(s.question?[s.question]:[]));for(const q of qs){const i=["g","i1","i2","r"].indexOf(q.id.split("-").at(-1));check(i>=0,q.id+" oracle slot");const p=a[i];const expected=Array.isArray(p)?p:[minus(p),minus(p)];for(const [j,lang] of ["pl","en"].entries()){check(q.answer[lang]===expected[j],`${q.id}/${lang}: ${q.answer[lang]} vs ${expected[j]}`);answerChecks++;}}}
 // Independent algebra identity probes, evaluating both original and target.
 const identities=[
 [x=>(x+2)*(x-2),x=>x*x-4],
 [x=>3*(x-4),x=>3*x-12],
 [x=>-(2*x+5),x=>-2*x-5],
 [x=>(x+3)**2,x=>x*x+6*x+9],
 [x=>4*x-x+2*x*x,x=>2*x*x+3*x],
 [x=>3*x*2*x,x=>6*x*x],
 [x=>7*x*x-4*x*x+2*x,x=>3*x*x+2*x],
 [x=>(6*x+9)/3,x=>2*x+3],
 [x=>(4*x*x+2*x)/(2*x),x=>2*x+1],
 [x=>(x*x-16)/(x+4),x=>x-4],
 [x=>(5*x*x+2*x)/(x*x),x=>5+2/x],
 [x=>(x*x-9)/(x-3),x=>x+3],
 [x=>2*x*x+3*x*x-x+4*x,x=>5*x*x+3*x],
 [x=>-2*(x-3),x=>-2*x+6],
 [x=>(3*x+2)/(2*x+1),x=>(3+2/x)/(2+1/x)],
 [x=>Math.sqrt(4*x*x+3*x)/(x+1),x=>Math.sqrt(4+3/x)/(1+1/x)],
 [x=>Math.sqrt(x*x+2*x)-x,x=>2/(Math.sqrt(1+2/x)+1)]
 ];
 for(const [a,b] of identities)for(const x of [1,2,5,10,20]){check(Math.abs(a(x)-b(x))<1e-10,"algebra identity");identityChecks++;}
 // Numerical witnesses supplement, never replace, the analytic derivations.
 const n=100000;
 const cases=[
 [(3*n+2)/(2*n+1),1.5],[(4*n-1)/(2*n+3),2],[(5*n+1)/(3*n+2),5/3],[(-2*n+7)/(n+4),-2],[(7*n-2)/(4*n+5),7/4],
 [(2*n+1)/(n*n+4),0],[(4*n*n-3)/(-2*n*n+n),-2],
 [Math.sqrt(4*n*n+3*n)/(n+1),2],[Math.sqrt(9*n*n+1)/n,3],[-Math.sqrt(n*n+2*n)/(n+1),-1],[(3*n*n+1)/Math.sqrt(4*n**4+2),1.5],[Math.sqrt(25*n*n-1)/(2*n),2.5],
 [Math.sqrt(n*n+2*n)-n,1],[Math.sqrt(n*n+4*n)-n,2],[Math.sqrt(n*n+9)-n,0],[Math.sqrt(4*n*n+n)-2*n,.25],[n-Math.sqrt(n*n+6*n),-3],
 [(1+3/n)**n,Math.exp(3)],[(1-2/n)**n,Math.exp(-2)],[(1+5/n**2)**(2*n**2),Math.exp(10)],[( (2*n+1)/(2*n+3))**n,Math.exp(-1)],
 [(n*n+1)/(3*n*n-2),1/3],[( (n+2)/(n+1))**(3*n),Math.exp(3)],[Math.sqrt(n*n+8)-n,0],
 [Math.sqrt(9*n*n+2*n)-3*n,1/3],
 [(2/5)**100+3,3],[(3/4)**100/5+2/5,2/5],[100**2/2**100,0],[(-1/3)**100,0],[(.5)**100+(.75)**100,0],
 [2+1/n,2],[3+1/(n+1),3]
 ];
 for(const [v,target] of cases){check(Math.abs(v-target)<0.001*Math.max(1,Math.abs(target)),"numeric witness");limitChecks++;}
 // Check strict thresholds at N-1 and N, and divergent/oscillatory signs.
 for(const [a,eps,N] of [[1,.1,11],[3,.25,13]]){check(a/(N-1)>=eps&&a/N<eps,"strict threshold");limitChecks++;}
 check((-3*n*n+n)/(2*n+1)<-1000&&3*n**3-n*n+2>1000&&(-3)**10>0&&(-3)**11<0,"divergence witness");limitChecks++;
 return {answerChecks,questionKeys:answerChecks/2,identityChecks,limitChecks};
}
console.log(JSON.stringify({structure:audit(d),math:oracle(d)},null,2));

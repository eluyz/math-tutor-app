// Content-only checker, no production engine imports and no bank/answer duplication.
import {readFileSync} from "node:fs";
const read=(file)=>readFileSync(new URL("../../../../"+file,import.meta.url),"utf8");
const path=JSON.parse(read("src/learning/content/matrices-path.json"));
const beginner=JSON.parse(read("src/learning/content/beginner-path.json"));
const indexText=read("src/competencyIndex.ts");
function competencyMap(text){return Object.fromEntries([...text.matchAll(/"(M\d\d)":\s*\{[\s\S]*?"familyIds":\s*\[([\s\S]*?)\]/g)].map(m=>[m[1],[...m[2].matchAll(/"([^"]+)"/g)].map(a=>a[1])]));}
function validate(path,beginner,competencies){
 let assertions=0;const check=(condition,message)=>{assertions++;if(!condition)throw Error(message);};
 const locale=(x,label)=>{for(const lang of ["pl","en"])check(typeof x?.[lang]==="string"&&x[lang].trim().length>0,label+"/"+lang);};
 check(path.schemaVersion===beginner.schemaVersion,"schema version");check(path.contentMode==="reuse-first","reference mode");check(path.status==="authored-not-published","publication status");check(path.language.join(",")==="pl,en","languages");locale(path.notationConvention,"notation");
 const existing=new Set(beginner.lessons.map(l=>l.id)),seen=new Set(),skills=new Set(),registryIds=new Set(),refs=new Set(),covered=new Set(),counts={REUSE:0,EXTEND:0,NEW:0};let edges=0,refCount=0,partial=0,related=0;
 const stageIds=["foundations","intuition","example","guided","independent","retention"];
 const purposes=["worked-variant","worked-variant","worked-variant","fresh-guided","two-fresh-independent","fresh-delayed"];
 function noBank(x){if(!x||typeof x!=="object")return;for(const [k,v] of Object.entries(x)){check(!["questions","question","answer","answerSpec","answers","steps","hint","hints","nextHint","solution","contentKey","taskId","generator","parameters"].includes(k),"embedded exercise bank field "+k);noBank(v);}}
 for(const l of path.lessons){
  check(/^mathematics\.matrix-path-[a-z]+(?:-[a-z]+)*$/.test(l.id)&&!seen.has(l.id)&&!existing.has(l.id),l.id+" id");check(l.subject==="mathematics"&&l.contentStatus==="authored",l.id+" status");
  check(l.skillId===l.id&&!skills.has(l.skillId),l.id+" skill");skills.add(l.skillId);check(l.registryLessonId===l.id&&!registryIds.has(l.registryLessonId),l.id+" lesson");registryIds.add(l.registryLessonId);
  check(l.prerequisites.length>0&&new Set(l.prerequisites).size===l.prerequisites.length,l.id+" prerequisite set");for(const p of l.prerequisites){check(existing.has(p)||seen.has(p),l.id+" prerequisite missing, forward or cyclic: "+p);edges++;}seen.add(l.id);
  locale(l.title,l.id+" title");locale(l.objective,l.id+" objective");
  check(l.practice.length>0,l.id+" practice");const own=new Set();
  for(const p of l.practice){check(p.subject==="mathematics"&&["matrices","determinants","systems"].includes(p.category)&&["easy","medium","hard","advanced","expert"].includes(p.difficulty)&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.familyId),l.id+" invalid practice "+p.familyId);const key=[p.category,p.familyId,p.difficulty].join("/");check(!own.has(key),l.id+" duplicate "+key);own.add(key);refs.add(p.familyId);refCount++;}
  check(l.stages.map(s=>s.id).join(",")===stageIds.join(","),l.id+" stage ids");
  for(let i=0;i<l.stages.length;i++){const s=l.stages[i];check(s.reference.kind==="existing-practice"&&s.reference.source==="lesson.practice"&&s.reference.purpose===purposes[i]&&s.reference.parts.length>0,l.id+" ref "+s.id);if(s.explanation)locale(s.explanation,l.id+" explanation");if(s.prompt)locale(s.prompt,l.id+" prompt");if(s.typicalError?.correction)locale(s.typicalError.correction,l.id+" error");}
  check(l.stages[3].reference.parts.includes("hint")&&l.stages[3].reference.parts.includes("nextHint"),l.id+" guided help");
  check(!l.stages[4].reference.parts.includes("hint")&&!l.stages[5].reference.parts.includes("hint"),l.id+" independent help leak");
  check(l.stages[4].reference.parts.includes("method-justification-paper"),l.id+" method prompt");
  check(l.stages[0].typicalError.reference.parts.includes("diagnostics"),l.id+" diagnostics");
  check(l.mastery.minimumDistinctUnseenFirstAttemptUnaided===2&&l.mastery.requiresJustifiedMethod===true&&l.mastery.requiresDelayedUnaidedTransfer===true&&l.mastery.evidenceStatus==="proposal-paper-review-only"&&l.mastery.reviewOffsetsDays.join(",")==="1,3,7,14",l.id+" mastery");
  check(Object.hasOwn(counts,l.coverage.decision),l.id+" decision");counts[l.coverage.decision]++;
  check(l.coverage.competencies.length>0,l.id+" competencies");for(const c of l.coverage.competencies){check(Object.hasOwn(competencies,c),l.id+" missing competency "+c);covered.add(c);}
  if(l.coverage.decision==="REUSE")check(!l.stages[0].explanation&&!l.stages[1].prompt&&!l.stages[0].typicalError.correction,l.id+" unnecessary authored theory");
  else check(!!l.stages[0].explanation,l.id+" missing gap theory");
  if(l.coverage.assessment==="partial"){partial++;locale(l.coverage.missingAssessment,l.id+" assessment gap");check(l.coverage.practiceScope!=="direct-candidate",l.id+" partial scope");}
  else check(l.coverage.assessment==="candidate"&&l.coverage.practiceScope==="direct-candidate",l.id+" invalid assessment status");
  if(l.coverage.practiceScope==="related-only"){related++;check(l.coverage.assessment==="partial",l.id+" related must stay partial");for(const s of l.stages)check(s.reference.scope==="related-practice-not-method-assessment",l.id+" related stage "+s.id);}
  if(l.coverage.decision==="NEW")check(l.coverage.practiceScope==="related-only",l.id+" new must not claim method coverage");
  noBank(l);
 }
 const idx=new Set(Object.values(competencies).flat());
 check(Object.keys(competencies).length===14&&covered.size===14,"M01–M14 coverage");
 for(const id of idx)check(refs.has(id),"unreferenced indexed family "+id);
 for(const [code,ids] of Object.entries(competencies)){const scoped=new Set(path.lessons.filter(l=>l.coverage.competencies.includes(code)).flatMap(l=>l.practice.map(r=>r.familyId)));for(const id of ids)check(scoped.has(id),code+" missing scoped reference "+id);}
 const byId=new Map(path.lessons.map(l=>[l.id,l])),reached=new Set();
 function visit(id){if(reached.has(id)||!byId.has(id))return;reached.add(id);for(const p of byId.get(id).prerequisites)visit(p);}
 visit("mathematics.matrix-path-mixed");check(reached.size===path.lessons.length,"capstone does not reach all lessons");
 return {assertions,lessons:path.lessons.length,stages:path.lessons.length*6,edges,competencies:covered.size,indexedFamilies:idx.size,referencedFamilies:refs.size,practiceReferences:refCount,decisions:counts,partialLessons:partial,relatedOnlyLessons:related};
}
function mathWitnesses(){
 // Test-only small integer witnesses; never imported by the learner application or used for grading.
 let n=0;const check=(ok,name)=>{n++;if(!ok)throw Error(name);};
 const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const tr=a=>a[0].map((_,j)=>a.map(r=>r[j]));
 const mul=(a,b)=>a.map(row=>b[0].map((_,j)=>row.reduce((s,v,k)=>s+v*b[k][j],0)));
 const add=(a,b)=>a.map((row,i)=>row.map((v,j)=>v+b[i][j]));
 const scale=(k,a)=>a.map(row=>row.map(v=>k*v));
 const sub=(a,b)=>add(a,scale(-1,b));
 const id=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>Number(i===j)));
 const z=(m,n)=>Array.from({length:m},()=>Array(n).fill(0));
 const det=a=>a.length===1?a[0][0]:a.length===2?a[0][0]*a[1][1]-a[0][1]*a[1][0]:
   a[0][0]*(a[1][1]*a[2][2]-a[1][2]*a[2][1])-a[0][1]*(a[1][0]*a[2][2]-a[1][2]*a[2][0])+a[0][2]*(a[1][0]*a[2][1]-a[1][1]*a[2][0]);
 const A=[[2,1],[3,2]], B=[[1,2],[0,1]], C=[[3,0],[1,2]], I=id(2);
 check(eq(mul(I,A),A)&&eq(mul(A,I),A),"identity both sides");
 check(eq(mul(z(2,2),A),z(2,2)),"zero matrix");
 check(!eq(mul(A,B),mul(B,A)),"noncommutation");
 check(eq(tr(mul(A,B)),mul(tr(B),tr(A))),"transpose reverse order");
 check(eq(mul(mul(A,B),C),mul(A,mul(B,C))),"associative");
 check(eq(mul(A,add(B,C)),add(mul(A,B),mul(A,C))),"left distributive");
 check(eq(mul(add(A,B),C),add(mul(A,C),mul(B,C))),"right distributive");
 check(eq(tr(sub(A,B)),sub(tr(A),tr(B))),"transpose difference");
 check(det([[7]])===7,"det 1×1");
 check(det(mul(A,B))===det(A)*det(B),"product determinant");
 check(det(tr(A))===det(A),"transpose determinant");
 check(det(scale(-3,A))===(-3)**2*det(A),"whole matrix scalar power");
 check(det([A[1],A[0]])===-det(A),"row swap sign");
 check(det([scale(3,[A[0]])[0],A[1]])===3*det(A),"one-row scale");
 check(det([[2,1],[6,4]])===det([[2,1],[0,1]]),"pivot eliminates entry and preserves determinant");
 check(det([[2,1],[4,2]])===0,"proportional rows");
 check(det([[2,3,1],[0,-3,2],[0,0,4]])===-24,"triangular diagonal");
 const D=[[1,2,0],[0,1,1],[2,0,1]],cof=[[1,2,-2],[-2,1,4],[2,-1,1]],adj=tr(cof);
 check(det(D)===5,"3×3 determinant");
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const minor=D.filter((_,k)=>k!==i).map(row=>row.filter((_,k)=>k!==j));check(cof[i][j]===(-1)**(i+j)*det(minor),"signed cofactor "+i+j);}
 check(eq(mul(D,adj),scale(5,id(3))),"adjugate right");
 check(eq(mul(adj,D),scale(5,id(3))),"adjugate left");
 check(!eq(mul(D,cof),scale(5,id(3))),"cofactor transpose required");
 const R=[[1,2],[2,4],[0,1]];
 check(det([R[0],R[1]])===0&&det([R[0],R[2]])!==0,"one zero minor does not exclude full column rank");
 const R1=[[1,2],[2,4],[-1,-2]];
 check([det([R1[0],R1[1]]),det([R1[0],R1[2]]),det([R1[1],R1[2]])].every(v=>v===0)&&R1[0][0]!==0,"rank-one minor certificate");
 const Ai=[[2,-1],[-3,2]],Bi=[[1,-2],[0,1]];
 check(eq(mul(A,Ai),I)&&eq(mul(Ai,A),I),"inverse both products");
 check(eq(mul(mul(A,B),mul(Bi,Ai)),I),"inverse reverse product");
 check(eq(mul(tr(A),tr(Ai)),I),"inverse transpose");
 check(eq(mul(mul(A,A),mul(Ai,Ai)),I),"negative square");
 const N=[[0,2,1],[0,0,3],[0,0,0]],N2=mul(N,N),I3=id(3);
 check(eq(mul(N2,N),z(3,3)),"nilpotent hypothesis");
 check(eq(mul(add(I3,N),add(sub(I3,N),N2)),I3),"nilpotent inverse identity");
 const P=[[2,4],[0,2]],Q=[[2,-2],[4,0]],X=scale(1/2,add(P,scale(3,Q)));
 check(eq(add(X,P),scale(3,sub(X,Q))),"scalar-only equation");
 check(eq(add(X,P),sub(X,scale(-1,P))),"k=1 consistent identity");
 check(!eq(add(X,P),sub(X,Q)),"k=1 inconsistent case");
 const F=[[1,1],[0,1]],G=[[1,2],[1,1]],H=[[2,3],[4,1]],Rinv=[[1,0],[1,1]],RX=mul(H,Rinv);
 check(eq(mul(sub(scale(2,F),G),Rinv),I),"right-factor coefficient inverse");
 check(eq(scale(2,mul(RX,F)),add(H,mul(RX,G))),"right-factor substitution");
 check(!eq(mul(H,Rinv),mul(Rinv,H)),"right vs left solution differs");
 const U=[[1,2],[3,4]],V=add(Ai,scale(2,U));
 check(eq(scale(1/2,sub(V,Ai)),U),"inverse-known equation");
 const W=sub(A,scale(2,U));
 check(eq(mul(add(W,scale(2,U)),Ai),I),"inverse-of-expression equation");
 const SX=[[1,2,3],[4,5,6]],SY=[[0,-2,1],[2,1,-3]],SP=add(scale(2,SX),SY),SQ=sub(SX,SY);
 check(eq(sub(scale(-1,SP),SQ),scale(-3,SX)),"coupled rectangular X");
 check(eq(sub(scale(2,SQ),SP),scale(-3,SY)),"coupled rectangular Y");
 return n;
}
const comp=competencyMap(indexText);
const negativeFixtures=[x=>x.lessons[0].prerequisites.push(x.lessons.at(-1).id),
x=>{x.lessons[0].title.en="";},
x=>x.lessons[0].practice.push(x.lessons[0].practice[0]),
x=>{x.lessons[0].stages[3].question={answer:"duplicate"};},
x=>{x.lessons.find(l=>l.coverage.decision==="NEW").coverage.assessment="candidate";},
x=>{x.lessons[1].id=x.lessons[0].id;},
x=>{x.lessons[0].stages[4].reference.parts.push("hint");}];
let rejected=0;for(const mutate of negativeFixtures){const copy=JSON.parse(JSON.stringify(path));mutate(copy);try{validate(copy,beginner,comp)}catch{rejected++;}}if(rejected!==negativeFixtures.length)throw Error("negative fixture accepted");
console.log(JSON.stringify({structure:validate(path,beginner,comp),mathWitnesses:mathWitnesses(),negativeFixturesRejected:rejected},null,2));

// Metadata-only verification. No exercise generation, answers or scoring logic.
import {readFileSync,existsSync} from "node:fs";
const file=p=>new URL("../../../../"+p,import.meta.url);
const read=p=>readFileSync(file(p),"utf8");
const json=p=>JSON.parse(read(p));
function readIndex(source){const start=source.indexOf("= {");const end=source.indexOf("\n};",start);if(start<0||end<0)throw Error("Cannot locate competencyIndex literal");return JSON.parse(source.slice(start+2,end+2));}
function validate(manifest,index,beginner,matrices,statisticsSource){
 let assertions=0;const check=(condition,label)=>{assertions++;if(!condition)throw Error(label);};
 const sameSet=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
 const locale=(x,label)=>{for(const lang of ["pl","en"])check(typeof x?.[lang]==="string"&&x[lang].trim().length>0,label+"/"+lang);};
 check(manifest.schemaVersion===1&&manifest.contentMode==="reuse-first"&&manifest.status==="integration-plan-not-published","manifest mode");
 check(manifest.language.join(",")==="pl,en","languages");
 check(manifest.stageContract.ids.join(",")==="foundations,intuition,example,guided,independent,retention","V2 stage order");
 check(manifest.sourceBase===manifest.sources.integrated.head,"exact base");
 const seen=new Set(),routes=new Map(),families=new Map();let edges=0,refs=0;
 const levels=new Set(["easy","medium","hard","advanced","expert"]);
 const decisions={REUSE:0,EXTEND:0,NEW:0};
 for(const r of manifest.routes){
  check(/^mathematics\.[a-z0-9-]+$/.test(r.id)&&!seen.has(r.id),"route ID "+r.id);
  check(Object.hasOwn(decisions,r.decision),"decision "+r.id);decisions[r.decision]++;
  check(new Set(r.requires).size===r.requires.length,"duplicate prerequisite "+r.id);
  for(const p of r.requires){check(seen.has(p),"unresolved, forward or cyclic prerequisite "+r.id+"/"+p);edges++;}
  if(r.kind==="existing-content"){check(["beginner","matrices"].includes(r.artifact)&&r.registryLessonId&&r.skillId,"existing artifact "+r.id);check(r.decision==="REUSE","do not reauthor prior lessons "+r.id);}
  else{check(r.kind==="planned-lesson-route","kind "+r.id);locale(r.title,r.id);check(!r.registryLessonId&&!r.skillId,"proposed route is not registered "+r.id);}
  if(r.boundary)locale(r.boundary,r.id+" boundary");
  if(r.assessment==="related-only"||r.assessment==="existing-theory-only"||r.assessment==="mixed-no-mastery")check(r.practice.length===0,"non-direct assessment "+r.id);
  if(r.practiceFromRoutes)for(const p of r.practiceFromRoutes)check(seen.has(p)&&routes.get(p).practice.length>0,"invalid mixed source "+r.id+"/"+p);
  const own=new Set();
  for(const p of r.practice){check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.familyId)&&!own.has(p.familyId),"invalid or duplicate family "+r.id+"/"+p.familyId);own.add(p.familyId);
    if(p.levels)check(p.levels.length>0&&new Set(p.levels).size===p.levels.length&&p.levels.every(l=>levels.has(l)),"level "+r.id+"/"+p.familyId);
    if(!families.has(p.familyId))families.set(p.familyId,[]);families.get(p.familyId).push(r.id);refs++;
  }
  seen.add(r.id);routes.set(r.id,r);
 }
 const actualFamilies=[...families.keys()];
 const allIndexed=[...new Set(Object.values(index).flatMap(x=>x.familyIds))];
 const unindexed=manifest.inventory.unindexedFamilyIds;
 check(new Set(unindexed).size===unindexed.length&&unindexed.every(x=>!allIndexed.includes(x)),"residual inventory disjoint");
 check(sameSet(actualFamilies,[...allIndexed,...unindexed]),"catalog family union");
 check(actualFamilies.length===manifest.inventory.reportedMathFamilies,"reported family denominator");
 check(allIndexed.length===manifest.inventory.indexedUniqueFamilies,"index union count");
 check(Object.values(manifest.inventory.reportedCategoryCounts).reduce((a,b)=>a+b,0)===actualFamilies.length,"reported category count sum");
 for(const r of manifest.routes)for(const p of r.relatedFamilyIds??[])check(families.has(p),"related practice not in direct inventory "+r.id+"/"+p);
 check(sameSet(manifest.competencies.map(c=>c.id),Object.keys(index)),"all competency IDs");
 check(manifest.competencies.length===manifest.inventory.competencies,"competency denominator");
 let pairs=0;for(const c of manifest.competencies){const actual=index[c.id];
   check(c.indexCoverage===actual.coverage&&c.practiceDecision==="REUSE"&&c.integrationStatus==="candidate","no coverage promotion "+c.id);
   check(sameSet(c.bindings.map(b=>b.familyId),actual.familyIds),"competency family set "+c.id);
   for(const binding of c.bindings){pairs++;check(binding.routeIds.length>0&&new Set(binding.routeIds).size===binding.routeIds.length,"route bindings "+c.id+"/"+binding.familyId);
    for(const id of binding.routeIds)check(families.get(binding.familyId)?.includes(id),"family route does not directly bind "+c.id+"/"+binding.familyId+"/"+id);}
 }
 const duplicates=[...families].filter(([,ids])=>ids.length>1);
 check(sameSet(manifest.sharedFamilies.map(s=>s.familyId),duplicates.map(([id])=>id)),"all shared families have canonical owner");
 for(const s of manifest.sharedFamilies)check(sameSet([s.primaryRouteId,...s.aliasRouteIds],families.get(s.familyId)),"owner/aliases "+s.familyId);
 function verifyPath(kind,path){const imported=manifest.routes.filter(r=>r.artifact===kind);
  check(imported.length===manifest.existingPaths[kind].lessonCount,"declared import count "+kind);
  check(sameSet(imported.map(r=>r.id),path.lessons.map(l=>l.id)),"source content IDs "+kind);
  for(const l of path.lessons){const r=routes.get(l.id);
    check(r.registryLessonId===l.registryLessonId&&r.skillId===l.skillId,"source identity "+l.id);
    check(sameSet(r.requires,l.prerequisites),"source prerequisites "+l.id);
    if(kind==="matrices"){check(r.sourceDecision===l.coverage.decision,"matrix prior decision "+l.id);
      if(r.assessment==="related-only")check(sameSet(r.relatedFamilyIds,[...new Set(l.practice.map(p=>p.familyId))]),"matrix related IDs "+l.id);
      else if(r.assessment!=="mixed-no-mastery"){
       const expected=[...new Set(l.practice.map(p=>p.familyId+"/"+p.difficulty))];
       const actual=r.practice.flatMap(p=>p.levels.map(l=>p.familyId+"/"+l));
       check(sameSet(actual,expected),"matrix exact reference levels "+l.id);
      }
    }
  }
 }
 verifyPath("beginner",beginner);
 const matrixState=matrices?"VERIFIED_SOURCE_REFERENCES":"PENDING_EXTERNAL_ARTIFACT";
 if(matrices)verifyPath("matrices",matrices);
 // Exact literal topic definitions from the current curriculum, not roadmap prose.
 const current=[...statisticsSource.matchAll(/\{\s*id:\s*"([^"]+)"(?:\s*,\s*lesson:\s*"([^"]+)")?\s*\}/g)].map(m=>({topicId:m[1],lessonId:m[2]??null}));
 check(sameSet(manifest.statistics.map(s=>s.topicId),current.map(s=>s.topicId)),"statistics topic IDs");
 let playable=0;
 for(const s of manifest.statistics){check(s.id==="statistics."+s.topicId&&!seen.has(s.id),"statistics ID "+s.id);
  for(const p of s.requires){check(seen.has(p),"statistics prerequisite "+s.id+"/"+p);edges++;}
  const existing=current.find(t=>t.topicId===s.topicId);
  check((s.practice?.lessonId??null)===existing.lessonId,"statistics exact binding "+s.id);
  if(s.practice){playable++;check(s.decision==="REUSE"&&s.availability==="existing-practice-candidate"&&s.practice.levels.join(",")==="easy,medium,hard","active stats "+s.id);}
  else check(s.decision==="NEW"&&s.availability==="planned-unavailable","planned stats cannot be activated "+s.id);
  check(s.titleRef.key.endsWith("."+s.topicId),"statistics locale ref "+s.id);
  seen.add(s.id);
 }
 check(playable===manifest.inventory.statisticsPlayable&&manifest.statistics.length-playable===manifest.inventory.statisticsUnavailable,"statistics playable/planned denominator");
 for(const s of manifest.roadmapSubjects)check(s.availability==="planned"&&s.practice===null,"roadmap only "+s.id);
 for(const g of manifest.gapRegister){check(Object.hasOwn(decisions,g.decision)&&g.routeIds.length>0,"gap "+g.id);for(const r of g.routeIds)check(seen.has(r),"unknown gap route "+g.id+"/"+r);}
 function noBank(x){if(!x||typeof x!=="object")return;for(const [k,v] of Object.entries(x)){check(!["questions","question","answer","answers","solution","solutions","steps","hint","hints","nextHint","generator","parameters","taskId","contentKey"].includes(k),"embedded practice bank field "+k);noBank(v);}}
 noBank(manifest);
 return {assertions,mathRoutes:manifest.routes.length,importedRoutes:manifest.routes.filter(r=>r.kind==="existing-content").length,plannedRoutes:manifest.routes.filter(r=>r.kind==="planned-lesson-route").length,decisions,edges,distinctMathFamilies:actualFamilies.length,mathReferences:refs,indexedFamilies:allIndexed.length,unindexedFamilies:unindexed.length,competencies:manifest.competencies.length,associations:pairs,sharedFamilies:duplicates.length,statisticsTopics:manifest.statistics.length,statisticsPlayable:playable,matrixState};
}
const mutations=[x=>x.routes[0].requires.push(x.routes.at(-1).id),
x=>{x.routes[1].id=x.routes[0].id},
x=>{x.routes.find(r=>r.practice.length).practice[0].familyId="not-a-real-family"},
x=>{x.competencies[0].bindings.pop()},
x=>{x.sharedFamilies[0].primaryRouteId="mathematics.absent"},
x=>{x.statistics.find(s=>!s.practice).availability="existing-practice-candidate"},
x=>{x.routes[0].questions=[{answer:"duplicate"}]}];
function run(manifest,index,beginner,matrices,statsSource){
 const result=validate(manifest,index,beginner,matrices,statsSource);let rejected=0;
 for(const mutate of mutations){const copy=JSON.parse(JSON.stringify(manifest));mutate(copy);try{validate(copy,index,beginner,matrices,statsSource);}catch{rejected++;}}
 if(rejected!==mutations.length)throw Error("Invalid manifest fixture was accepted");
 return {...result,negativeFixturesRejected:rejected};
}
const matrixPath="src/learning/content/matrices-path.json";
const matrices=existsSync(file(matrixPath))?json(matrixPath):null;
if(process.argv.includes("--require-matrices")&&!matrices)throw Error("Missing #356 dependency; integration gate blocked");
console.log(JSON.stringify(run(json("src/learning/content/existing-content-integration.json"),readIndex(read("src/competencyIndex.ts")),json("src/learning/content/beginner-path.json"),matrices,read("src/statistics/curriculum.ts")),null,2));

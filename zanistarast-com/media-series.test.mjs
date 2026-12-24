import assert from "node:assert/strict";
import {SERIES_STAGES,createSeriesQueue,syncSeriesQueue,entryProgress,renderSeriesChecklist,validateEpisodePlan,invalidateConcept} from "./media-series.js";

// All sources, artifacts, reviews and URLs in this test are synthetic test data.
const sources=[
 {id:"fixture-article-a",code:"TEST-A",title:"A comparison",version:"source-v1",language:"tr",publicUrl:"https://example.org/articles/a",privateMetadata:{notForQueue:true}},
 {code:"TEST-B",title:"A practical example",sourceVersion:"source-v1",language:"ku",publicUrl:"https://example.org/articles/b"}
];
const copy=x=>structuredClone(x);
const stageReceipt=entry=>({state:"PASS",sourceVersion:entry.sourceVersion,planRevision:entry.planRevision,evidence:["fixtures/performed-review.json"]});
function completedEntry(entry){
 const result=copy(entry);
 result.plan={...result.plan,state:"READY",audience:"A reader without prior specialist knowledge",objective:"Understand the stated comparison",rationale:"A table gives the exact comparison without an unnecessary film.",outputs:[{id:"comparison",kind:"table",required:true,rationale:"Compare the stated conditions."}],conceptUses:[]};
 result.plan.narrativeBrief={state:"REVIEWED",sourceVersion:result.sourceVersion,planRevision:result.planRevision,centralQuestion:"Which of these stated conditions applies?",whyItMatters:"A person can choose a suitable route in the example.",scenarioKind:"THOUGHT_EXPERIMENT",familiarScenario:"A synthetic choice between two explicitly stated conditions.",currentApproach:{description:"The synthetic baseline groups the two conditions together.",sourceLocator:"fixture source, section 1"},proposedRoute:"Compare the stated conditions separately.",distinctiveContribution:"The example makes the conditional difference visible.",contributionType:"CONDITIONAL_MODEL",routeStatus:"CONDITIONAL",practicalUse:"Clarify the choice within the synthetic example.",conditionsAndLimits:"Only the two stipulated conditions; no empirical superiority claim.",claimEvidence:[{claim:"The two stated conditions differ.",sourceLocator:"fixture source, section 2"}],review:stageReceipt(result)};
 result.stages=Object.fromEntries(SERIES_STAGES.map(s=>[s,stageReceipt(result)]));
 const binding={sourceVersion:result.sourceVersion,planRevision:result.planRevision,outputId:"comparison",outputVersion:"output-v1",mediaVersion:"artifact-v1",evidence:["fixtures/final-output-review.json"]};
 result.outputs=[{id:"comparison",kind:"table",outputVersion:"output-v1",mediaVersion:"artifact-v1",final:true,artifactType:"FINAL_OUTPUT",artifact:"fixtures/comparison-final.csv",production:{...binding,state:"PASS"},review:{...binding,state:"PASS"},release:{...binding,valid:true,admission:"ADMITTED",state:"PUBLISHED",publicUrl:"https://example.org/media/comparison",publishedAt:"2026-12-24T12:00:00.000Z"},liveCheck:{...binding,state:"PASS",publicUrl:"https://example.org/media/comparison",checkedAt:"2026-12-24T12:01:00.000Z"}}];
 return result;
}
const concept={id:"fixture-concept",version:"explanation-v1",homeSourceId:"fixture-article-a",homeLanguage:"tr",requiresInlinePremise:true};
const conceptUse=()=>({conceptId:concept.id,mode:"FULL",explanationVersion:concept.version,scope:"The comparison used in this article",context:"Reading the two stated conditions",sourceLocator:"fixture-source, section 2",explanation:"The comparison distinguishes the stated conditions within this example.",necessaryInline:true,inlinePremise:"These two conditions must be distinguished to follow the example."});
function withConcept(entry){
 const result=completedEntry(entry);
 result.plan.conceptUses=[conceptUse()];
 const validation=validateEpisodePlan(result,[concept]);
 assert.equal(validation.valid,true);
 result.conceptVersions=validation.conceptVersions;
 result.conceptBindings=validation.conceptBindings;
 return result;
}

const queue=createSeriesQueue(sources,{baselineCount:75});
assert.equal(queue.entries.length,2,"a 75-work target must not fabricate the other 73 sources");
assert.equal(queue.baselineCount,75);
assert.equal(queue.baselineMet,false);
assert.equal(queue.entries[1].sourceId,"TEST-B","a supplied source code is a real fallback identity");
assert.deepEqual(Object.keys(queue.entries[0].source),["id","code","title","version","language","publicUrl"]);
assert.equal(queue.entries[0].source.privateMetadata,undefined);
assert.equal(createSeriesQueue([]).entries.length,0);
assert.equal(createSeriesQueue([...sources,copy(sources[0])]).entries.length,2);
assert.equal(createSeriesQueue([...sources,{...sources[0],language:"en"}]).entries.length,3);
const translatedInventory=createSeriesQueue({records:[...sources,{...sources[0],language:"en"}]},{baselineCount:3});
assert.equal(translatedInventory.activeCount,3);
assert.equal(translatedInventory.articleCount,2);
assert.equal(translatedInventory.baselineMet,false,"translations must not inflate the distinct-article baseline");
assert.equal(createSeriesQueue([{title:"No identity",version:"v1",language:"tr"}]).entries.length,0);
assert.equal(createSeriesQueue([{title:"No identity"}]).catalogIssues[0].code,"SOURCE_ID_REQUIRED");
assert.throws(()=>createSeriesQueue({notAnInventory:[]}),TypeError);

const ready=completedEntry(queue.entries[0]);
assert.equal(entryProgress(ready).checked,true);
for(const change of [e=>{delete e.plan.narrativeBrief;},e=>{e.plan.narrativeBrief.centralQuestion="";},e=>{e.plan.narrativeBrief.distinctiveContribution="";},e=>{e.plan.narrativeBrief.currentApproach.sourceLocator="";},e=>{e.plan.narrativeBrief.claimEvidence=[];},e=>{e.plan.narrativeBrief.review.sourceVersion="old";},e=>{e.plan.narrativeBrief.routeStatus=null;}]){
 const candidate=copy(ready);change(candidate);assert.equal(validateEpisodePlan(candidate).valid,false,"generic topic headings or unsupported contribution labels are not an audience narrative brief");assert.equal(entryProgress(candidate).checked,false);
}
assert.deepEqual([entryProgress(ready).producedOutputs,entryProgress(ready).reviewedOutputs,entryProgress(ready).publishedOutputs,entryProgress(ready).liveOutputs],[1,1,1,1]);
assert.equal(entryProgress(ready).requiredOutputs,1,"a static article need not have video outputs");
assert.equal(validateEpisodePlan(ready,[]).scientificValidation,false);

const fakeGreen=copy(queue.entries[0]);
fakeGreen.stages=Object.fromEntries(SERIES_STAGES.map(s=>[s,stageReceipt(fakeGreen)]));
assert.equal(entryProgress(fakeGreen).checked,false,"PASS stage labels cannot replace a plan and real deliverables");
assert.equal(entryProgress(fakeGreen).stages.sourceReview,true);
for(const mutate of [
 e=>{e.outputs=[];},
 e=>{e.plan.outputs=[];},
 e=>{e.outputs[0].artifactType="PROMPT";},
 e=>{e.outputs[0].final=false;},
 e=>{e.outputs[0].artifact="";},
 e=>{e.outputs[0].release.valid=false;},
 e=>{e.outputs[0].release.admission="BLOCKED";},
 e=>{e.outputs[0].release.state="APPROVED";},
 e=>{delete e.outputs[0].release.publicUrl;},
 e=>{delete e.outputs[0].liveCheck;},
 e=>{e.outputs[0].release.mediaVersion="another-cut";},
 e=>{e.outputs[0].release.outputVersion="another-output";},
 e=>{e.outputs[0].release.outputId="another-output-id";},
 e=>{e.outputs[0].review.sourceVersion="old-source";},
 e=>{e.outputs[0].liveCheck.planRevision=2;},
 e=>{e.outputs[0].liveCheck.publicUrl="https://example.org/media/another";},
 e=>{e.outputs[0].liveCheck.checkedAt="2026-12-24T11:59:00.000Z";},
 e=>{e.outputs[0].production.evidence=[];},
 e=>{e.outputs.push(copy(e.outputs[0]));},
 e=>{e.plan.outputs[0].required=false;},
 e=>{e.plan.state="DRAFT";},
 e=>{e.source.version="not-the-bound-source";}
]) {
 const candidate=copy(ready);mutate(candidate);
 assert.equal(entryProgress(candidate).checked,false,"a plan, prompt or mismatched receipt must not turn a work green");
}
for(const stage of SERIES_STAGES)for(const change of [{evidence:[]},{sourceVersion:"old-source"},{planRevision:9},{state:"HOLD"}]) {
 const candidate=copy(ready);Object.assign(candidate.stages[stage],change);
 assert.equal(entryProgress(candidate).checked,false,`${stage} requires exact-source/revision PASS evidence`);
}
const secondOutput=copy(ready);
secondOutput.plan.outputs.push({id:"diagram",kind:"diagram",required:true,rationale:"Show a supporting relationship."});
assert.equal(entryProgress(secondOutput).requiredOutputs,2);
assert.equal(entryProgress(secondOutput).checked,false,"every selected output must finish, not just the primary one");
const producedOnly=copy(ready);delete producedOnly.outputs[0].review;
assert.deepEqual([entryProgress(producedOnly).producedOutputs,entryProgress(producedOnly).reviewedOutputs,entryProgress(producedOnly).publishedOutputs],[1,0,0]);
const reviewedOnly=copy(ready);delete reviewedOnly.outputs[0].release;
assert.deepEqual([entryProgress(reviewedOnly).producedOutputs,entryProgress(reviewedOnly).reviewedOutputs,entryProgress(reviewedOnly).publishedOutputs],[1,1,0]);
const publishedOnly=copy(ready);delete publishedOnly.outputs[0].liveCheck;
assert.deepEqual([entryProgress(publishedOnly).publishedOutputs,entryProgress(publishedOnly).liveOutputs],[1,0]);

const unknown=createSeriesQueue([{id:"provided-id",title:"Unversioned source",version:null,language:"tr"}]).entries[0];
assert.equal(unknown.sourceVersion,null);
assert.equal(entryProgress(completedEntry(unknown)).checked,false,"null source versions stay blocked even under synthetic PASS labels");
const conflicting=createSeriesQueue([sources[0],{...sources[0],version:"source-v2"}]);
assert.equal(conflicting.entries.length,1);
assert.equal(entryProgress(completedEntry(conflicting.entries[0])).checked,false,"conflicting authoritative versions must not silently choose one");

const retained=copy(queue);retained.entries[0]=ready;
const same=syncSeriesQueue(retained,[{...sources[0],title:"Updated display title"},sources[1]]);
assert.equal(entryProgress(same.entries[0]).checked,true);
assert.deepEqual(same.entries[0].stages,retained.entries[0].stages);
assert.deepEqual(same.entries[0].outputs,retained.entries[0].outputs);
assert.equal(same.entries[0].planRevision,1);
assert.equal(retained.entries[0].source.title,"A comparison","synchronization does not mutate the original queue");
const changed=syncSeriesQueue(retained,[{...sources[0],version:"source-v2"},sources[1]]);
assert.equal(changed.entries[0].planRevision,2);
assert.equal(changed.entries[0].sourceVersion,"source-v2");
assert.ok(SERIES_STAGES.every(s=>changed.entries[0].stages[s].state==="PENDING"));
assert.deepEqual(changed.entries[0].outputs,[]);
assert.equal(changed.entries[0].audit[0].previous.outputs[0].release.admission,"ADMITTED");
assert.equal(changed.entries[0].audit[0].previous.sourceVersion,"source-v1");
assert.deepEqual(changed.entries[1],retained.entries[1]);
assert.equal(entryProgress(changed.entries[0]).checked,false);
const lostVersion=syncSeriesQueue(retained,[{...sources[0],version:null},sources[1]]);
assert.equal(lostVersion.entries[0].sourceVersion,null);
assert.equal(entryProgress(lostVersion.entries[0]).checked,false);
const removed=syncSeriesQueue(retained,[sources[1]]);
assert.equal(removed.entries.length,2,"removed sources retain their audit record");
assert.equal(removed.entries[0].active,false);
assert.equal(entryProgress(removed.entries[0]).checked,false);

// Test-only inventory proves the queue grows past its target; no production IDs are generated.
const seventyFive=Array.from({length:75},(_,i)=>({id:`test-only-source-${i+1}`,title:`Test-only source ${i+1}`,version:"fixture-v1",language:"tr"}));
const full=createSeriesQueue(seventyFive);
full.entries[0]=completedEntry(full.entries[0]);
const seventySixth={id:"test-only-source-76",title:"An appended inventory work",version:"fixture-v1",language:"tr"};
const grown=syncSeriesQueue(full,[...seventyFive,seventySixth]);
assert.equal(grown.activeCount,76);
assert.equal(grown.entries.length,76);
assert.equal(grown.entries[75].sourceId,seventySixth.id);
assert.equal(grown.baselineMet,true);
assert.equal(entryProgress(grown.entries[0]).checked,true);
assert.equal(entryProgress(grown.entries[75]).checked,false);

for(const targetDurationMinutes of [undefined,12,21,6.5]) {
 const draft=copy(ready);draft.plan.state="DRAFT";
 draft.plan.outputs=[{id:"episode-1",kind:"video",required:true,rationale:"A short demonstration helps this article.",...(targetDurationMinutes===undefined?{}:{targetDurationMinutes})}];
 assert.equal(validateEpisodePlan(draft,[]).valid,true,"duration targets are optional and may follow actual content needs");
 assert.equal(entryProgress(draft).checked,false,"a valid episode draft is not produced or published");
}
const badDuration=copy(ready);badDuration.plan.outputs[0].targetDurationMinutes=12;
assert.equal(validateEpisodePlan(badDuration,[]).valid,false,"a static article does not acquire an invented video duration");

const dependent=withConcept(queue.entries[0]);
assert.equal(entryProgress(dependent).checked,true);
for(const mutate of [
 u=>{u.explanationVersion="old-explanation";},
 u=>{u.scope="";},
 u=>{u.context="";},
 u=>{u.sourceLocator="";},
 u=>{u.inlinePremise="";},
 u=>{u.inlinePremise="https://example.org/read-this-first";},
 u=>{u.necessaryInline=false;u.inlinePremise="";},
 u=>{u.mode="RECAP";u.explanation=Array(121).fill("word").join(" ");}
]) {
 const candidate=copy(dependent);mutate(candidate.plan.conceptUses[0]);
 assert.equal(validateEpisodePlan(candidate,[concept]).valid,false,"concept reuse must preserve scope, context, locator, version and necessary inline premise");
}
for(const mode of ["RECAP","EXTENSION"]) {
 const candidate=copy(dependent);candidate.plan.conceptUses[0].mode=mode;
 assert.equal(validateEpisodePlan(candidate,[concept]).valid,true);
}
const wrongHome=copy(dependent);wrongHome.sourceId="another-article";
assert.equal(validateEpisodePlan(wrongHome,[concept]).valid,false);
wrongHome.source.id="another-article";
assert.equal(entryProgress(wrongHome).checked,false,"stored accepted concept metadata must preserve the FULL home restriction");
const versionsOnly=copy(dependent);delete versionsOnly.conceptBindings;
assert.equal(entryProgress(versionsOnly).checked,false,"a naked version map cannot replace the accepted concept binding");
const ehad=copy(dependent);ehad.plan.conceptUses[0]={...ehad.plan.conceptUses[0],conceptId:"Ehad",role:"CLASSIFICATION_LAYER"};
assert.equal(validateEpisodePlan(ehad,[{...concept,id:"Ehad"}]).valid,false,"Ehad must not become a classification layer");
assert.equal(validateEpisodePlan(dependent,[concept,{...concept,version:"conflicting-version"}]).valid,false);
const conceptQueue=copy(queue);conceptQueue.entries=[dependent,completedEntry(queue.entries[1])];
const invalidated=invalidateConcept(conceptQueue,concept.id,"explanation-v2");
assert.equal(invalidated.entries[0].planRevision,2);
assert.equal(invalidated.entries[0].plan.conceptUses[0].explanationVersion,"explanation-v1","updating a concept must not silently rewrite the explanation");
assert.equal(invalidated.entries[0].conceptVersions[concept.id],"explanation-v2");
assert.equal(invalidated.entries[0].stages.sourceReview.state,"PASS");
assert.equal(entryProgress(invalidated.entries[0]).stages.sourceReview,true,"an unchanged source review survives a concept-only change");
assert.ok(SERIES_STAGES.slice(1).every(s=>invalidated.entries[0].stages[s].state==="PENDING"));
assert.equal(entryProgress(invalidated.entries[0]).checked,false);
assert.equal(entryProgress(invalidated.entries[0]).producedOutputs,0,"old artifacts do not satisfy a revised plan");
assert.equal(invalidated.entries[0].audit[0].previous.outputs[0].release.state,"PUBLISHED");
assert.deepEqual(invalidated.entries[1],conceptQueue.entries[1],"unrelated article reviews must remain untouched");
assert.equal(entryProgress(invalidated.entries[1]).checked,true);
assert.deepEqual(invalidateConcept(invalidated,concept.id,"explanation-v2"),invalidated,"repeated synchronization is idempotent");
assert.equal(conceptQueue.entries[0].planRevision,1);

assert.doesNotThrow(()=>entryProgress(null));
assert.equal(entryProgress(null).checked,false);
const malformed=copy(ready);malformed.plan.outputs=[null];malformed.outputs=[null];
assert.doesNotThrow(()=>entryProgress(malformed));
assert.equal(entryProgress(malformed).checked,false);
const noLanguage=copy(dependent);noLanguage.language=null;
assert.doesNotThrow(()=>validateEpisodePlan(noLanguage,[concept]));
assert.equal(validateEpisodePlan(noLanguage,[concept]).valid,false);
assert.doesNotThrow(()=>invalidateConcept({...queue,entries:[null]},concept.id,"explanation-v2"));
const report=renderSeriesChecklist(retained);
assert.match(report,/- \[x\] \*\*A comparison\*\*/u);
assert.match(report,/başlangıç hedefi: 75/u);
assert.match(renderSeriesChecklist(queue),/tamamlanan dil kaydı: 0/u);
assert.doesNotMatch(renderSeriesChecklist(queue),/- \[x\]/u);

console.log("media-series tests passed");

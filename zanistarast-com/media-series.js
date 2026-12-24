// Planning and receipt bookkeeping only. This module does not establish scientific truth
// or perform the source, Rasterast, publication or live-service reviews it records.
export const SERIES_STAGES=Object.freeze(["sourceReview","formatPlan","script","storyboardSample","production","rasterast","release","liveCheck"]);
export const SERIES_OUTPUT_KINDS=Object.freeze(["text","table","graphic","diagram","image","audio","video","animation","short-film","documentary"]);
const labels={sourceReview:"Kaynak incelemesi",formatPlan:"Format ve bölüm planı",script:"Senaryo / içerik taslağı",storyboardSample:"Storyboard / örnek",production:"Üretim",rasterast:"Rasterast",release:"Yayın",liveCheck:"Canlı çıktı kontrolü"};
const record=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const list=x=>Array.isArray(x)?x:[];
const text=x=>typeof x==="string"&&x.trim()?x.trim():null;
const version=x=>text(x);
const unique=xs=>new Set(xs).size===xs.length;
const clone=x=>JSON.parse(JSON.stringify(x));
const revision=x=>Number.isSafeInteger(x)&&x>0;
const evidence=x=>Array.isArray(x)&&x.length>0&&x.every(e=>text(e));
const own=(x,key)=>record(x)&&Object.hasOwn(x,key);
const bound=(r,e)=>record(r)&&version(e.sourceVersion)&&r.sourceVersion===e.sourceVersion&&revision(e.planRevision)&&r.planRevision===e.planRevision&&evidence(r.evidence);
const passed=(r,e)=>bound(r,e)&&r.state==="PASS";
const timestamp=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(x)&&Number.isFinite(Date.parse(x));
const publicUrl=x=>{if(!text(x)||/[\u0000-\u001f\u007f]/u.test(x))return null;try{const u=new URL(x);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
const keyFor=s=>JSON.stringify([s.id??s.code,s.language]);
const pending=(sourceVersion,planRevision)=>({state:"PENDING",sourceVersion,planRevision,evidence:[]});
const stages=(sourceVersion,planRevision)=>Object.fromEntries(SERIES_STAGES.map(s=>[s,pending(sourceVersion,planRevision)]));
export function createNarrativeBrief(sourceVersion,planRevision,question=""){
 return {state:"DRAFT",sourceVersion,planRevision,centralQuestion:question,whyItMatters:"",scenarioKind:null,familiarScenario:"",currentApproach:{description:"",sourceLocator:""},proposedRoute:"",distinctiveContribution:"",contributionType:null,routeStatus:null,practicalUse:"",conditionsAndLimits:"",claimEvidence:[],review:pending(sourceVersion,planRevision)};
}
export function validateNarrativeBrief(entry){
 const brief=entry?.plan?.narrativeBrief,errors=[];
 if(!record(brief)||brief.sourceVersion!==entry?.sourceVersion||brief.planRevision!==entry?.planRevision)return {valid:false,errors:["NARRATIVE_BRIEF_BINDING_REQUIRED"]};
 for(const key of ["centralQuestion","whyItMatters","familiarScenario","proposedRoute","distinctiveContribution","practicalUse","conditionsAndLimits"])if(!text(brief[key]))errors.push(`NARRATIVE_FIELD_REQUIRED:${key}`);
 if(!["REAL_CASE","FICTION","THOUGHT_EXPERIMENT","DIRECT_EXPLANATION"].includes(brief.scenarioKind))errors.push("NARRATIVE_SCENARIO_KIND_REQUIRED");
 if(!text(brief.currentApproach?.description)||!text(brief.currentApproach?.sourceLocator))errors.push("CURRENT_APPROACH_SOURCE_REQUIRED");
 if(!["CONCEPTUAL","METHOD","EMPIRICAL","CONDITIONAL_MODEL","APPLICATION_PROPOSAL","RESEARCH_ROUTE"].includes(brief.contributionType)||!["DEMONSTRATED","CONDITIONAL","PROPOSED","INTERPRETIVE"].includes(brief.routeStatus))errors.push("CONTRIBUTION_SCOPE_REQUIRED");
 if(!Array.isArray(brief.claimEvidence)||!brief.claimEvidence.length||brief.claimEvidence.some(x=>!text(x?.claim)||!text(x?.sourceLocator)))errors.push("NARRATIVE_CLAIM_EVIDENCE_REQUIRED");
 if(brief.state!=="REVIEWED"||!passed(brief.review,entry))errors.push("NARRATIVE_REVIEW_REQUIRED");
 return {valid:errors.length===0,errors};
}

function sourceRecord(input){
 if(!record(input))return null;
 const id=text(input.id),code=text(input.code);
 if(!id&&!code)return null;
 return {id,code,title:text(input.title)??"",version:version(own(input,"sourceVersion")?input.sourceVersion:input.version),language:text(input.language)?.toLowerCase()??null,publicUrl:publicUrl(input.publicUrl),...(text(input.question)?{question:text(input.question)}:{})};
}
function inventory(catalog){
 const records=Array.isArray(catalog)?catalog:catalog?.sources??catalog?.records;
 if(!Array.isArray(records))throw new TypeError("catalog must be an authoritative array, {sources: []} or {records: []}");
 const sources=new Map(),conflicts=new Set(),issues=[];
 records.forEach((raw,index)=>{
  const s=sourceRecord(raw);
  if(!s){issues.push({code:"SOURCE_ID_REQUIRED",index});return}
  const key=keyFor(s),previous=sources.get(key);
  if(previous&&previous.version!==s.version){conflicts.add(key);issues.push({code:"CONFLICTING_SOURCE_VERSIONS",key});return}
  sources.set(key,s);
 });
 return {sources,conflicts,issues};
}
function freshEntry(source,conflict=false){
 const sourceId=source.id??source.code;
 return {key:keyFor(source),source,sourceId,sourceVersion:source.version,language:source.language,active:true,catalogConflict:conflict,planRevision:1,plan:{state:"DRAFT",sourceVersion:source.version,revision:1,audience:"",objective:source.question??"",rationale:"",narrativeBrief:createNarrativeBrief(source.version,1,source.question??""),outputs:[],conceptUses:[]},conceptVersions:{},conceptBindings:{},stages:stages(source.version,1),outputs:[],audit:[]};
}
function queueResult(entries,baselineCount,inv,conceptVersions={}){
 const active=entries.filter(e=>e.active),articleCount=new Set(active.map(e=>e.sourceId)).size;
 return {schemaVersion:1,baselineCount,activeCount:active.length,articleCount,baselineMet:articleCount>=baselineCount,entries,conceptVersions,catalogIssues:inv.issues};
}

/** Baseline is a count target, never fabricated article records. Source metadata is allowlisted. */
export function createSeriesQueue(catalog,{baselineCount=75}={}){
 if(!Number.isSafeInteger(baselineCount)||baselineCount<0)throw new TypeError("baselineCount must be a nonnegative integer");
 const inv=inventory(catalog);
 return queueResult([...inv.sources].map(([key,s])=>freshEntry(s,inv.conflicts.has(key))),baselineCount,inv);
}

/** Pure synchronization: unchanged work/language versions retain decisions; absent work is archived. */
export function syncSeriesQueue(queue,catalog){
 if(queue?.schemaVersion!==1||!Array.isArray(queue.entries))throw new TypeError("invalid series queue");
 const inv=inventory(catalog),remaining=new Map(inv.sources),entries=[],seen=new Set();
 for(const old of queue.entries){
  if(!record(old)||!text(old.sourceId))continue;
  const key=JSON.stringify([old.sourceId,old.language??null]);
  if(seen.has(key))throw new TypeError("duplicate queue identity");
  seen.add(key);
  const current=remaining.get(key),entry=clone(old);
  if(!current){
   if(entry.active!==false)entry.audit=[...list(entry.audit),{event:"SOURCE_REMOVED",sourceVersion:entry.sourceVersion,planRevision:entry.planRevision}];
   entry.active=false;entries.push(entry);continue;
  }
  remaining.delete(key);
  if(entry.sourceVersion!==current.version){
   const previous={sourceVersion:entry.sourceVersion,planRevision:entry.planRevision,plan:entry.plan,stages:entry.stages,outputs:entry.outputs,conceptVersions:entry.conceptVersions,conceptBindings:entry.conceptBindings};
   const nextRevision=revision(entry.planRevision)?entry.planRevision+1:1;
   entry.audit=[...list(entry.audit),{event:"SOURCE_VERSION_CHANGED",fromVersion:entry.sourceVersion,toVersion:current.version,previous:clone(previous)}];
   entry.sourceVersion=current.version;entry.planRevision=nextRevision;
   entry.plan={...entry.plan,state:"DRAFT",sourceVersion:current.version,revision:nextRevision,narrativeBrief:createNarrativeBrief(current.version,nextRevision,current.question??"")};
   entry.stages=stages(current.version,nextRevision);entry.outputs=[];
  }
  entry.key=key;entry.source=current;entry.language=current.language;entry.active=true;entry.catalogConflict=inv.conflicts.has(key);
  if(!record(entry.plan.narrativeBrief))entry.plan.narrativeBrief=createNarrativeBrief(current.version,entry.planRevision,current.question??entry.plan.objective??"");
  entries.push(entry);
 }
 for(const [key,s]of remaining)entries.push(freshEntry(s,inv.conflicts.has(key)));
 return queueResult(entries,queue.baselineCount,inv,clone(queue.conceptVersions??{}));
}

function conceptsFrom(catalog){
 const items=Array.isArray(catalog)?catalog:list(catalog?.concepts);
 const map=new Map(),conflicts=new Set();
 for(const c of items){
  if(!record(c)||!text(c.id))continue;
  const next={...c,version:version(c.explanationVersion??c.version)};
  if(map.has(c.id)&&map.get(c.id).version!==next.version)conflicts.add(c.id);
  map.set(c.id,next);
 }
 for(const id of conflicts)map.delete(id);
 return map;
}
const hasInline=x=>!!text(x)&&!/^https?:\/\/\S+$/iu.test(x.trim());

/**
 * Plan outputs: {id,kind,required:true,rationale,targetDurationMinutes?}.
 * Concept uses: {conceptId,mode,explanationVersion,scope,context,sourceLocator,
 *   explanation,necessaryInline:boolean,inlinePremise?}.
 * Concept catalog: [{id,version,homeSourceId?,homeLanguage?,requiresInlinePremise?}].
 * Copy returned conceptVersions AND conceptBindings to the entry when accepting a reviewed plan.
 * Validation is structural; it does not declare the explanation scientifically true.
 */
export function validateEpisodePlan(entry,conceptCatalog=[]){
 const errors=[],warnings=[],plan=entry?.plan,concepts=conceptsFrom(conceptCatalog),conceptVersions={},conceptBindings={};
 if(!text(entry?.sourceId)||!text(entry?.language)||!version(entry?.sourceVersion))errors.push("SOURCE_IDENTITY_OR_VERSION_REQUIRED");
 if(!revision(entry?.planRevision)||!record(plan)||plan.sourceVersion!==entry?.sourceVersion||plan.revision!==entry?.planRevision)errors.push("PLAN_BINDING_INVALID");
 for(const field of ["audience","objective","rationale"])if(!text(plan?.[field]))errors.push(`PLAN_FIELD_REQUIRED:${field}`);
 const narrative=validateNarrativeBrief(entry);if(!narrative.valid)errors.push(...narrative.errors);
 if(!Array.isArray(plan?.outputs)||!plan.outputs.length)errors.push("PLANNED_OUTPUTS_REQUIRED");
 const outputs=list(plan?.outputs),ids=outputs.map(o=>o?.id);
 if(!unique(ids)||outputs.some(o=>!record(o)||!text(o.id)))errors.push("PLANNED_OUTPUT_IDS_INVALID");
 for(const o of outputs){
  if(!record(o))continue;
  if(!SERIES_OUTPUT_KINDS.includes(o.kind)||!text(o.rationale)||o.required!==true)errors.push("PLANNED_OUTPUT_INVALID");
  if(o.targetDurationMinutes!=null&&(!["video","audio","animation","short-film","documentary"].includes(o.kind)||!Number.isFinite(o.targetDurationMinutes)||o.targetDurationMinutes<=0))errors.push("DURATION_TARGET_INVALID");
 }
 if(!outputs.some(o=>o?.required===true))errors.push("REQUIRED_OUTPUT_REQUIRED");
 if(!Array.isArray(plan?.conceptUses))errors.push("CONCEPT_USES_ARRAY_REQUIRED");
 const uses=list(plan?.conceptUses),useKeys=uses.map(u=>JSON.stringify([u?.conceptId,u?.scope,u?.context]));
 if(!unique(useKeys))errors.push("DUPLICATE_CONCEPT_USE");
 for(const use of uses){
  if(!record(use)){errors.push("CONCEPT_USE_INVALID");continue}
  const concept=concepts.get(use.conceptId);
  if(!concept||!concept.version){errors.push(`CONCEPT_VERSION_UNKNOWN:${use.conceptId??""}`);continue}
  conceptVersions[use.conceptId]=concept.version;
  conceptBindings[use.conceptId]={id:concept.id,version:concept.version,homeSourceId:text(concept.homeSourceId),homeLanguage:text(concept.homeLanguage)?.toLowerCase()??null,requiresInlinePremise:concept.requiresInlinePremise===true,classificationLayerAllowed:concept.classificationLayerAllowed!==false&&concept.id.toLowerCase()!=="ehad",forbiddenRoles:list(concept.forbiddenRoles).filter(x=>text(x))};
  if(use.explanationVersion!==concept.version)errors.push(`CONCEPT_VERSION_MISMATCH:${use.conceptId}`);
  if(!["FULL","RECAP","EXTENSION"].includes(use.mode)||!["scope","context","sourceLocator"].every(k=>text(use[k]))||!hasInline(use.explanation)||typeof use.necessaryInline!=="boolean")errors.push(`CONCEPT_USE_INVALID:${use.conceptId}`);
  if((use.necessaryInline===true||concept.requiresInlinePremise===true)&&!hasInline(use.inlinePremise))errors.push(`INLINE_PREMISE_REQUIRED:${use.conceptId}`);
  if((concept.classificationLayerAllowed===false||concept.id.toLowerCase()==="ehad")&&(use.classificationLayer===true||use.role==="CLASSIFICATION_LAYER")||list(concept.forbiddenRoles).includes(use.role))errors.push(`CONCEPT_ROLE_FORBIDDEN:${use.conceptId}`);
  if(use.mode==="RECAP"&&(text(use.explanation)?.split(/\s+/u).length??0)>120)errors.push(`RECAP_TOO_LONG:${use.conceptId}`);
  if(use.mode==="FULL"){
   if(text(concept.homeSourceId)&&(concept.homeSourceId!==entry?.sourceId||text(concept.homeLanguage)&&concept.homeLanguage.toLowerCase()!==text(entry?.language)?.toLowerCase()))errors.push(`FULL_EXPLANATION_OUTSIDE_HOME:${use.conceptId}`);
   if(!text(concept.homeSourceId))warnings.push(`FULL_HOME_NOT_RECORDED:${use.conceptId}`);
  }
 }
 return {valid:errors.length===0,errors:[...new Set(errors)],warnings:[...new Set(warnings)],requiredOutputIds:outputs.filter(o=>o?.required===true).map(o=>o.id),conceptVersions,conceptBindings,scientificValidation:false};
}

function outputProgress(output,planned,entry){
 const valid=record(output)&&output.id===planned.id&&output.kind===planned.kind&&text(output.outputVersion)&&text(output.mediaVersion)&&output.final===true&&output.artifactType==="FINAL_OUTPUT"&&text(output.artifact);
 const matches=r=>valid&&bound(r,entry)&&r.outputId===output.id&&r.outputVersion===output.outputVersion&&r.mediaVersion===output.mediaVersion;
 const produced=!!(matches(output?.production)&&output.production.state==="PASS");
 const reviewed=!!(produced&&matches(output?.review)&&output.review.state==="PASS");
 const published=!!(reviewed&&matches(output?.release)&&output.release.valid===true&&output.release.admission==="ADMITTED"&&output.release.state==="PUBLISHED"&&publicUrl(output.release.publicUrl)&&timestamp(output.release.publishedAt));
 const live=!!(published&&matches(output?.liveCheck)&&output.liveCheck.state==="PASS"&&publicUrl(output.liveCheck.publicUrl)===publicUrl(output.release.publicUrl)&&timestamp(output.liveCheck.checkedAt)&&Date.parse(output.liveCheck.checkedAt)>=Date.parse(output.release.publishedAt));
 return {id:planned.id,produced,reviewed,published,live};
}

/** Checkboxes are recomputed from current-version reviews AND every required final output. */
export function entryProgress(entry){
 const blockers=[];
 if(!record(entry))return {checked:false,blocked:true,blockers:["ENTRY_REQUIRED"],stages:Object.fromEntries(SERIES_STAGES.map(s=>[s,false])),outputs:[],requiredOutputs:0,producedOutputs:0,reviewedOutputs:0,publishedOutputs:0,liveOutputs:0};
 if(entry.active!==true)blockers.push("SOURCE_NOT_ACTIVE");
 if(entry.catalogConflict===true)blockers.push("SOURCE_CATALOG_CONFLICT");
 if(!version(entry.sourceVersion))blockers.push("SOURCE_VERSION_REQUIRED");
 const identityValid=!!(text(entry.sourceId)&&text(entry.language)&&revision(entry.planRevision)&&record(entry.source)&&(entry.source.id??entry.source.code)===entry.sourceId&&entry.source.version===entry.sourceVersion&&entry.source.language===entry.language);
 if(!identityValid)blockers.push("ENTRY_SOURCE_BINDING_INVALID");
 const catalog=Object.entries(record(entry.conceptBindings)?entry.conceptBindings:{}).filter(([id,c])=>record(c)&&c.id===id).map(([id,c])=>({...c,version:own(entry.conceptVersions,id)?entry.conceptVersions[id]:null}));
 const plan=validateEpisodePlan(entry,catalog);
 if(!plan.valid)blockers.push(...plan.errors);
 if(!Array.isArray(entry.outputs))blockers.push("OUTPUTS_ARRAY_REQUIRED");
 const actual=list(entry.outputs),planned=list(entry.plan?.outputs).filter(o=>o?.required===true);
 if(!unique(actual.map(o=>o?.id))||actual.some(o=>!record(o)||!text(o.id)))blockers.push("OUTPUT_IDS_INVALID");
 const plannedIds=new Set(list(entry.plan?.outputs).map(o=>o?.id));
 if(actual.some(o=>!plannedIds.has(o?.id)))blockers.push("UNPLANNED_OUTPUT");
 const outputStates=planned.map(p=>outputProgress(actual.find(o=>o?.id===p.id),p,entry));
 const complete=k=>outputStates.length>0&&outputStates.every(o=>o[k]);
 const outputListsValid=Array.isArray(entry.outputs)&&unique(actual.map(o=>o?.id))&&!actual.some(o=>!record(o)||!text(o.id)||!plannedIds.has(o.id));
 const stageChecks={},base=entry.active===true&&entry.catalogConflict!==true&&!!version(entry.sourceVersion)&&identityValid;
 let previous=base;
 for(const s of SERIES_STAGES){
  const delivery=s==="formatPlan"?plan.valid&&entry.plan.state==="READY":s==="production"?outputListsValid&&complete("produced"):s==="rasterast"?complete("reviewed"):s==="release"?complete("published"):s==="liveCheck"?complete("live"):true;
  stageChecks[s]=!!(previous&&passed(entry.stages?.[s],entry)&&delivery);previous=stageChecks[s];
 }
 for(const s of SERIES_STAGES)if(!stageChecks[s])blockers.push(`STAGE_OPEN:${s}`);
 const checked=SERIES_STAGES.every(s=>stageChecks[s])&&complete("live");
 return {checked,blocked:!checked,blockers:[...new Set(blockers)],stages:stageChecks,outputs:outputStates,requiredOutputs:outputStates.length,producedOutputs:outputStates.filter(o=>o.produced).length,reviewedOutputs:outputStates.filter(o=>o.reviewed).length,publishedOutputs:outputStates.filter(o=>o.published).length,liveOutputs:outputStates.filter(o=>o.live).length};
}

/** Only dependent entries change. The unchanged source review can carry forward explicitly. */
export function invalidateConcept(queue,conceptId,newVersion){
 if(queue?.schemaVersion!==1||!Array.isArray(queue.entries)||!text(conceptId))throw new TypeError("invalid queue or concept identity");
 const result=clone(queue),nextVersion=version(newVersion);
 result.conceptVersions={...result.conceptVersions,[conceptId]:nextVersion};
 result.entries=result.entries.map(entry=>{
  if(!record(entry))return entry;
  const uses=list(entry.plan?.conceptUses).filter(u=>u?.conceptId===conceptId);
  if(!uses.length)return entry;
  const known=own(entry.conceptVersions,conceptId)?entry.conceptVersions[conceptId]:uses[0].explanationVersion;
  if(known===nextVersion)return entry;
  const previous={planRevision:entry.planRevision,plan:clone(entry.plan),stages:clone(entry.stages??{}),outputs:clone(list(entry.outputs)),conceptVersions:clone(entry.conceptVersions??{}),conceptBindings:clone(entry.conceptBindings??{})};
  const nextRevision=revision(entry.planRevision)?entry.planRevision+1:1;
  const sourceReview=passed(entry.stages?.sourceReview,entry)?{...entry.stages.sourceReview,planRevision:nextRevision,carriedFromPlanRevision:entry.planRevision}:pending(entry.sourceVersion,nextRevision);
  entry.audit=[...list(entry.audit),{event:"CONCEPT_VERSION_CHANGED",conceptId,fromVersion:known??null,toVersion:nextVersion,previous}];
  entry.planRevision=nextRevision;entry.plan={...entry.plan,state:"DRAFT",revision:nextRevision};
  entry.conceptVersions={...entry.conceptVersions,[conceptId]:nextVersion};
  if(record(entry.conceptBindings?.[conceptId]))entry.conceptBindings[conceptId]={...entry.conceptBindings[conceptId],version:nextVersion};
  entry.stages={...stages(entry.sourceVersion,nextRevision),sourceReview};
  return entry;
 });
 return result;
}

const markdown=x=>String(x??"").replace(/[\r\n]+/gu," ").replace(/[\\`*_[\]<>]/gu,c=>`\\${c}`);
/** Markdown checklist for a private/local planning report; no stage is manually checked here. */
export function renderSeriesChecklist(queue){
 const entries=list(queue?.entries),active=entries.filter(e=>e?.active===true),done=active.filter(e=>entryProgress(e).checked).length;
 const articleCount=new Set(active.map(e=>e.sourceId)).size;
 const lines=["# Makale ve medya üretim serisi","",`Envanter: ${articleCount} makale, ${active.length} dil kaydı; başlangıç hedefi: ${queue?.baselineCount??75}; tamamlanan dil kaydı: ${done}.`,"","Onay kutuları sürüme bağlı kayıtlar ve gerçek çıktı teslimleri üzerinden hesaplanır.",""];
 for(const e of entries){
  const p=entryProgress(e),name=markdown(e?.source?.title||e?.sourceId||"Kimlik bekleniyor"),meta=markdown(`${e?.sourceId??"?"} · ${e?.language??"?"} · ${e?.sourceVersion??"sürüm bekleniyor"}`);
  lines.push(`- [${p.checked?"x":" "}] **${name}** — ${meta}${e?.active===false?" (envanterden kaldırıldı)":""}`);
  for(const s of SERIES_STAGES)lines.push(`  - [${p.stages[s]?"x":" "}] ${labels[s]}`);
  lines.push(`  - Zorunlu çıktılar ${p.requiredOutputs}: üretildi ${p.producedOutputs}, incelendi ${p.reviewedOutputs}, yayımlandı ${p.publishedOutputs}, canlı kontrol ${p.liveOutputs}.`);
 }
 return lines.join("\n")+"\n";
}

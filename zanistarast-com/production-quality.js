// Structural evidence checks support editorial review; they do not certify truth or taste.
export const PRODUCTION_CHECKS=Object.freeze({
 brief:["audience","genreAndScope","claimLedger","formatDecision"],
 script:["humanStory","plainLanguage","conceptBoundaries"],
 culture:["localResearch","dignity","continuity"],
 previsual:["storyboard","sampleReview","productionPlan"],
 picture:["actualAssetReview","continuityAndArtifacts","pacing"],
 sound:["intelligibility","rightsAndLevels"],
 captions:["languageReview","mobileReadability","sourcePlacement"],
 audience:["comprehension","editorialResponse"],
 release:["finalPlayback","creditsAndRights","versionSignoff"]
});
for(const checks of Object.values(PRODUCTION_CHECKS))Object.freeze(checks);
const PREPRODUCTION=["brief","script","culture","previsual"];
const STATES=new Set(["PENDING","PASS","FAIL","HOLD"]);
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const list=x=>Array.isArray(x)?x:[];
const unique=items=>new Set(items).size===items.length;
const identity=(a,b)=>a?.candidateId===b?.candidateId&&a?.version===b?.version;
const digest=x=>typeof x==="string"&&/^[a-f0-9]{64}$/i.test(x);
export const PRESENTATION_FORMATS=Object.freeze(["GRAPHIC","DIAGRAM","TABLE","IMAGE","ANIMATION","NARRATION","PRESENTER","SHORT_FILM","DOCUMENTARY"]);
export function requiresProductionQuality(record){
 const media=r=>["video","audio"].includes(r?.kind);
 return record?.productionQualityRequired===true||/\b(film|video|audio|ses|belgesel|sinema|dizi|documentary)\b/iu.test(record?.format??"")||media(record?.representation)||list(record?.representations).some(media)||Object.values(record?.localizations??{}).some(x=>media(x?.representation)||list(x?.representations).some(media));
}
export function matchesVerifiedMedia(record,verification){
 const representations=[record?.representation,...list(record?.representations),...Object.values(record?.localizations??{}).flatMap(x=>[x?.representation,...list(x?.representations)])].filter(r=>["video","audio"].includes(r?.kind));
 if(!representations.length)return false;
 return representations.every(r=>{
  const asset=list(verification?.mediaBindings).find(a=>a.assetId===(r.assetId??r.id)&&a.kind===r.kind);
  if(!asset||r.version!==verification.version||r.src!==asset.src||r.sha256!==asset.sha256)return false;
  if(r.kind==="video"&&!list(r.captions).length)return false;
  return list(r.captions).every(c=>!!c&&list(asset.captions).some(t=>c.src===t.src&&c.srclang===t.language&&c.sha256===t.sha256&&c.version===verification.version));
 });
}
export function productionQualityTemplate(candidateId,version){
 return {schemaVersion:1,candidateId,version,genre:"FICTION",purpose:"",presentationPlan:null,evidence:[],scenes:[],claims:[],sources:[],sourceCues:[],captionTracks:[],reviewedAssets:[],publicMaterials:{transcript:"",bibliography:"",credits:""},stages:Object.fromEntries(Object.entries(PRODUCTION_CHECKS).map(([stage,checks])=>[stage,{state:"PENDING",checks:Object.fromEntries(checks.map(check=>[check,{state:"PENDING",version,evidence:[]}]))}]))};
}
export function verifyProductionQuality(report,{manifest,mediaManifest}={}){
 const errors=[],blockers=[];
 const error=code=>errors.push(code),block=code=>blockers.push(code);
 if(!report)return Object.freeze({valid:false,readyForGeneration:false,readyForPublication:false,errors:Object.freeze(["MISSING_PRODUCTION_QUALITY"]),blockers:Object.freeze([])});
 if(report.schemaVersion!==1||!nonempty(report.candidateId)||!nonempty(report.version))error("QUALITY_SCHEMA_OR_IDENTITY");
 if(!identity(report,manifest)||!identity(report,mediaManifest))error("QUALITY_IDENTITY_OR_VERSION_MISMATCH");
 if(!["FICTION","DOCUMENTARY","REENACTMENT","EXPLAINER"].includes(report.genre))error("QUALITY_GENRE_REQUIRED");
 if(!nonempty(report.purpose))block("PURPOSE_REQUIRED");
 for(const name of ["evidence","scenes","claims","sources","sourceCues","captionTracks","reviewedAssets"])if(!Array.isArray(report[name]))error(`QUALITY_ARRAY_REQUIRED:${name}`);
 if(["evidence","scenes","claims","sources","sourceCues","captionTracks","reviewedAssets"].some(name=>list(report[name]).some(x=>!x||typeof x!=="object"||Array.isArray(x)))||list(mediaManifest?.assets).some(x=>!x||typeof x!=="object"||Array.isArray(x)))return Object.freeze({candidateId:report.candidateId,version:report.version,valid:false,readyForGeneration:false,readyForPublication:false,errors:Object.freeze([...errors,"QUALITY_RECORD_INVALID"]),blockers:Object.freeze(blockers)});
 const evidence=new Map(list(report.evidence).map(e=>[e?.id,e]));
 if(!unique(list(report.evidence).map(e=>e?.id)))error("DUPLICATE_EVIDENCE_ID");
 const evidenceOK=ids=>Array.isArray(ids)&&ids.length>0&&unique(ids)&&ids.every(id=>{
  const e=evidence.get(id);return nonempty(id)&&e?.version===report.version&&nonempty(e?.artifact)&&nonempty(e?.reviewer)&&nonempty(e?.finding)&&typeof e?.reviewedAt==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(e.reviewedAt)&&Number.isFinite(Date.parse(e.reviewedAt));
 });
 const plan=report.presentationPlan;
 if(!plan||!PRESENTATION_FORMATS.includes(plan.primaryFormat)||!Array.isArray(plan.supportingFormats)||plan.supportingFormats.some(x=>!PRESENTATION_FORMATS.includes(x)||x===plan.primaryFormat)||!unique(plan.supportingFormats)||!nonempty(plan.rationale)||!nonempty(plan.outlineArtifact)||!nonempty(plan.source?.id)||!nonempty(plan.source?.version)||!["ARTICLE","ORIGINAL_STORY","SOURCE_ADAPTATION"].includes(plan.source?.kind)||!["CONTEMPORARY_VISION","DOCUMENTED_CONTEXT","NEUTRAL_EXPLANATION"].includes(plan.visualContext)||!nonempty(plan.visualBrief)||!evidenceOK(plan.evidence))block("PRESENTATION_PLAN_REQUIRED");
 if(plan&&plan.version!==report.version)error("PRESENTATION_PLAN_VERSION");
 if(plan&&(!["NONE","PRIVATE_REFERENCE","FICTIONAL"].includes(plan.presenter?.mode)||plan.primaryFormat==="PRESENTER"&&plan.presenter?.mode==="NONE"||plan.presenter?.mode!=="NONE"&&(!nonempty(plan.presenter?.role)||!evidenceOK(plan.presenter?.evidence))))block("PRESENTER_DECISION_REQUIRED");
 const passed={};
 for(const [stage,checks]of Object.entries(PRODUCTION_CHECKS)){
  const entry=report.stages?.[stage];
  if(!entry||!STATES.has(entry.state)){error(`QUALITY_STAGE_INVALID:${stage}`);passed[stage]=false;continue}
  let complete=entry.state==="PASS";
  for(const check of checks){
   const decision=entry.checks?.[check];
   if(!decision||!STATES.has(decision.state)){error(`QUALITY_CHECK_INVALID:${stage}.${check}`);complete=false;continue}
   if(decision.version!==report.version){error(`QUALITY_CHECK_VERSION:${stage}.${check}`);complete=false}
   if(decision.state!=="PASS"||!evidenceOK(decision.evidence)){block(`QUALITY_CHECK_OPEN:${stage}.${check}`);complete=false}
  }
  if(entry.state!=="PASS")block(`QUALITY_STAGE_OPEN:${stage}`);
  passed[stage]=complete;
 }
 const scenes=list(report.scenes),claims=list(report.claims),sources=list(report.sources);
 for(const [name,items]of [["SCENE",scenes],["CLAIM",claims],["SOURCE",sources]])if(!unique(items.map(x=>x?.id))||items.some(x=>!nonempty(x?.id)))error(`QUALITY_${name}_IDS`);
 if(!scenes.length)block("SCENES_REQUIRED");
 const sceneIds=new Set(scenes.map(x=>x?.id)),sourceIds=new Set(sources.map(x=>x?.id)),claimById=new Map(claims.map(x=>[x?.id,x]));
 for(const source of sources)if(!nonempty(source.title)||!nonempty(source.reference)||!nonempty(source.locator))error("SOURCE_REFERENCE_OR_LOCATOR_REQUIRED");
 for(const claim of claims){
  if(!sceneIds.has(claim.sceneId)||!nonempty(claim.text)||!["FACT","INTERPRETATION","FICTION","ANALOGY"].includes(claim.kind)||!Array.isArray(claim.sourceIds))error("CLAIM_INVALID");
  if(list(claim.sourceIds).some(id=>!sourceIds.has(id)))error("DANGLING_CLAIM_SOURCE");
  if(["FACT","INTERPRETATION"].includes(claim.kind)&&!list(claim.sourceIds).length)block("CLAIM_SOURCE_REQUIRED");
  if(["INTERPRETATION","ANALOGY"].includes(claim.kind)&&!nonempty(claim.limit))block("CLAIM_LIMIT_REQUIRED");
 }
 if(report.genre==="DOCUMENTARY"&&!claims.some(x=>["FACT","INTERPRETATION"].includes(x.kind)))block("DOCUMENTARY_CLAIM_LEDGER_REQUIRED");
 const assets=list(mediaManifest?.assets),assetById=new Map(assets.map(a=>[a?.id,a]));
 const temporal=cue=>{
  const asset=assetById.get(cue.assetId);return !!asset&&Number.isFinite(asset.durationSeconds)&&Number.isFinite(cue.start)&&Number.isFinite(cue.end)&&cue.start>=0&&cue.end>cue.start&&cue.end<=asset.durationSeconds;
 };
 const located=scene=>assetById.get(scene.assetId)?.kind==="image"||temporal(scene);
 for(const cue of list(report.sourceCues)){
  const claim=claimById.get(cue.claimId);
  const scene=scenes.find(s=>s.id===claim?.sceneId);
  const still=assetById.get(cue.assetId)?.kind==="image";
  if(!claim||!sourceIds.has(cue.sourceId)||!list(claim?.sourceIds).includes(cue.sourceId)||!nonempty(cue.label)||!scene||scene.assetId!==cue.assetId||!located(scene)||(still?!["FOOTNOTE","CAPTION","LABEL"].includes(cue.placement):!temporal(cue)||cue.start<scene.start||cue.end>scene.end))error("SOURCE_CUE_INVALID");
 }
 const finalMedia=mediaManifest?.status==="FINAL_MEDIA"&&assets.length>0;
 if(!finalMedia)block("QUALITY_FINAL_MEDIA_REQUIRED");
 if(finalMedia&&scenes.some(s=>!located(s)))block("FINAL_SCENE_TIMING_REQUIRED");
 if(!unique(assets.map(a=>a?.id))||assets.some(a=>!nonempty(a?.id)))error("MEDIA_ASSET_IDS_INVALID");
 for(const asset of assets){
  if(!["video","audio","image"].includes(asset.kind))error("MEDIA_ASSET_KIND_REQUIRED");
  const reviewed=list(report.reviewedAssets).find(r=>r.assetId===asset.id);
  if(!nonempty(asset.src)||!digest(asset.sha256)||reviewed?.sha256!==asset.sha256||!evidenceOK(reviewed?.evidence))block(`FINAL_ASSET_REVIEW_REQUIRED:${asset.id}`);
  if(["video","audio"].includes(asset.kind)&&!(Number.isFinite(asset.durationSeconds)&&asset.durationSeconds>0))error("MEDIA_DURATION_REQUIRED");
  if(asset.kind==="video"&&!list(report.captionTracks).some(t=>t.assetId===asset.id&&nonempty(t.language)&&nonempty(t.artifact)&&evidenceOK(t.evidence)))block(`REVIEWED_CAPTION_TRACK_REQUIRED:${asset.id}`);
 }
 if(list(report.reviewedAssets).some(r=>!assetById.has(r.assetId))||!unique(list(report.reviewedAssets).map(r=>r.assetId)))error("REVIEWED_ASSET_IDS_INVALID");
 for(const track of list(report.captionTracks)){
  if(!assetById.has(track.assetId)||!nonempty(track.language)||!nonempty(track.artifact)||!nonempty(track.src))error("CAPTION_TRACK_INVALID");
  if(track.version!==report.version||!digest(track.sha256)||!evidenceOK(track.evidence))block("CAPTION_TRACK_REVIEW_REQUIRED");
 }
 if(finalMedia)for(const claim of claims.filter(c=>["FACT","INTERPRETATION"].includes(c.kind)))for(const sourceId of list(claim.sourceIds))if(!list(report.sourceCues).some(c=>c.claimId===claim.id&&c.sourceId===sourceId))block(`SOURCE_CUE_REQUIRED:${claim.id}:${sourceId}`);
 for(const field of ["transcript","bibliography","credits"]){
  const material=report.publicMaterials?.[field];
  if(!nonempty(material?.artifact)||material.version!==report.version||!digest(material.sha256)||!evidenceOK(material.evidence))block(`PUBLIC_MATERIAL_REQUIRED:${field}`);
 }
 // Final media and delivery documents are not prerequisites for the preproduction sample gate.
 const preBlockers=blockers.filter(x=>x==="PURPOSE_REQUIRED"||x==="SCENES_REQUIRED"||x==="DOCUMENTARY_CLAIM_LEDGER_REQUIRED"||x==="CLAIM_SOURCE_REQUIRED"||x==="CLAIM_LIMIT_REQUIRED"||x==="PRESENTATION_PLAN_REQUIRED"||x==="PRESENTER_DECISION_REQUIRED");
 const valid=errors.length===0;
 return Object.freeze({candidateId:report.candidateId,version:report.version,valid,readyForGeneration:valid&&preBlockers.length===0&&PREPRODUCTION.every(s=>passed[s]),readyForPublication:valid&&blockers.length===0&&Object.values(passed).every(Boolean),errors:Object.freeze([...new Set(errors)]),blockers:Object.freeze([...new Set(blockers)])});
}

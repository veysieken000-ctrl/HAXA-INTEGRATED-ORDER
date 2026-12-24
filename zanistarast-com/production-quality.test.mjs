import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {PRODUCTION_CHECKS, productionQualityTemplate, requiresProductionQuality, verifyProductionQuality} from "./production-quality.js";
import {verifyContentPackage} from "./content-package-verifier.js";
import {admitVerifiedCandidate, createContentAdapter} from "./content-adapter.js";
import {canRenderPublic, GOVERNANCE, publicGovernance} from "./contracts.js";
import {REQUIRED_CONTENT_REVIEWS} from "./review-gates.js";

// Synthetic evidence tests binding and state transitions, not editorial truth.
export function productionFixture(candidateId="p", version="v1") {
  const productionQuality=productionQualityTemplate(candidateId,version);
  productionQuality.genre="EXPLAINER";
  productionQuality.purpose="Synthetic test: explain a whole and its two halves.";
  for(const [stage,checks] of Object.entries(PRODUCTION_CHECKS)) {
    productionQuality.stages[stage].state="PASS";
    for(const check of checks) {
      const id=`evidence-${stage}-${check}`;
      productionQuality.evidence.push({id,version,artifact:`fixtures/${stage}-${check}.md`,reviewer:"synthetic-test-reviewer",finding:"Synthetic exact-version review receipt for this test only.",reviewedAt:"2026-12-24T12:00:00.000Z"});
      productionQuality.stages[stage].checks[check]={state:"PASS",version,evidence:[id]};
    }
  }
  productionQuality.presentationPlan={version,source:{kind:"ARTICLE",id:"synthetic-article",version:"article-v1"},primaryFormat:"ANIMATION",supportingFormats:["DIAGRAM"],rationale:"An animation and diagram make the two halves visible for a general audience.",outlineArtifact:"fixtures/brief-formatDecision.md",visualContext:"NEUTRAL_EXPLANATION",visualBrief:"A clear, accurate teaching diagram with ordinary narration.",presenter:{mode:"NONE"},evidence:[...productionQuality.stages.brief.checks.formatDecision.evidence]};
  productionQuality.scenes=[{id:"scene-1",assetId:"asset-1",title:"A whole and two halves",purpose:"Explain the stated relation",summary:"A synthetic teaching example.",start:0,end:10,claimIds:["claim-1"]}];
  productionQuality.sources=[{id:"source-1",title:"Synthetic test source",reference:"fixtures/source-1.md",locator:"section-1"}];
  productionQuality.claims=[{id:"claim-1",sceneId:"scene-1",kind:"FACT",text:"A whole consists of two equal halves.",sourceIds:["source-1"]}];
  productionQuality.sourceCues=[{claimId:"claim-1",sourceId:"source-1",assetId:"asset-1",start:1,end:4,label:"Synthetic test source, section 1"}];
  productionQuality.captionTracks=[{assetId:"asset-1",version,language:"en",artifact:"fixtures/asset-1.en.vtt",src:"/fixtures/video.en.vtt",sha256:"c".repeat(64),evidence:[...productionQuality.stages.captions.checks.languageReview.evidence]}];
  productionQuality.reviewedAssets=[{assetId:"asset-1",sha256:"a".repeat(64),evidence:[...productionQuality.stages.picture.checks.actualAssetReview.evidence]}];
  productionQuality.publicMaterials=Object.fromEntries(["transcript","bibliography","credits"].map((name,index)=>[name,{artifact:`fixtures/${name}.md`,version,sha256:["d","e","f"][index].repeat(64),evidence:[...productionQuality.stages.release.checks.versionSignoff.evidence]}]));
  return {productionQuality,mediaManifest:{candidateId,version,status:"FINAL_MEDIA",assets:[{id:"asset-1",kind:"video",src:"/fixtures/video.mp4",sha256:"a".repeat(64),durationSeconds:10}]}};
}

const clone=value=>structuredClone(value);
const inspect=fixture=>verifyProductionQuality(fixture.productionQuality,{manifest:{candidateId:fixture.productionQuality.candidateId,version:fixture.productionQuality.version},mediaManifest:fixture.mediaManifest});
const packageFixture=()=>{
  const fixture=productionFixture();
  const common={candidateId:"p",version:"v1",publicAdmission:"ADMITTED"};
  const decision={version:"v1",state:"PASS",evidence:["synthetic-review.md"]};
  return {...fixture,manifest:{...common},reviewState:{candidateId:"p",version:"v1",reviews:{...Object.fromEntries(REQUIRED_CONTENT_REVIEWS.map(name=>[name,clone(decision)])),rasterast:clone(decision)},unresolvedItems:[]},unresolved:{candidateId:"p",version:"v1",items:[]},evidenceIndex:{candidateId:"p",version:"v1"},publicContent:{...common},representations:{...common,representations:[{id:"video-1",version:"v1",kind:"video",assetId:"asset-1",final:true}]},publicCopy:{...common}};
};

const complete=inspect(productionFixture());
assert.equal(complete.valid,true,"the synthetic complete report is structurally valid");
assert.equal(complete.readyForGeneration,true);
assert.equal(complete.readyForPublication,true);
for(const change of [
  report=>{report.presentationPlan=null;},
  report=>{report.presentationPlan.primaryFormat="";},
  report=>{report.presentationPlan.rationale="";},
  report=>{report.presentationPlan.source.version="";},
  report=>{report.presentationPlan.version="v2";},
  report=>{report.presentationPlan.supportingFormats=["ANIMATION"];},
  report=>{report.presentationPlan.evidence=[];},
  report=>{report.presentationPlan.primaryFormat="PRESENTER";},
  report=>{report.presentationPlan.presenter={mode:"PRIVATE_REFERENCE",role:"SCIENCE_PRESENTER",evidence:[]};},
  report=>{report.stages.brief.checks.formatDecision.state="PENDING";}
]) {
  const fixture=productionFixture();change(fixture.productionQuality);
  assert.equal(inspect(fixture).readyForGeneration,false,"a real format/source/visual/presenter decision must precede generation");
  assert.equal(inspect(fixture).readyForPublication,false);
}
const privatePresenter=productionFixture();
privatePresenter.productionQuality.presentationPlan.primaryFormat="PRESENTER";
privatePresenter.productionQuality.presentationPlan.presenter={mode:"PRIVATE_REFERENCE",role:"SCIENCE_PRESENTER",evidence:[...privatePresenter.productionQuality.stages.brief.checks.formatDecision.evidence]};
assert.equal(inspect(privatePresenter).readyForGeneration,true,"authorized private presenter review can be linked without putting personal data in the public record");
const stillGraphic=productionFixture();
stillGraphic.productionQuality.presentationPlan.primaryFormat="GRAPHIC";
stillGraphic.mediaManifest.assets[0].kind="image";
delete stillGraphic.mediaManifest.assets[0].durationSeconds;
delete stillGraphic.productionQuality.scenes[0].start;
delete stillGraphic.productionQuality.scenes[0].end;
stillGraphic.productionQuality.sourceCues[0].placement="FOOTNOTE";
delete stillGraphic.productionQuality.sourceCues[0].start;
delete stillGraphic.productionQuality.sourceCues[0].end;
stillGraphic.productionQuality.captionTracks=[];
assert.equal(inspect(stillGraphic).readyForPublication,true,"a still graphic uses a source footnote, not fictional video timestamps");
delete stillGraphic.productionQuality.sourceCues[0].placement;
assert.equal(inspect(stillGraphic).readyForPublication,false,"a still source needs a recorded visible placement");

for(const state of ["PENDING","FAIL","HOLD"]) {
  const fixture=productionFixture();
  fixture.productionQuality.stages.script.checks.plainLanguage.state=state;
  assert.equal(inspect(fixture).readyForPublication,false,`stage PASS cannot hide ${state} subchecks`);
  assert.equal(inspect(fixture).readyForGeneration,false);
}
for(const change of [
  report=>{report.stages.brief.checks.audience.evidence=[];},
  report=>{report.stages.brief.checks.audience.evidence=["missing-evidence"];},
  report=>{report.evidence[0].version="v2";},
  report=>{delete report.evidence[0].reviewedAt;},
  report=>{report.evidence[0].reviewedAt="2026";},
  report=>{report.stages.brief.checks.audience.version="v2";},
  report=>{report.stages.brief.checks={};},
  report=>{report.stages.brief.checks=[];},
  report=>{report.stages={};},
  report=>{report.evidence=[];}
]) {
  const fixture=productionFixture();change(fixture.productionQuality);
  assert.equal(inspect(fixture).readyForPublication,false,"missing or changed evidence must block publication");
}
for(const change of [
  report=>{report.claims[0].sourceIds=["unknown-source"];},
  report=>{report.sourceCues[0].claimId="unknown-claim";},
  report=>{report.sourceCues[0].sourceId="unknown-source";},
  report=>{report.sourceCues[0].assetId="unknown-asset";},
  report=>{report.sourceCues=[];},
  report=>{report.sourceCues[0].end=11;},
  report=>{report.sourceCues[0].start=report.sourceCues[0].end;},
  report=>{report.scenes[0].start=2;},
  report=>{report.sources[0].locator="";},
  report=>{report.captionTracks=[];},
  report=>{report.reviewedAssets[0].sha256="b".repeat(64);}
]) {
  const fixture=productionFixture();change(fixture.productionQuality);
  assert.equal(inspect(fixture).readyForPublication,false,"unbound media or source/caption evidence must block publication");
}
const alteredAsset=productionFixture();
alteredAsset.mediaManifest.assets[0].sha256="b".repeat(64);
assert.equal(inspect(alteredAsset).readyForPublication,false,"editing media invalidates the reviewed digest");
const unversionedPublicMaterial=productionFixture();
delete unversionedPublicMaterial.productionQuality.publicMaterials.transcript.version;
assert.equal(inspect(unversionedPublicMaterial).readyForPublication,false,"delivery documents require exact-version review");
const unreviewedCaption=productionFixture();
unreviewedCaption.productionQuality.captionTracks.push({assetId:"asset-1",version:"v1",language:"ku",artifact:"fixtures/asset-1.ku.vtt",src:"/fixtures/video.ku.vtt",sha256:"b".repeat(64),evidence:[]});
assert.equal(inspect(unreviewedCaption).readyForPublication,false,"a reviewed English track cannot admit an unreviewed second track");
for(const name of ["evidence","scenes","claims","sources","sourceCues","captionTracks","reviewedAssets"]) {
  const fixture=productionFixture();fixture.productionQuality[name]=[null];
  assert.doesNotThrow(()=>inspect(fixture),`malformed ${name} must fail closed`);
  assert.equal(inspect(fixture).valid,false);
  assert.equal(inspect(fixture).readyForPublication,false);
}
const malformedSources=productionFixture();
malformedSources.productionQuality.claims[0].sourceIds={};
assert.doesNotThrow(()=>inspect(malformedSources),"malformed claim source IDs must fail closed");
assert.equal(inspect(malformedSources).readyForPublication,false);

const preproduction=productionFixture();
preproduction.mediaManifest.status="NO_FINAL_MEDIA";
preproduction.mediaManifest.assets=[];
for(const stage of ["picture","sound","captions","audience","release"]) {
  preproduction.productionQuality.stages[stage].state="PENDING";
  for(const check of Object.values(preproduction.productionQuality.stages[stage].checks)) {
    check.state="PENDING";check.evidence=[];
  }
}
preproduction.productionQuality.sourceCues=[];
preproduction.productionQuality.captionTracks=[];
preproduction.productionQuality.reviewedAssets=[];
preproduction.productionQuality.publicMaterials={transcript:"",bibliography:"",credits:""};
const preproductionResult=inspect(preproduction);
assert.equal(preproductionResult.valid,true);
assert.equal(preproductionResult.readyForGeneration,true,"reviewed preproduction can proceed to a sample without final media");
assert.equal(preproductionResult.readyForPublication,false,"preproduction permission is never publication permission");
const generationPackage=packageFixture();
generationPackage.productionQuality=clone(preproduction.productionQuality);
generationPackage.mediaManifest=clone(preproduction.mediaManifest);
generationPackage.manifest.publicAdmission="BLOCKED";
generationPackage.reviewState.reviews.quality.state="PENDING";
generationPackage.reviewState.reviews.accessibility.state="PENDING";
for(const part of [generationPackage.publicContent,generationPackage.representations,generationPackage.publicCopy])part.publicAdmission="BLOCKED";
generationPackage.representations.representations[0].final=false;
const generationCheck=verifyContentPackage(generationPackage);
assert.equal(generationCheck.valid,true);
assert.equal(generationCheck.readyForGeneration,true);
assert.equal(generationCheck.admission,"BLOCKED");
for(const name of ["provenance","rights","similarityRights","cultureVisual","rasterast"]) {
  const candidate=clone(generationPackage);candidate.reviewState.reviews[name].state="PENDING";
  assert.equal(verifyContentPackage(candidate).readyForGeneration,false,"production preflight cannot bypass upstream source, rights or Rasterast review");
}

const finalPackage=packageFixture();
const admitted=verifyContentPackage(finalPackage);
assert.equal(admitted.valid,true);
assert.equal(admitted.admission,"ADMITTED");
assert.equal(admitted.productionReady,true);
for(const change of [
  candidate=>{candidate.productionQuality.stages.release.checks.versionSignoff.state="HOLD";},
  candidate=>{delete candidate.productionQuality;},
  candidate=>{candidate.productionQuality.version="v2";},
  candidate=>{candidate.mediaManifest.assets[0].sha256="b".repeat(64);},
  candidate=>{candidate.representations.representations[0].version="v2";},
  candidate=>{candidate.representations.representations=[];}
]) {
  const candidate=packageFixture();change(candidate);
  assert.equal(verifyContentPackage(candidate).admission,"BLOCKED","publication requires a complete exact-version production report");
}
const malformedRepresentations=packageFixture();
malformedRepresentations.representations.representations={};
assert.doesNotThrow(()=>verifyContentPackage(malformedRepresentations),"malformed representations must fail closed");
assert.equal(verifyContentPackage(malformedRepresentations).admission,"BLOCKED");

const reading={workId:"reading-1",title:"Reading",summary:"An admitted reading fixture",format:"Reading",reading:"A reading fixture.",version:"v1",publicationState:"PUBLISHED",eligible:true,demo:false,governance:{rights:true,rasterast:true,mudabbirRequired:false}};
assert.equal(requiresProductionQuality(reading),false);
assert.equal(publicGovernance(reading),GOVERNANCE.ADMITTED);
assert.equal(createContentAdapter([reading]).get(reading.workId)?.reading,reading.reading);
const video={...reading,workId:"video-1",candidateId:"p",format:"Video",representation:{id:"video-1",assetId:"asset-1",version:"v1",kind:"video",src:"/fixtures/video.mp4",sha256:"a".repeat(64),captions:[{src:"/fixtures/video.en.vtt",srclang:"en",sha256:"c".repeat(64),version:"v1"}]}};
assert.equal(publicGovernance(video),GOVERNANCE.BLOCKED,"raw governance booleans cannot admit actual media");
assert.equal(createContentAdapter([video]).list().length,0);
assert.equal(createContentAdapter([video]).get(video.workId),null);
assert.equal(admitVerifiedCandidate(video,admitted)?.governance.packageVerification,admitted);
assert.equal(admitVerifiedCandidate({...video,representation:{...video.representation,src:"/fixtures/unreviewed.mp4"}},admitted),null,"an exact-version receipt cannot admit another media URL");
assert.equal(admitVerifiedCandidate({...video,representation:{...video.representation,sha256:"b".repeat(64)}},admitted),null,"an exact-version receipt cannot admit another media digest");
assert.equal(admitVerifiedCandidate({...video,representation:{...video.representation,captions:[...video.representation.captions,{src:"/fixtures/unreviewed.ku.vtt",srclang:"ku",sha256:"b".repeat(64),version:"v1"}]}},admitted),null,"every served caption track must have its own review binding");
assert.doesNotThrow(()=>admitVerifiedCandidate({...video,representation:{...video.representation,captions:[null]}},admitted),"malformed served captions must fail closed");
assert.equal(admitVerifiedCandidate({...video,representation:{...video.representation,captions:[null]}},admitted),null);
for(const verification of [
  {...admitted,candidateId:"other-candidate"},
  {...admitted,version:"v2"},
  {...admitted,candidateId:undefined},
  {...admitted,version:undefined},
  {...admitted,productionReady:false},
  {...admitted,valid:false},
  {...admitted,admission:"BLOCKED"}
])assert.equal(admitVerifiedCandidate(video,verification),null,"unrelated or incomplete verification cannot admit this candidate");
assert.equal(admitVerifiedCandidate({...video,demo:true},admitted),null);
for(const state of ["PENDING","BLOCKED","WITHDRAWN"])assert.equal(canRenderPublic({...video,publicationState:state,governance:{...video.governance,packageVerification:admitted}}),false);

const localizedVideo={...reading,localizations:{en:{representation:{id:"localized-video",version:"v1",kind:"video",src:"/fixtures/en.mp4"}}}};
assert.equal(requiresProductionQuality(localizedVideo),true);
assert.equal(publicGovernance(localizedVideo),GOVERNANCE.BLOCKED,"localized media cannot bypass the gate through a reading record");
assert.equal(createContentAdapter([localizedVideo]).get(localizedVideo.workId),null);
const demo={...video,demo:true,eligible:false,publicationState:"DEMO",governance:{rights:false,rasterast:false}};
assert.equal(publicGovernance(demo),GOVERNANCE.DEMO);
assert.equal(canRenderPublic(demo),true);

const readJson=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),"utf8"));
const pilotManifest=readJson("./pilots/emanet-irade/candidate-1.json");
const pilotProduction=readJson("./pilots/emanet-irade/production-quality.json");
const pilotMedia=readJson("./pilots/emanet-irade/media-asset-manifest.json");
const pilotQuality=verifyProductionQuality(pilotProduction,{manifest:pilotManifest,mediaManifest:pilotMedia});
assert.equal(pilotQuality.valid,true,"the pending pilot remains a consistent candidate report");
assert.equal(pilotQuality.readyForGeneration,false);
assert.equal(pilotQuality.readyForPublication,false);
assert.ok(Object.values(pilotProduction.stages).every(stage=>stage.state!=="PASS"),"the standard must not invent pilot approvals");
const pilotPackage=verifyContentPackage({manifest:pilotManifest,reviewState:readJson("./pilots/emanet-irade/review-state.json"),unresolved:readJson("./pilots/emanet-irade/unresolved-items.json"),evidenceIndex:readJson("./pilots/emanet-irade/evidence-index.json"),publicContent:readJson("./pilots/emanet-irade/public-content.json"),mediaManifest:pilotMedia,representations:readJson("./pilots/emanet-irade/representation-contract.json"),publicCopy:readJson("./pilots/emanet-irade/public-copy.json"),productionQuality:pilotProduction});
assert.equal(pilotPackage.valid,true);
assert.equal(pilotPackage.admission,"BLOCKED");
assert.equal(pilotPackage.productionReady,false);

// Exercise real local file checks with synthetic bytes, never a published film.
const directory=fs.mkdtempSync(path.join(os.tmpdir(),"zan-production-test-"));
try {
  const input=packageFixture();
  const write=(name,contents)=>{const target=path.join(directory,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,contents);return createHash("sha256").update(contents).digest("hex")};
  for(const evidence of input.productionQuality.evidence)write(evidence.artifact,"Synthetic review file for an integrity test only.\n");
  for(const track of input.productionQuality.captionTracks)track.sha256=write(track.artifact,"WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nSynthetic test caption.\n");
  for(const material of Object.values(input.productionQuality.publicMaterials))material.sha256=write(material.artifact,"Synthetic delivery document for an integrity test only.\n");
  input.mediaManifest.assets[0].file="fixtures/synthetic-media.bin";
  input.mediaManifest.assets[0].sha256=write(input.mediaManifest.assets[0].file,"Synthetic media bytes for a file-integrity test only.\n");
  input.productionQuality.reviewedAssets[0].sha256=input.mediaManifest.assets[0].sha256;
  const filenames={manifest:"manifest.json",reviewState:"review-state.json",unresolved:"unresolved-items.json",evidenceIndex:"evidence-index.json",publicContent:"public-content.json",mediaManifest:"media-asset-manifest.json",representations:"representation-contract.json",publicCopy:"public-copy.json",productionQuality:"production-quality.json"};
  const save=()=>{for(const [key,name] of Object.entries(filenames))write(name,JSON.stringify(input[key]))};
  const run=()=>spawnSync(process.execPath,[new URL("./verify-production-package.mjs",import.meta.url).pathname,directory,"--require-publication"],{encoding:"utf8"});
  save();const success=run();assert.equal(success.status,0,success.stderr);assert.equal(JSON.parse(success.stdout).admission,"ADMITTED");
  write(input.mediaManifest.assets[0].file,"Changed synthetic bytes.\n");
  const altered=run();assert.equal(altered.status,1);assert.ok(JSON.parse(altered.stdout).errors.includes("ASSET_DIGEST_MISMATCH:asset-1"));
  input.mediaManifest.assets[0].sha256=write(input.mediaManifest.assets[0].file,"Synthetic media bytes for a file-integrity test only.\n");
  save();fs.unlinkSync(path.join(directory,input.productionQuality.evidence[0].artifact));
  const absent=run();assert.equal(absent.status,1);assert.equal(JSON.parse(absent.stdout).admission,"BLOCKED");
  input.productionQuality.evidence[0].artifact="../outside-package.md";save();
  const outside=run();assert.equal(outside.status,1);assert.equal(JSON.parse(outside.stdout).admission,"BLOCKED");
} finally {fs.rmSync(directory,{recursive:true,force:true})}

console.log("production-quality tests passed");

import{verifyPilotPackage}from"./pilot-verifier.js";
import{verifyProductionQuality}from"./production-quality.js";
import{validateEvidenceDecision,rasterastDecision}from"./review-gates.js";

const same=(a,b)=>a?.candidateId===b?.candidateId&&a?.version===b?.version;
export function verifyContentPackage({manifest,reviewState,unresolved,evidenceIndex,publicContent,mediaManifest,representations,publicCopy,productionQuality}={}){
 const errors=[];
 const parts=[reviewState,unresolved,evidenceIndex,publicContent,mediaManifest,representations,publicCopy];
 if(!manifest||parts.some(x=>!x))return Object.freeze({valid:false,admission:"BLOCKED",errors:Object.freeze(["MISSING_PACKAGE_PART"])});
 if(!Array.isArray(mediaManifest.assets)||!Array.isArray(representations.representations)||!Array.isArray(unresolved.items)||representations.representations.some(r=>!r||typeof r!=="object"))return Object.freeze({valid:false,admission:"BLOCKED",errors:Object.freeze(["INVALID_PACKAGE_LIST"])});
 for(const part of parts)if(!same(manifest,part)){errors.push("IDENTITY_OR_VERSION_MISMATCH");break}
 const pilot=verifyPilotPackage(manifest,reviewState,unresolved);
 if(!pilot.valid)errors.push(...pilot.errors);
 const quality=verifyProductionQuality(productionQuality,{manifest,mediaManifest});
 if(!quality.valid)errors.push(...quality.errors);
 const expectedSurfaceAdmission=pilot.admission==="ADMITTED"&&quality.readyForPublication?"ADMITTED":"BLOCKED";
 if(publicContent.publicAdmission!==expectedSurfaceAdmission||representations.publicAdmission!==expectedSurfaceAdmission||publicCopy.publicAdmission!==expectedSurfaceAdmission)errors.push(expectedSurfaceAdmission==="ADMITTED"?"PUBLIC_SURFACES_NOT_ADMITTED":"PREMATURE_PUBLIC_ADMISSION");
 if(mediaManifest.status!=="NO_FINAL_MEDIA"&&(!Array.isArray(mediaManifest.assets)||mediaManifest.assets.length===0))errors.push("MEDIA_STATUS_WITHOUT_ASSETS");
 if((representations.representations??[]).some(r=>r.final===true)&&mediaManifest.status!=="FINAL_MEDIA")errors.push("FINAL_REPRESENTATION_WITHOUT_FINAL_MEDIA");
 if(pilot.admission==="ADMITTED"){
  if(representations.representations.length===0)errors.push("FINAL_REPRESENTATION_REQUIRED");
  if(mediaManifest.status!=="FINAL_MEDIA"||!Array.isArray(mediaManifest.assets)||mediaManifest.assets.length===0)errors.push("FINAL_MEDIA_REQUIRED");
  if((representations.representations??[]).some(r=>r.final!==true))errors.push("NON_FINAL_REPRESENTATION");
  const assets=mediaManifest.assets??[];
  for(const rep of representations.representations??[]){
   if(rep.version!=null&&rep.version!==manifest.version)errors.push("REPRESENTATION_VERSION_MISMATCH");
   if(["video","audio","image"].includes(rep.kind)&&!assets.some(a=>a?.id===rep.assetId&&a.kind===rep.kind))errors.push("REPRESENTATION_ASSET_MISMATCH");
  }
 }
 const admission=errors.length===0&&pilot.admission==="ADMITTED"&&quality.readyForPublication?"ADMITTED":"BLOCKED";
 const mediaBindings=admission==="ADMITTED"?Object.freeze(mediaManifest.assets.map(a=>Object.freeze({assetId:a.id,kind:a.kind,src:a.src,sha256:a.sha256,captions:Object.freeze(productionQuality.captionTracks.filter(t=>t.assetId===a.id).map(t=>Object.freeze({src:t.src,language:t.language,sha256:t.sha256})))}))):Object.freeze([]);
 const preproductionReviews=["provenance","rights","similarityRights","cultureVisual"].every(k=>validateEvidenceDecision(reviewState.reviews?.[k],manifest.version))&&rasterastDecision(reviewState)==="PASS";
 return Object.freeze({candidateId:manifest.candidateId,version:manifest.version,valid:errors.length===0,admission,productionReady:quality.readyForPublication,readyForGeneration:errors.length===0&&quality.readyForGeneration&&preproductionReviews,mediaBindings,quality,errors:Object.freeze([...new Set(errors)])});
}

import fs from"node:fs";
import path from"node:path";
import{createHash}from"node:crypto";
import{verifyContentPackage}from"./content-package-verifier.js";
const [directory,...flags]=process.argv.slice(2);
if(!directory||flags.some(x=>!["--require-generation","--require-publication"].includes(x))){
 console.error("Usage: node zanistarast-com/verify-production-package.mjs <package-directory> [--require-generation|--require-publication]");process.exit(2);
}
try{
 const files={manifest:fs.existsSync(path.join(directory,"manifest.json"))?"manifest.json":"candidate-1.json",reviewState:"review-state.json",unresolved:"unresolved-items.json",evidenceIndex:"evidence-index.json",publicContent:"public-content.json",mediaManifest:"media-asset-manifest.json",representations:"representation-contract.json",publicCopy:"public-copy.json",productionQuality:"production-quality.json"};
 const input=Object.fromEntries(Object.entries(files).map(([key,file])=>[key,JSON.parse(fs.readFileSync(path.join(directory,file),"utf8"))]));
 const checked=verifyContentPackage(input),artifactErrors=[],root=fs.realpathSync(directory);
 const readArtifact=file=>{
  if(typeof file!=="string"||!file.trim()||path.isAbsolute(file))throw new Error("LOCAL_ARTIFACT_REQUIRED");
  const resolved=fs.realpathSync(path.resolve(root,file));
  if(!resolved.startsWith(root+path.sep))throw new Error("ARTIFACT_OUTSIDE_PACKAGE");
  if(!fs.statSync(resolved).isFile())throw new Error("ARTIFACT_NOT_FILE");
  const bytes=fs.readFileSync(resolved);if(!bytes.length)throw new Error("ARTIFACT_EMPTY");return bytes;
 };
 for(const file of new Set([...(input.productionQuality.evidence??[]).map(e=>e.artifact),...(input.productionQuality.captionTracks??[]).map(t=>t.artifact),...Object.values(input.productionQuality.publicMaterials??{}).map(x=>x?.artifact).filter(Boolean),...[input.productionQuality.presentationPlan?.outlineArtifact].filter(Boolean)]))try{readArtifact(file)}catch{artifactErrors.push(`ARTIFACT_UNAVAILABLE:${file}`)}
 for(const item of [...(input.productionQuality.captionTracks??[]),...Object.values(input.productionQuality.publicMaterials??{}).filter(x=>x?.artifact)])try{
  if(createHash("sha256").update(readArtifact(item.artifact)).digest("hex")!==item.sha256)artifactErrors.push(`ARTIFACT_DIGEST_MISMATCH:${item.artifact}`);
 }catch{artifactErrors.push(`ARTIFACT_UNAVAILABLE:${item.artifact}`)}
 if(input.mediaManifest.status==="FINAL_MEDIA")for(const asset of input.mediaManifest.assets??[])try{
  if(createHash("sha256").update(readArtifact(asset.file)).digest("hex")!==asset.sha256)artifactErrors.push(`ASSET_DIGEST_MISMATCH:${asset.id}`);
 }catch{artifactErrors.push(`FINAL_ASSET_UNAVAILABLE:${asset.id}`)}
 const result={...checked,valid:checked.valid&&artifactErrors.length===0,admission:artifactErrors.length?"BLOCKED":checked.admission,readyForGeneration:checked.readyForGeneration&&artifactErrors.length===0,productionReady:checked.productionReady&&artifactErrors.length===0,errors:[...checked.errors,...artifactErrors]};
 console.log(JSON.stringify(result,null,2));
 process.exitCode=!result.valid||flags.includes("--require-generation")&&!result.readyForGeneration||flags.includes("--require-publication")&&result.admission!=="ADMITTED"?1:0;
}catch(error){console.error(`Package read failed: ${error.message}`);process.exitCode=2}

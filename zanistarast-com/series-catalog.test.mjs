import assert from"node:assert/strict";
import fs from"node:fs";
import os from"node:os";
import path from"node:path";
import{spawnSync}from"node:child_process";
import{projectArticleCatalog}from"./series-catalog.js";
const raw=JSON.parse(fs.readFileSync(new URL("./series/source-catalog.json",import.meta.url),"utf8"));
assert.equal(raw.records.length,75);assert.equal(new Set(raw.records.map(x=>x.id)).size,75);
const article={key:"real-paper",code:"provided-code",title:"Real paper",public_version:"v1",route:"makaleler/real-paper.html",full_text:[{language:"tr",path:"publications/real-paper/v1/tr.html"}],doi:"10.test/example",target_journal:"PRIVATE",submission_status:"PRIVATE"};
const projected=projectArticleCatalog({articles:[article],private_registry:"PRIVATE"});assert.equal(projected.records[0].id,"real-paper");assert.equal(JSON.stringify(projected).includes("PRIVATE"),false);
assert.throws(()=>projectArticleCatalog({articles:[{title:"No identity"}]}),/REAL_ARTICLE_ID/);
assert.equal(projectArticleCatalog({articles:[{...article,route:"../private.txt"}]}).records[0].publicUrl,null);
const root=fs.mkdtempSync(path.join(os.tmpdir(),"media-series-sync-"));
try{
 const input=path.join(root,"publication-catalog.json"),dir=path.join(root,"planning"),cli=new URL("./sync-media-series.mjs",import.meta.url).pathname;
 const current={articles:raw.records.map(r=>({key:r.id,code:r.code,title:r.title,public_version:r.version,route:"makaleler/"+r.id+".html",full_text:[]}))};
 fs.writeFileSync(input,JSON.stringify(current));let run=spawnSync(process.execPath,[cli,input,dir,"test-source-ref"],{encoding:"utf8"});assert.equal(run.status,0,run.stderr);
 const file=path.join(dir,"queue.json"),q=JSON.parse(fs.readFileSync(file,"utf8"));q.entries[0].stages.sourceReview={state:"PASS",sourceVersion:q.entries[0].sourceVersion,planRevision:q.entries[0].planRevision,evidence:["actual-source-review.md"]};fs.writeFileSync(file,JSON.stringify(q));
 current.articles.push({key:"new-real-source",title:"New article",public_version:"v1",route:"makaleler/new-real-source.html",full_text:[]});fs.writeFileSync(input,JSON.stringify(current));run=spawnSync(process.execPath,[cli,input,dir],{encoding:"utf8"});assert.equal(run.status,0,run.stderr);
 const next=JSON.parse(fs.readFileSync(file,"utf8"));assert.equal(next.activeCount,76);assert.equal(next.entries[0].stages.sourceReview.state,"PASS");assert.equal(next.entries[75].stages.sourceReview.state,"PENDING");assert.equal(JSON.parse(run.stdout).completed,0);
}finally{fs.rmSync(root,{recursive:true,force:true})}
console.log("series-catalog tests: OK");

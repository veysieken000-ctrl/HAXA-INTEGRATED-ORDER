import assert from "node:assert/strict";
import fs from "node:fs";
import {runtimeConfig} from "./runtime-config.js";
import {isPubliclyRenderable} from "./domain.js";
import {works} from "./data.js";
import {H01_REVIEW_ROUTE,H01_REVIEW_METADATA,h01ReviewAllowed,h01ReviewContract,renderH01ReviewCard,renderH01Review,bindH01Review} from "./h01-review.js";

const catalogBefore=JSON.stringify(works);
const readinessBefore=fs.readFileSync(new URL("./readiness-state.json",import.meta.url),"utf8");
const staging=runtimeConfig({ZANISTARAST_ENV:"staging",ZANISTARAST_ENABLE_H01_REVIEW:true});
for(const source of [{},{ZANISTARAST_ENABLE_H01_REVIEW:true},{ZANISTARAST_ENV:"local",ZANISTARAST_ENABLE_H01_REVIEW:true},{ZANISTARAST_ENV:"unknown",ZANISTARAST_ENABLE_H01_REVIEW:true},{ZANISTARAST_ENV:"staging"},{ZANISTARAST_ENV:"staging",ZANISTARAST_ENABLE_H01_REVIEW:"true"}]){
 const config=runtimeConfig(source);
 assert.equal(h01ReviewAllowed(config),false);
 assert.equal(h01ReviewContract(config),null);
 assert.equal(renderH01Review(config),"");assert.equal(renderH01ReviewCard(config),"");
}
const production=runtimeConfig({ZANISTARAST_ENV:"production",ZANISTARAST_API_BASE:"https://api.example.test",ZANISTARAST_ENABLE_H01_REVIEW:true});
assert.equal(h01ReviewAllowed(production),false);
assert.equal(h01ReviewAllowed({env:"production",enableH01Review:true}),false);
assert.equal(renderH01Review(production),"");
assert.equal(H01_REVIEW_ROUTE,"/review/H01-motion-visual-v01");
const contract=h01ReviewContract(staging);
assert.equal(contract.state,"AUTHOR_REVIEW");
assert.equal(contract.representation.sha256,"65c467fb6d89d01904d01241709e566fce32e502cb2ed0ea22f20258ba63e2cd");
assert.equal(contract.representation.sizeBytes,4599664);assert.equal(contract.representation.durationSeconds,84);
assert.equal(contract.representation.version,"r03");assert.equal(contract.representation.sourceVersion,"v15-r01");
assert.deepEqual(contract.representation.captions.map(c=>c.srclang),["en","tr"]);
assert.equal(contract.representation.captions[0].default,true);
assert.equal(isPubliclyRenderable({...H01_REVIEW_METADATA,workId:H01_REVIEW_METADATA.id}),false);
assert.ok(!works.some(w=>w.workId===H01_REVIEW_METADATA.id));
for(const locale of ["ku","tr","en","de"]){
 const html=renderH01Review(staging,{locale});
 assert.match(html,/<video playsinline/);assert.match(html,/data-review-state="AUTHOR_REVIEW"/);
 assert.match(html,/captions\.en\.vtt/);assert.match(html,/captions\.tr\.vtt/);
 assert.doesNotMatch(html,/DEMO MEDYA|PUBLISHED|iframe/);
 assert.match(renderH01ReviewCard(staging,{locale}),/href="#\/review\/H01-motion-visual-v01"/);
}
for(const base of ["javascript:alert(1)","data:text/html,test","//media.example.test/x","http://media.example.test/x","./media/#fragment"]){assert.equal(h01ReviewContract({...staging,h01ReviewAssetBase:base}),null)}
assert.equal(h01ReviewContract({...staging,h01ReviewAssetBase:"https://media.example.test/h01"}).representation.src,"https://media.example.test/h01/H01-Hebun-Hareketli-Deneme-v01.mp4");

class Element extends EventTarget{
 constructor(){super();this.listeners=new Map();this.children=[];this.nodes={};this.attributes=new Map();this.hidden=false;this.textContent=""}
 addEventListener(type,fn,options){super.addEventListener(type,fn,options);if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn)}
 removeEventListener(type,fn,options){super.removeEventListener(type,fn,options);this.listeners.get(type)?.delete(fn)}
 listenerCount(){return [...this.listeners.values()].reduce((n,set)=>n+set.size,0)}
 querySelector(selector){return this.nodes[selector]??null}
 querySelectorAll(selector){return this.nodes[selector]??[]}
 setAttribute(key,value){this.attributes.set(key,String(value))}
 removeAttribute(key){this.attributes.delete(key)}
 appendChild(child){this.children.push(child);return child}
 replaceChildren(...children){this.children=children.flatMap(c=>c.fragment?c.children:[c])}
}
function fixture(){
 const doc=new Element();doc.createElement=()=>new Element();doc.createDocumentFragment=()=>Object.assign(new Element(),{fragment:true});
 const root=new Element(),host=new Element(),video=new Element(),shell=new Element(),select=new Element(),full=new Element(),fallback=new Element(),fallbackText=new Element(),transcript=new Element(),transcriptLanguage=new Element(),error=new Element(),source=new Element();
 host.ownerDocument=doc;root.nodes["[data-h01-review]"]=host;
 host.nodes={"video.media-player":video,"[data-h01-player]":shell,"[data-h01-language]":select,"[data-h01-fullscreen]":full,"[data-h01-fallback]":fallback,"[data-h01-caption-text]":fallbackText,"[data-h01-transcript]":transcript,"[data-h01-transcript-language]":transcriptLanguage,"[data-h01-error]":error};
 const en=Object.assign(new Element(),{srclang:"en",readyState:2,track:{language:"en",mode:"disabled",cues:[{}]}}),tr=Object.assign(new Element(),{srclang:"tr",readyState:2,track:{language:"tr",mode:"disabled",cues:[{}]}}),embedded={language:"eng",mode:"showing",cues:[{}]};
 const tracks=[en.track,tr.track,embedded],trackEvents=new Element();
 tracks.addEventListener=trackEvents.addEventListener.bind(trackEvents);tracks.removeEventListener=trackEvents.removeEventListener.bind(trackEvents);
 video.textTracks=tracks;video.nodes={track:[en,tr],source:[source]};video.currentTime=1;video.paused=true;video.pauseCount=0;video.loadCount=0;
 video.pause=()=>{video.pauseCount++;video.paused=true};video.load=()=>video.loadCount++;source.setAttribute("src","original.mp4");
 const pending=new Map();let next=0;
 const scope={document:doc,requestAnimationFrame:fn=>{pending.set(++next,fn);return next},cancelAnimationFrame:id=>pending.delete(id)};
 return{doc,root,host,video,shell,select,full,fallback,fallbackText,transcript,transcriptLanguage,error,source,en,tr,embedded,trackEvents,scope,pending,targets:[doc,video,select,full,en,tr,trackEvents]};
}
const cueData={segments:Array.from({length:10},(_,i)=>({id:`K${i}`,start:i*4,end:i*4+3,en:`English ${i}`,tr:`Türkçe ${i}`}))};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const view=fixture();let requestedUrl,requestedSignal;
const cleanup=bindH01Review(view.root,{config:staging,locale:"tr",scope:view.scope,fetcher:async(url,{signal})=>{requestedUrl=url;requestedSignal=signal;return{ok:true,json:async()=>cueData}}});
await flush();
assert.equal(requestedUrl,"./review-assets/H01/captions.json");
assert.equal(view.select.value,"en");assert.equal(view.en.track.mode,"hidden");assert.equal(view.tr.track.mode,"disabled");assert.equal(view.embedded.mode,"disabled");
assert.equal(view.fallbackText.textContent,"English 0");assert.equal(view.transcript.children.length,10);
view.select.value="tr";view.select.dispatchEvent(new Event("change"));
assert.equal(view.en.track.mode,"disabled");assert.equal(view.tr.track.mode,"hidden");assert.equal(view.fallbackText.textContent,"Türkçe 0");assert.equal(view.transcript.lang,"tr");
view.select.value="off";view.select.dispatchEvent(new Event("change"));
assert.ok(view.video.textTracks.every(t=>t.mode==="disabled"));assert.equal(view.fallback.hidden,true);
view.doc.fullscreenElement=view.shell;view.doc.dispatchEvent(new Event("fullscreenchange"));
view.select.value="en";view.select.dispatchEvent(new Event("change"));
assert.equal(view.en.track.mode,"showing");assert.equal(view.fallback.hidden,true);
view.en.track.mode="disabled";view.tr.track.mode="showing";view.trackEvents.dispatchEvent(new Event("change"));
assert.equal(view.select.value,"tr");
view.doc.fullscreenElement=view.video;view.doc.dispatchEvent(new Event("fullscreenchange"));
assert.equal(view.tr.track.mode,"showing");assert.equal(view.fallback.hidden,true);
view.doc.fullscreenElement=null;view.doc.webkitFullscreenElement=view.video;view.doc.dispatchEvent(new Event("webkitfullscreenchange"));
assert.equal(view.tr.track.mode,"showing");view.doc.webkitFullscreenElement=null;
view.doc.fullscreenElement=null;view.doc.dispatchEvent(new Event("fullscreenchange"));
assert.equal(view.tr.track.mode,"hidden");assert.equal(view.fallbackText.textContent,"Türkçe 0");
view.video.paused=false;view.video.dispatchEvent(new Event("play"));assert.equal(view.pending.size,1);
cleanup();assert.equal(view.video.pauseCount,1);assert.equal(view.video.loadCount,1);assert.equal(requestedSignal.aborted,true);assert.equal(view.source.attributes.has("src"),false);assert.equal(view.pending.size,0);
assert.ok(view.targets.every(t=>t.listenerCount()===0));cleanup();assert.equal(view.video.pauseCount,1);

const failed=fixture();const cleanFailed=bindH01Review(failed.root,{config:staging,scope:failed.scope,fetcher:async()=>{throw new Error("unavailable")}});await flush();assert.equal(failed.en.track.mode,"showing");cleanFailed();
let disabledRequests=0;const disabled=fixture();bindH01Review(disabled.root,{config:production,scope:disabled.scope,fetcher:()=>{disabledRequests++}})();await flush();assert.equal(disabledRequests,0);assert.equal(disabled.video.pauseCount,0);
assert.equal(JSON.stringify(works),catalogBefore);assert.equal(fs.readFileSync(new URL("./readiness-state.json",import.meta.url),"utf8"),readinessBefore);
const app=fs.readFileSync(new URL("./app.js",import.meta.url),"utf8");
assert.match(app,/function route\(\)\{cleanupH01Review\(\)/);
assert.match(app,/p===H01_REVIEW_ROUTE&&h01ReviewAllowed\(runtimeConfig\(\)\)/);
console.log("H01 author-review feature: OK");

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {runtimeConfig} from "./runtime-config.js";
import {isPubliclyRenderable} from "./domain.js";
import {works} from "./data.js";
import {H01_REVIEW_ROUTE,H01_REVIEW_METADATA,H01_VIDEO_LOCALES,h01ReviewAllowed,h01ReviewContract,resolveH01VideoLocale,h01VideoLocaleFromHash,renderH01ReviewCard,renderH01Review,bindH01Review} from "./h01-review.js";

const catalogBefore=JSON.stringify(works),readinessBefore=fs.readFileSync(new URL("./readiness-state.json",import.meta.url),"utf8");
const staging=runtimeConfig({ZANISTARAST_ENV:"staging",ZANISTARAST_ENABLE_H01_REVIEW:true});
const production=runtimeConfig({ZANISTARAST_ENV:"production",ZANISTARAST_API_BASE:"https://api.example.test",ZANISTARAST_ENABLE_H01_REVIEW:true});
for(const source of [{},{ZANISTARAST_ENABLE_H01_REVIEW:true},{ZANISTARAST_ENV:"local",ZANISTARAST_ENABLE_H01_REVIEW:true},{ZANISTARAST_ENV:"unknown",ZANISTARAST_ENABLE_H01_REVIEW:true},{ZANISTARAST_ENV:"staging"},{ZANISTARAST_ENV:"staging",ZANISTARAST_ENABLE_H01_REVIEW:"true"},production]){
 const config=source===production?source:runtimeConfig(source);
 assert.equal(h01ReviewAllowed(config),false);assert.equal(h01ReviewContract(config),null);
 assert.equal(renderH01Review(config),"");assert.equal(renderH01ReviewCard(config),"");
}
assert.equal(H01_REVIEW_ROUTE,"/review/H01-motion-visual-v01");assert.deepEqual(H01_VIDEO_LOCALES,["tr","en","ku"]);
assert.equal(h01ReviewContract(staging).mediaLocale,"tr");assert.equal(resolveH01VideoLocale("../../ku"),"tr");
for(const locale of H01_VIDEO_LOCALES){
 const c=h01ReviewContract(staging,locale);assert.equal(h01VideoLocaleFromHash("#"+H01_REVIEW_ROUTE+"?lang="+locale),locale);
 assert.equal(c.representation.src,`./review-assets/H01/${locale}/H01-Hebun-${locale}-v01.mp4`);
 assert.equal(c.captionDataUrl,`./review-assets/H01/${locale}/captions.json`);assert.equal(c.representation.poster,`./review-assets/H01/${locale}/poster.webp`);
 assert.equal(c.representation.mediaLocale,locale);assert.equal(c.representation.language,locale==="ku"?"kmr":locale);
 assert.deepEqual(c.representation.captions.map(x=>x.srclang),["en","tr"]);
 assert.equal(c.captionDefault,locale==="ku"?"off":locale);assert.equal(c.representation.captions.filter(x=>x.default).length,locale==="ku"?0:1);
 assert.equal(c.representation.sha256,undefined);assert.equal(isPubliclyRenderable({...c.representation,workId:c.representation.id}),false);
 for(const ui of ["ku","tr","en","de"]){const html=renderH01Review(staging,{locale:ui,videoLocale:locale});assert.match(html,/<video playsinline/);assert.match(html,new RegExp(`data-video-locale="${locale}"`));assert.ok(html.includes(c.representation.src));assert.match(html,/data-h01-video-language/);assert.doesNotMatch(html,/iframe|PUBLISHED/);const captions=html.split('data-h01-language')[1].split('</select>')[0];assert.doesNotMatch(captions,/value="ku"/)}
}
assert.match(renderH01ReviewCard(staging),/\?lang=tr/);
for(const base of ["javascript:alert(1)","data:text/html,test","//media.example.test/x","http://media.example.test/x","./media/#fragment"])assert.equal(h01ReviewContract({...staging,h01ReviewAssetBase:base}),null);
assert.equal(h01ReviewContract({...staging,h01ReviewAssetBase:"https://media.example.test/h01"},"en").representation.src,"https://media.example.test/h01/en/H01-Hebun-en-v01.mp4");
assert.equal(h01VideoLocaleFromHash("?lang=de"),"tr");

class Element extends EventTarget{
 constructor(tag="div"){super();this.tagName=tag.toUpperCase();this.listeners=new Map();this.children=[];this.nodes={};this.attributes=new Map();this.hidden=false;this.textContent="";this.parentElement=null}
 addEventListener(type,fn,options){super.addEventListener(type,fn,options);if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn)}
 removeEventListener(type,fn,options){super.removeEventListener(type,fn,options);this.listeners.get(type)?.delete(fn)}
 listenerCount(){return [...this.listeners.values()].reduce((n,set)=>n+set.size,0)}
 querySelector(selector){return this.nodes[selector]??null}
 querySelectorAll(selector){return this.nodes[selector]??[]}
 setAttribute(key,value){if(this.tagName==="TRACK"&&key==="src"&&this.attributes.get(key)!==value)this.readyState=0;this.attributes.set(key,String(value))}
 getAttribute(key){return this.attributes.get(key)??null}
 removeAttribute(key){this.attributes.delete(key)}
 appendChild(child){child.parentElement=this;this.children.push(child);this.onAppend?.(child);return child}
 replaceChildren(...children){this.children=children.flatMap(c=>c.fragment?c.children:[c])}
 remove(){if(this.parentElement){const p=this.parentElement;p.children=p.children.filter(x=>x!==this);p.onRemove?.(this);this.parentElement=null}}
}
function fixture(initial="tr"){
 const doc=new Element(),created=[];doc.createElement=tag=>{const e=new Element(tag);if(tag==="track"){e.readyState=0;e.track={mode:"disabled",cues:[]};Object.defineProperty(e.track,"language",{get:()=>e.srclang})}created.push(e);return e};doc.createDocumentFragment=()=>Object.assign(new Element(),{fragment:true});
 const root=new Element(),host=new Element(),video=new Element("video"),shell=new Element(),select=new Element(),videoSelect=new Element(),full=new Element(),fallback=new Element(),fallbackText=new Element(),transcript=new Element(),transcriptLanguage=new Element(),error=new Element(),title=new Element(),voice=new Element(),duration=new Element(),sourceLink=new Element(),source=new Element("source");
 const tracks=[],trackEvents=new Element();tracks.addEventListener=trackEvents.addEventListener.bind(trackEvents);tracks.removeEventListener=trackEvents.removeEventListener.bind(trackEvents);video.textTracks=tracks;
 video.onAppend=e=>{if(e.tagName==="TRACK")tracks.push(e.track)};video.onRemove=e=>{if(e.tagName==="TRACK"){const i=tracks.indexOf(e.track);if(i>=0)tracks.splice(i,1)}};
 video.querySelectorAll=s=>video.children.filter(e=>e.tagName===s.toUpperCase());video.appendChild(source);
 const c=h01ReviewContract(staging,initial);source.setAttribute("src",c.representation.src);
 for(const item of c.representation.captions){const e=doc.createElement("track");e.srclang=item.srclang;e.setAttribute("src",item.src);e.readyState=2;e.track.cues=[{}];video.appendChild(e)}
 const embedded={language:"eng",mode:"showing",cues:[{}]};tracks.push(embedded);
 host.ownerDocument=doc;host.setAttribute("data-video-locale",initial);root.nodes["[data-h01-review]"]=host;
 host.nodes={"video.media-player":video,"[data-h01-player]":shell,"[data-h01-language]":select,"[data-h01-video-language]":videoSelect,"[data-h01-fullscreen]":full,"[data-h01-fallback]":fallback,"[data-h01-caption-text]":fallbackText,"[data-h01-transcript]":transcript,"[data-h01-transcript-language]":transcriptLanguage,"[data-h01-error]":error,"[data-h01-title]":title,"[data-h01-voice]":voice,"[data-h01-duration]":duration,"[data-h01-source-link]":sourceLink};
 video.currentTime=1;video.duration=84;video.paused=true;video.pauseCount=0;video.loadCount=0;video.pause=()=>{video.pauseCount++;video.paused=true};video.load=()=>video.loadCount++;
 const pending=new Map(),history=[];let next=0;
 const scope={document:doc,requestAnimationFrame:fn=>{pending.set(++next,fn);return next},cancelAnimationFrame:id=>pending.delete(id),history:{replaceState:(_a,_b,url)=>history.push(url)}};
 return{doc,root,host,video,shell,select,videoSelect,full,fallback,fallbackText,transcript,transcriptLanguage,error,title,voice,duration,sourceLink,source,embedded,trackEvents,scope,pending,history,created,targets:[doc,video,select,videoSelect,full,trackEvents]};
}
const dataFor=locale=>({narrationLanguage:locale,audioDurationSeconds:70,segments:Array.from({length:10},(_,i)=>({id:`K${i}`,start:i*(locale==="tr"?4:locale==="en"?5:6),end:(i+1)*(locale==="tr"?4:locale==="en"?5:6)-.1,en:`${locale}:English ${i}`,tr:`${locale}:Türkçe ${i}`,ku:`${locale}:Kurmanci ${i}`}))});
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const changed=(control,value)=>{control.value=value;control.dispatchEvent(new Event("change"))};
const loadTracks=view=>{for(const e of view.video.querySelectorAll("track")){e.readyState=2;e.track.cues=[{}];e.dispatchEvent(new Event("load"))}};

const view=fixture();const requests=[];
const cleanup=bindH01Review(view.root,{config:staging,locale:"tr",scope:view.scope,fetcher:async(url,{signal})=>{requests.push({url,signal});return{ok:true,json:async()=>dataFor(url.split('/').at(-2))}}});
await flush();
assert.equal(requests[0].url,"./review-assets/H01/tr/captions.json");assert.equal(view.select.value,"tr");assert.equal(view.videoSelect.value,"tr");
assert.equal(view.fallbackText.textContent,"tr:Türkçe 0");assert.equal(view.transcript.lang,"tr");assert.equal(view.transcript.children.length,10);
assert.equal(view.title.textContent,"Hebûn · Türkçe");assert.equal(view.voice.textContent,"Ses: Türkçe");assert.match(view.sourceLink.getAttribute("href"),/\/tr\.html$/);
assert.equal(view.video.getAttribute("lang"),"tr");view.video.dispatchEvent(new Event("loadedmetadata"));assert.equal(view.duration.textContent,"84 saniye");
changed(view.select,"en");view.video.currentTime=4.5;view.video.dispatchEvent(new Event("timeupdate"));assert.equal(view.fallbackText.textContent,"tr:English 1");assert.equal(view.transcript.children[0].textContent,"tr:Türkçe 0");assert.equal(view.transcript.lang,"tr");
const oldTracks=view.video.querySelectorAll("track");view.video.paused=false;view.video.dispatchEvent(new Event("play"));assert.equal(view.pending.size,1);
changed(view.videoSelect,"en");
assert.equal(requests[0].signal.aborted,true);assert.equal(view.video.currentTime,0);assert.equal(view.video.paused,true);assert.equal(view.pending.size,0);assert.equal(view.fallback.hidden,true);assert.equal(view.fallbackText.textContent,"");
assert.equal(view.transcript.children.length,1);assert.equal(view.transcript.children[0].textContent,"Metin yükleniyor…");assert.equal(view.select.value,"en");assert.equal(view.fallback.getAttribute("data-video-locale"),"en");
assert.ok(oldTracks.every(t=>t.listenerCount()===0&&t.track.mode==="disabled"));assert.ok(view.video.querySelectorAll("track").every(t=>!oldTracks.includes(t)));
assert.match(view.source.getAttribute("src"),/\/en\/H01-Hebun-en-v01\.mp4$/);assert.match(view.video.getAttribute("poster"),/\/en\/poster\.webp$/);assert.equal(view.voice.textContent,"Ses: English");assert.equal(view.title.textContent,"Hebûn · English");assert.match(view.sourceLink.getAttribute("href"),/\/en\.html$/);assert.match(view.history.at(-1),/\?lang=en$/);
await flush();view.video.currentTime=4.5;view.video.dispatchEvent(new Event("timeupdate"));assert.equal(view.fallbackText.textContent,"en:English 0");assert.equal(view.transcript.children[0].textContent,"en:English 0");
changed(view.select,"tr");assert.equal(view.fallbackText.textContent,"en:Türkçe 0");assert.equal(view.transcript.children[0].textContent,"en:English 0");assert.equal(view.transcript.lang,"en");
changed(view.videoSelect,"ku");await flush();assert.equal(view.select.value,"off");assert.equal(view.fallback.hidden,true);assert.equal(view.fallbackText.textContent,"");assert.equal(view.video.getAttribute("lang"),"kmr");assert.equal(view.voice.textContent,"Ses: Kurmancî");assert.equal(view.transcript.children[0].textContent,"ku:Kurmanci 0");assert.equal(view.transcript.lang,"kmr");assert.equal(view.transcriptLanguage.textContent,"Kurmancî");assert.ok(view.video.querySelectorAll("track").every(t=>t.srclang!=="ku"));
view.embedded.mode="showing";view.trackEvents.dispatchEvent(new Event("change"));assert.equal(view.select.value,"off");assert.equal(view.embedded.mode,"disabled");
loadTracks(view);view.doc.fullscreenElement=view.shell;view.doc.dispatchEvent(new Event("fullscreenchange"));changed(view.select,"tr");assert.equal(view.video.querySelectorAll("track").find(x=>x.srclang==="tr").track.mode,"showing");assert.equal(view.fallback.hidden,true);
const managed=view.video.querySelectorAll("track");managed.find(x=>x.srclang==="tr").track.mode="disabled";managed.find(x=>x.srclang==="en").track.mode="showing";view.trackEvents.dispatchEvent(new Event("change"));assert.equal(view.select.value,"en");
view.doc.fullscreenElement=null;view.doc.dispatchEvent(new Event("fullscreenchange"));assert.equal(view.fallbackText.textContent,"ku:English 0");assert.equal(managed.find(x=>x.srclang==="en").track.mode,"hidden");
changed(view.videoSelect,"tr");await flush();assert.equal(view.select.value,"tr");assert.equal(view.fallbackText.textContent,"tr:Türkçe 0");
view.video.paused=false;view.video.dispatchEvent(new Event("play"));const pauses=view.video.pauseCount,loads=view.video.loadCount;cleanup();assert.equal(view.video.pauseCount,pauses+1);assert.equal(view.video.loadCount,loads+1);assert.equal(view.pending.size,0);assert.equal(view.source.getAttribute("src"),null);assert.ok(view.video.textTracks.every(t=>t.mode==="disabled"));assert.ok(view.targets.concat(view.created).every(t=>t.listenerCount()===0));assert.ok(requests.every(x=>x.signal.aborted));cleanup();assert.equal(view.video.pauseCount,pauses+1);

// Late responses and old clocks must not leak into a newly selected video's panel.
const race=fixture(),pending=[];const cleanRace=bindH01Review(race.root,{config:staging,scope:race.scope,fetcher:(url,{signal})=>new Promise(resolve=>pending.push({url,signal,resolve}))});await flush();
changed(race.videoSelect,"en");await flush();changed(race.videoSelect,"ku");await flush();assert.equal(pending.length,3);assert.ok(pending.slice(0,2).every(x=>x.signal.aborted));
for(const item of pending.slice(0,2))item.resolve({ok:true,json:async()=>dataFor(item.url.split('/').at(-2))});await flush();assert.equal(race.transcript.children[0].textContent,"Nivîs tê barkirin…");assert.equal(race.fallbackText.textContent,"");
pending[2].resolve({ok:true,json:async()=>dataFor("ku")});await flush();changed(race.select,"en");assert.equal(race.fallbackText.textContent,"ku:English 0");assert.equal(race.transcript.getAttribute("data-video-locale"),"ku");cleanRace();
const wrong=fixture(),cleanWrong=bindH01Review(wrong.root,{config:staging,locale:"tr",scope:wrong.scope,fetcher:async()=>({ok:true,json:async()=>dataFor("en")})});await flush();assert.equal(wrong.transcript.children[0].textContent,"Konuşma metni şu anda yüklenemedi.");assert.equal(wrong.fallbackText.textContent,"");cleanWrong();
const missingNative=fixture("ku"),missingData=dataFor("ku");delete missingData.segments[0].ku;const cleanMissing=bindH01Review(missingNative.root,{config:staging,locale:"tr",scope:missingNative.scope,fetcher:async()=>({ok:true,json:async()=>missingData})});await flush();assert.equal(missingNative.transcript.children[0].textContent,"Konuşma metni şu anda yüklenemedi.");assert.equal(missingNative.fallback.hidden,true);cleanMissing();
let disabledRequests=0;const disabled=fixture();bindH01Review(disabled.root,{config:production,scope:disabled.scope,fetcher:()=>{disabledRequests++}})();await flush();assert.equal(disabledRequests,0);assert.equal(disabled.video.pauseCount,0);
assert.equal(JSON.stringify(works),catalogBefore);assert.equal(fs.readFileSync(new URL("./readiness-state.json",import.meta.url),"utf8"),readinessBefore);

// Packaging keeps three explicit identities and fails before copying on a mismatch.
const appRoot=path.dirname(fileURLToPath(import.meta.url)),temp=fs.mkdtempSync(path.join(appRoot,'../.h01-locale-build-test-'));
const assets=path.join(temp,'assets'),output=path.join(temp,'dist'),helper=path.join(appRoot,'build-private-preview.mjs');
const publicConfigBefore=fs.readFileSync(path.join(appRoot,'deployment-config.js'),'utf8');
try{
 for(const locale of H01_VIDEO_LOCALES){const dir=path.join(assets,locale);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,`H01-Hebun-${locale}-v01.mp4`),'test-movie-'+locale);fs.writeFileSync(path.join(dir,'poster.webp'),'test-poster-'+locale);fs.writeFileSync(path.join(dir,'captions.json'),JSON.stringify(dataFor(locale)));for(const lang of ['en','tr'])fs.writeFileSync(path.join(dir,`captions.${lang}.vtt`),'WEBVTT\n\n00:00.000 --> 00:01.000\nTest '+locale+' '+lang+'\n');}
 const invoke=(extra=[])=>spawnSync(process.execPath,[helper,'--output',output,'--h01-assets',assets,...extra],{encoding:'utf8'});
 assert.notEqual(invoke().status,0);assert.equal(fs.existsSync(output),false);
 const enCaptions=path.join(assets,'en','captions.json');fs.writeFileSync(enCaptions,JSON.stringify(dataFor('tr')));assert.notEqual(invoke(['--owner-private']).status,0);assert.equal(fs.existsSync(output),false);fs.writeFileSync(enCaptions,JSON.stringify(dataFor('en')));
 const kuCaptions=path.join(assets,'ku','captions.json'),badKu=dataFor('ku');delete badKu.segments[0].ku;fs.writeFileSync(kuCaptions,JSON.stringify(badKu));assert.notEqual(invoke(['--owner-private']).status,0);assert.equal(fs.existsSync(output),false);fs.writeFileSync(kuCaptions,JSON.stringify(dataFor('ku')));
 const result=invoke(['--owner-private']);assert.equal(result.status,0,result.stderr);const report=JSON.parse(result.stdout);assert.equal(report.reviewAssets,15);assert.equal(report.videoDefault,'tr');assert.deepEqual(report.captionDefaults,{tr:'tr',en:'en',ku:'off'});assert.equal(report.productionActivated,false);
 for(const locale of H01_VIDEO_LOCALES){const target=path.join(output,'review-assets','H01',locale);assert.equal(fs.readdirSync(target).length,5);assert.equal(fs.readFileSync(path.join(target,`H01-Hebun-${locale}-v01.mp4`),'utf8'),'test-movie-'+locale);assert.equal(JSON.parse(fs.readFileSync(path.join(target,'captions.json'),'utf8')).narrationLanguage,locale)}
 assert.equal(fs.readFileSync(path.join(appRoot,'deployment-config.js'),'utf8'),publicConfigBefore);assert.match(fs.readFileSync(path.join(output,'deployment-config.js'),'utf8'),/ZANISTARAST_ENABLE_H01_REVIEW=true/);assert.notEqual(invoke(['--owner-private']).status,0);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
console.log('H01 three-language review: defaults, same-language sources, local clocks, stale-request cleanup, subtitles/fullscreen, admission gates and private packaging OK');

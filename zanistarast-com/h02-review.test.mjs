import assert from 'node:assert/strict';
import {runtimeConfig} from './runtime-config.js';
import {H02_REVIEW_ROUTE,h02ReviewAllowed,h02ReviewContract,h02CutFromHash,renderH02ReviewCard,renderH02Review,bindH02Review} from './h02-review.js';
const staging=runtimeConfig({ZANISTARAST_ENV:'staging',ZANISTARAST_ENABLE_H02_REVIEW:true});
const titles={tr:'Zanabûn Epistemolojisi',en:'Zanabûn Epistemology',ku:'Epîstemolojiya Zanabûnê'};
for(const raw of [{},{ZANISTARAST_ENV:'staging'},{ZANISTARAST_ENV:'staging',ZANISTARAST_ENABLE_H01_REVIEW:true},{ZANISTARAST_ENV:'production',ZANISTARAST_API_BASE:'https://api.example.test',ZANISTARAST_ENABLE_H02_REVIEW:true}]){
 const config=runtimeConfig(raw);assert.equal(h02ReviewAllowed(config),false);assert.equal(renderH02Review(config),'');
}
assert.equal(h02CutFromHash('?cut=short'),'full');
for(const locale of ['tr','en','ku']){
 const c=h02ReviewContract(staging,locale,'short');assert.equal(c.cut,'full');assert.equal(c.representation.title,titles[locale]);assert.equal(c.representation.src,`./review-assets/H02/full/${locale}/H02-Zanabun-${locale}-full-v01.mp4`);assert.match(c.representation.sourceUrl,/publications\/H02\/v13-r01/);
 const html=renderH02Review(staging,{locale:'tr',videoLocale:locale});assert.doesNotMatch(html,/<track|data-h02-alternate-cut|cut=short|114|Hebûn/);assert.ok(html.includes('Veysi yê MALA SAF'));assert.match(html,/<video[^>]*controls/);assert.doesNotMatch(html,/data-h02-fullscreen/);
}
class Element extends EventTarget{
 constructor(tag='div'){super();this.tagName=tag.toUpperCase();this.listeners=new Map();this.children=[];this.nodes={};this.attributes=new Map();this.hidden=false;this.textContent='';this.disabled=false;}
 addEventListener(type,fn,options){super.addEventListener(type,fn,options);if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn);}
 removeEventListener(type,fn,options){super.removeEventListener(type,fn,options);this.listeners.get(type)?.delete(fn);}
 listenerCount(){return [...this.listeners.values()].reduce((n,x)=>n+x.size,0);}
 querySelector(s){return this.nodes[s]??null;}querySelectorAll(s){return this.children.filter(e=>e.tagName===s.toUpperCase());}
 setAttribute(k,v){this.attributes.set(k,String(v));}getAttribute(k){return this.attributes.get(k)??null;}removeAttribute(k){this.attributes.delete(k);}
 appendChild(c){this.children.push(c);return c;}replaceChildren(...items){this.children=items.flatMap(x=>x.fragment?x.children:[x]);}
}
function fixture(initial='tr',cut='full'){
 const html=renderH02Review(staging,{locale:'tr',videoLocale:initial,cut}),doc=new Element();doc.createElement=t=>new Element(t);doc.createDocumentFragment=()=>Object.assign(new Element(),{fragment:true});
 const root=new Element(),host=new Element(),video=new Element('video'),source=new Element('source');host.ownerDocument=doc;host.setAttribute('data-video-locale',initial);host.setAttribute('data-cut',cut);assert.ok(html.includes('data-h02-review'));root.nodes['[data-h02-review]']=host;assert.match(html,/<video\b[^>]*class="media-player"/);host.nodes['video.media-player']=video;
 const attrs={select:'data-h02-video-language',chapters:'data-h02-chapter',transcript:'data-h02-transcript',transcriptLanguage:'data-h02-transcript-language',error:'data-h02-error',title:'data-h02-title',voice:'data-h02-voice',duration:'data-h02-duration',sourceLink:'data-h02-source-link',player:'data-h02-player',speed:'data-review-speed',seek:'data-review-seek',time:'data-review-time'},els={};
 for(const [key,attr]of Object.entries(attrs)){assert.ok(new RegExp('\\b'+attr+'(?:[\\s=>])').test(html),attr+' must exist in render');els[key]=new Element(key==='select'||key==='chapters'?'select':'div');host.nodes['['+attr+']']=els[key];}
 assert.equal(host.querySelector('[data-h02-fullscreen]'),null);assert.equal(host.querySelector('[data-h02-language]'),null);assert.equal(host.querySelector('[data-h02-fallback]'),null);
 video.appendChild(source);source.setAttribute('src',h02ReviewContract(staging,initial,cut).representation.src);video._time=9;Object.defineProperty(video,'currentTime',{get:()=>video._time,set:value=>{if(video.rejectSeek)throw Error('metadata unavailable');video._time=value;}});video.duration=1400;video.volume=.6;video.playbackRate=1;video.defaultPlaybackRate=1;video.preservesPitch=false;video.webkitPreservesPitch=false;video.pauseCount=0;video.loadCount=0;video.pause=()=>{video.pauseCount++;video.paused=true;};video.load=()=>{video.loadCount++;video._time=0;};
 const history=[],scope={document:doc,history:{replaceState:(_a,_b,url)=>history.push(url)}};return{root,host,doc,video,source,scope,history,...els};
}
function dataFor(locale,cut='full'){
 const duration=1400,count=42,data={narrationLanguage:locale,audioDurationSeconds:duration,segments:Array.from({length:count},(_,i)=>({id:`S${i}`,start:i*duration/count,end:(i+1)*duration/count,[locale]:`${locale}:native ${i}`}))};
 if(cut==='full')data.chapters=Array.from({length:14},(_,i)=>({id:`L${String(i+1).padStart(2,'0')}`,title:`${locale}:chapter ${i+1}`,start:i*100,end:(i+1)*100}));return data;
}

const flush=()=>new Promise(resolve=>setImmediate(resolve));const change=(control,value)=>{control.value=value;control.dispatchEvent(new Event('change'));};
const view=fixture(),requests=[];
const cleanup=bindH02Review(view.root,{config:staging,locale:'tr',scope:view.scope,fetcher:async(url,{signal})=>{requests.push({url,signal});return {ok:true,json:async()=>dataFor(url.split('/').at(-2))};}});await flush();
assert.equal(view.chapters.children.length,14);assert.equal(view.transcript.children.length,42);assert.equal(view.video.playbackRate,1.25);assert.equal(view.video.preservesPitch,true);assert.equal(view.video.volume,.6);
change(view.chapters,'L14');assert.equal(view.video.currentTime,1300);view.video.duration=1400;view.video.dispatchEvent(new Event('loadedmetadata'));assert.equal(view.duration.textContent,'23:20 · 1,25×: 18:40');view.video.playbackRate=1.5;view.video.dispatchEvent(new Event('timeupdate'));assert.equal(view.video.playbackRate,1.5);
view.video.dispatchEvent(new Event('loadedmetadata'));assert.equal(view.speed.value,'1.25');view.seek.value='713.4';view.seek.dispatchEvent(new Event('input'));assert.equal(view.video.currentTime,713.4);change(view.speed,'1.5');assert.equal(view.video.playbackRate,1.5);view.video.dispatchEvent(new Event('loadedmetadata'));assert.equal(view.video.playbackRate,1.5);
change(view.select,'ku');await flush();assert.equal(requests[0].signal.aborted,true);assert.equal(view.title.textContent,titles.ku);assert.equal(view.transcript.lang,'kmr');assert.equal(view.video.currentTime,0);assert.equal(view.video.playbackRate,1.25);cleanup();assert.ok(requests.every(x=>x.signal.aborted));assert.ok([view.video,view.select,view.chapters,view.speed,view.seek].every(x=>x.listenerCount()===0));
const race=fixture(),pending=[];const clean=bindH02Review(race.root,{config:staging,scope:race.scope,fetcher:(url,{signal})=>new Promise(resolve=>pending.push({url,signal,resolve}))});await flush();change(race.select,'en');await flush();pending[0].resolve({ok:true,json:async()=>dataFor('tr')});await flush();assert.equal(race.chapters.children.length,0);pending[1].resolve({ok:true,json:async()=>dataFor('en')});await flush();assert.equal(race.chapters.children.length,14);assert.equal(race.title.textContent,titles.en);clean();
for(const mutation of [d=>d.chapters.pop(),d=>d.chapters[2].start=0,d=>d.narrationLanguage='ku']){
 const v=fixture(),bad=dataFor('tr');mutation(bad);const off=bindH02Review(v.root,{config:staging,locale:'tr',scope:v.scope,fetcher:async()=>({ok:true,json:async()=>bad})});await flush();assert.equal(v.chapters.disabled,true);assert.equal(v.transcript.children[0].textContent,'Konuşma metni şu anda yüklenemedi.');off();
}
console.log('H02 review tests PASS: independent gates, 14 chapters, three matching languages, full-only contract, native controls/rate/pitch, seeks, language cleanup, stale-response rejection and invalid transcript rejection. Browser/audio acceptance not tested.');


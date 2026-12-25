import assert from 'node:assert/strict';
import {renderReviewPlaybackControls,bindReviewPlaybackControls} from './review-playback.js';

class Element extends EventTarget{
 constructor(tag='div'){super();this.tagName=tag.toUpperCase();this.nodes={};this.children=[];this.attributes=new Map();this.listeners=new Map();this.value='';this.disabled=false;this.textContent='';}
 addEventListener(type,fn,options){super.addEventListener(type,fn,options);if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn);}
 removeEventListener(type,fn,options){super.removeEventListener(type,fn,options);this.listeners.get(type)?.delete(fn);}
 listenerCount(){return [...this.listeners.values()].reduce((total,set)=>total+set.size,0);}
 querySelector(selector){return this.nodes[selector]??null;}
 setAttribute(key,value){this.attributes.set(key,String(value));}
 getAttribute(key){return this.attributes.get(key)??null;}
 appendChild(child){child.parentNode=this;this.children.push(child);return child;}
 removeChild(child){this.children=this.children.filter(c=>c!==child);child.parentNode=null;}
 remove(){this.parentNode?.removeChild(this);}
}
const fire=(target,type,fields={})=>{const event=new Event(type,{cancelable:true});Object.assign(event,fields);target.dispatchEvent(event);return event;};
function fixture({controls=true,locale='tr',readyState=0}={}){
 const doc=new Element();doc.createElement=tag=>{const element=new Element(tag);element.ownerDocument=doc;return element;};
 const host=doc.createElement('div'),video=doc.createElement('video');
 const speed=doc.createElement('select'),seek=doc.createElement('input'),time=doc.createElement('output');
 if(controls)Object.assign(host.nodes,{'[data-review-speed]':speed,'[data-review-seek]':seek,'[data-review-time]':time});
 video.duration=360;video.currentTime=17;video.playbackRate=1;video.defaultPlaybackRate=1;video.volume=.47;
 video.readyState=readyState;seek.captured=new Set();seek.setPointerCapture=id=>seek.captured.add(id);seek.releasePointerCapture=id=>seek.captured.delete(id);
 video.preservesPitch=false;video.webkitPreservesPitch=false;video.mozPreservesPitch=false;
 const controller=bindReviewPlaybackControls(host,video,{locale});
 return {doc,host,video,speed,seek,time,...controller};
}

for(const [locale,label] of [['tr','Hız'],['en','Speed'],['ku','Lez'],['de','Geschwindigkeit']]){
 const html=renderReviewPlaybackControls({locale});
 assert.ok(html.includes(label));assert.match(html,/class="review-playback-controls"/);
 assert.match(html,/class="review-playback-seek"/);assert.match(html,/class="review-playback-time"/);
 assert.match(html,/<input[^>]+type="range"[^>]+min="0"[^>]+max="0"[^>]+step="0\.1"[^>]+disabled/);
 assert.deepEqual([...html.matchAll(/<option value="([^"]+)"/g)].map(m=>Number(m[1])),[.5,.75,1,1.25,1.5,1.75,2]);
 assert.match(html,/<option value="1\.25" selected>/);assert.match(html,/data-review-time/);assert.match(html,/aria-valuetext=/);
 assert.doesNotMatch(html,/<button|<track|fullscreen|caption/i);
}
assert.ok(renderReviewPlaybackControls({locale:'unknown'}).includes('Hız'));

const first=fixture();
assert.equal(first.video.playbackRate,1.25);assert.equal(first.video.defaultPlaybackRate,1.25);
assert.ok(first.video.preservesPitch&&first.video.webkitPreservesPitch&&first.video.mozPreservesPitch);assert.equal(first.video.volume,.47);
assert.equal(first.seek.disabled,true);assert.equal(first.seek.max,'0');assert.equal(first.time.textContent,'00:00 / --:--');
fire(first.video,'durationchange');assert.equal(first.seek.disabled,true,'old finite duration is ignored until new metadata');
fire(first.video,'loadedmetadata');assert.equal(first.seek.disabled,false);assert.equal(first.seek.max,'360');assert.equal(first.time.textContent,'00:17 / 06:00');
first.speed.value='1.5';fire(first.speed,'change');assert.equal(first.video.playbackRate,1.5);
fire(first.video,'loadedmetadata');fire(first.video,'playing');assert.equal(first.video.playbackRate,1.5,'chosen speed survives metadata and playing');
first.video.playbackRate=1.75;fire(first.video,'ratechange');assert.equal(first.speed.value,'1.75');fire(first.video,'loadedmetadata');assert.equal(first.video.playbackRate,1.75);
first.video.playbackRate=.9;fire(first.video,'ratechange');assert.equal(first.speed.value,'.9'.replace(/^\./,'0.'));assert.equal(first.speed.children.length,1,'native extra speed is represented without replacing it');
fire(first.video,'playing');assert.equal(first.video.playbackRate,.9);
first.speed.value='Infinity';fire(first.speed,'change');assert.equal(first.video.playbackRate,.9);assert.equal(first.speed.value,'0.9');
first.speed.value='1.1';fire(first.speed,'change');assert.equal(first.video.playbackRate,.9,'unsupported visible selection is rejected');
first.speed.value='2';fire(first.speed,'change');assert.equal(first.video.playbackRate,2);assert.equal(first.speed.children.length,0,'temporary native display option is removed');

first.seek.value='123.7';fire(first.seek,'input');assert.equal(first.video.currentTime,123.7);assert.equal(first.seek.value,'123.7');assert.equal(first.time.textContent,'02:03 / 06:00');
assert.match(first.seek.getAttribute('aria-valuetext'),/02:03.*06:00/);
first.seek.value='900';fire(first.seek,'change');assert.equal(first.video.currentTime,360);assert.equal(first.seek.value,'360');
first.seek.value='-8';fire(first.seek,'input');assert.equal(first.video.currentTime,0);
first.seek.value='NaN';fire(first.seek,'input');assert.equal(first.video.currentTime,0);assert.equal(first.seek.value,'0');
first.seek.value='';fire(first.seek,'change');assert.equal(first.video.currentTime,0);
const keyboard=fire(first.seek,'keydown',{key:'ArrowRight'});assert.equal(keyboard.defaultPrevented,false,'native range keyboard action is not intercepted');
first.seek.value='42.3';fire(first.seek,'input');fire(first.seek,'change');assert.equal(first.video.currentTime,42.3);
first.video.currentTime=88;fire(first.video,'timeupdate');assert.equal(first.seek.value,'88');assert.equal(first.time.textContent,'01:28 / 06:00');
first.video.currentTime=95;fire(first.video,'seeked');assert.equal(first.seek.value,'95');
first.video.currentTime=360;fire(first.video,'ended');assert.equal(first.seek.value,'360');
first.video.duration=Infinity;fire(first.video,'durationchange');assert.equal(first.seek.disabled,true);first.seek.value='27';fire(first.seek,'change');assert.equal(first.video.currentTime,360);
first.video.duration=NaN;fire(first.video,'durationchange');assert.equal(first.seek.disabled,true);
first.video.duration=180;fire(first.video,'durationchange');assert.equal(first.seek.disabled,false);assert.equal(first.seek.value,'180');

const drag=fixture({locale:'en'});fire(drag.video,'loadedmetadata');
fire(drag.seek,'pointerdown',{pointerId:4});assert.ok(drag.seek.captured.has(4));drag.seek.value='137.4';fire(drag.seek,'input');
drag.video.currentTime=12;fire(drag.video,'timeupdate');assert.equal(drag.seek.value,'137.4','playback updates do not snap an active drag back');
assert.equal(drag.time.textContent,'02:17 / 06:00');
fire(drag.doc,'pointerup',{pointerId:99});assert.equal(drag.seek.value,'137.4','unrelated pointer does not release the drag');
fire(drag.doc,'pointerup',{pointerId:4});assert.equal(drag.seek.value,'12','outside release restores live updates');assert.equal(drag.seek.captured.size,0);
drag.seek.value='137.4';fire(drag.seek,'change');assert.equal(drag.video.currentTime,137.4);
fire(drag.seek,'pointerdown',{pointerId:5});drag.seek.value='80';fire(drag.seek,'input');fire(drag.seek,'pointercancel',{pointerId:5});
drag.video.currentTime=20;fire(drag.video,'timeupdate');assert.equal(drag.seek.value,'20');
fire(drag.seek,'pointerdown',{pointerId:6});fire(drag.seek,'blur');drag.video.currentTime=21;fire(drag.video,'timeupdate');assert.equal(drag.seek.value,'21');
fire(drag.seek,'pointerdown',{pointerId:7});drag.seek.value='60';fire(drag.seek,'input');fire(drag.seek,'lostpointercapture',{pointerId:7});drag.video.currentTime=22;fire(drag.video,'timeupdate');assert.equal(drag.seek.value,'22');

const cached=fixture({readyState:1});assert.equal(cached.seek.disabled,false);assert.equal(cached.seek.max,'360');assert.equal(cached.time.textContent,'00:17 / 06:00');
cached.reset();assert.equal(cached.seek.disabled,false,'initial cached metadata remains usable without another metadata event');
cached.video.readyState=0;cached.reset();assert.equal(cached.seek.disabled,true,'video.load clears readyState; its stale old duration stays disabled');
cached.video.currentTime=0;cached.video.duration=91.2;cached.video.readyState=1;fire(cached.video,'loadedmetadata');assert.equal(cached.seek.max,'91.2');cached.dispose();

for(const releaseBeforeReset of [false,true]){
 const sw=fixture({locale:'ku'});fire(sw.video,'loadedmetadata');sw.speed.value='1.5';fire(sw.speed,'change');
 fire(sw.seek,'pointerdown',{pointerId:8});sw.seek.value='250';fire(sw.seek,'input');
 if(releaseBeforeReset)fire(sw.seek,'pointerup',{pointerId:8});
 sw.reset();assert.equal(sw.video.playbackRate,1.25);assert.equal(sw.video.defaultPlaybackRate,1.25);assert.equal(sw.video.volume,.47);
 assert.equal(sw.seek.disabled,true);assert.equal(sw.seek.value,'0');assert.equal(sw.seek.max,'0');
 sw.video.currentTime=0;sw.video.duration=90;fire(sw.video,'durationchange');assert.equal(sw.seek.disabled,true);
 fire(sw.video,'loadedmetadata');assert.equal(sw.seek.disabled,false);
 sw.seek.value='250';fire(sw.seek,'change');assert.equal(sw.video.currentTime,0,'queued old drag change cannot seek the new language source');
 fire(sw.doc,'pointerup',{pointerId:8});sw.seek.value='250';fire(sw.seek,'input');assert.equal(sw.video.currentTime,0);
 fire(sw.seek,'keydown',{key:'End'});sw.seek.value='90';fire(sw.seek,'input');fire(sw.seek,'change');assert.equal(sw.video.currentTime,90,'a fresh native keyboard interaction works after reset');
 sw.video.playbackRate=.9;fire(sw.video,'loadedmetadata');assert.equal(sw.video.playbackRate,1.25,'unreported fixture mutation does not replace chosen rate');
 sw.dispose();
}

const absent=fixture({controls:false});assert.equal(absent.video.playbackRate,1.25);assert.equal(absent.video.mozPreservesPitch,true);absent.video.playbackRate=1.5;fire(absent.video,'ratechange');fire(absent.video,'loadedmetadata');assert.equal(absent.video.playbackRate,1.5);absent.reset();assert.equal(absent.video.playbackRate,1.25);absent.dispose();assert.equal(absent.video.listenerCount(),0);
for(const view of [first,drag]){
 view.dispose();view.dispose();
 for(const element of [view.doc,view.video,view.speed,view.seek])assert.equal(element.listenerCount(),0);
 const position=view.video.currentTime,rate=view.video.playbackRate;
 view.seek.value='27';fire(view.seek,'input');view.speed.value='1';fire(view.speed,'change');fire(view.video,'loadedmetadata');view.reset();
 assert.equal(view.video.currentTime,position);assert.equal(view.video.playbackRate,rate);
}
console.log('Shared review playback tests PASS: localized speed/seek controls, chosen native/manual rates, exact arbitrary seeks, duration gates, drag protection, source reset race rejection, volume preservation and complete listener cleanup. Source/controller scope; no browser/device acceptance.');

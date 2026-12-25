const DEFAULT_RATE=1.25;
const RATES=Object.freeze([.5,.75,1,1.25,1.5,1.75,2]);
const copy={
 tr:{controls:'Oynatma denetimleri',speed:'Hız',seek:'Zaman çizgisi',unknown:'Süre henüz bilinmiyor',native:'Yerel',position:(now,total)=>`${now} / ${total}`},
 en:{controls:'Playback controls',speed:'Speed',seek:'Timeline',unknown:'Duration unavailable',native:'Native',position:(now,total)=>`${now} of ${total}`},
 ku:{controls:'Kontrolên lêdanê',speed:'Lez',seek:'Xeta demê',unknown:'Dem hîn nayê zanîn',native:'Xwecihî',position:(now,total)=>`${now} ji ${total}`},
 de:{controls:'Wiedergabesteuerung',speed:'Geschwindigkeit',seek:'Zeitleiste',unknown:'Dauer noch unbekannt',native:'Nativ',position:(now,total)=>`${now} von ${total}`}
};
const language=value=>Object.hasOwn(copy,value)?value:'tr';
const clock=value=>{
 const seconds=Math.max(0,Math.floor(Number.isFinite(value)?value:0));
 const hh=Math.floor(seconds/3600),mm=Math.floor(seconds%3600/60),ss=seconds%60;
 return (hh?String(hh).padStart(2,'0')+':':'')+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');
};
const rateText=(rate,locale)=>String(rate).replace('.',locale==='en'?'.':',')+'×';
const clamp=(value,max)=>Math.min(max,Math.max(0,value));

export function renderReviewPlaybackControls({locale='tr'}={}){
 locale=language(locale);const t=copy[locale];
 return `<div class="review-playback-controls" data-review-playback aria-label="${t.controls}">
 <label><span>${t.speed}</span><select data-review-speed aria-label="${t.speed}">${RATES.map(rate=>`<option value="${rate}"${rate===DEFAULT_RATE?' selected':''}>${rateText(rate,locale)}</option>`).join('')}</select></label>
 <label class="review-playback-seek"><span>${t.seek}</span><input data-review-seek type="range" min="0" max="0" step="0.1" value="0" disabled aria-label="${t.seek}" aria-valuetext="${t.unknown}"></label>
 <output class="review-playback-time" data-review-time aria-live="off">00:00 / --:--</output>
 </div>`;
}

export function bindReviewPlaybackControls(host,video,{locale='tr'}={}){
 locale=language(locale);const t=copy[locale];
 const find=selector=>host?.querySelector?.(selector)??null;
 const speed=find('[data-review-speed]'),seek=find('[data-review-seek]'),time=find('[data-review-time]');
 const documentTarget=seek?.ownerDocument??host?.ownerDocument;
 const listeners=[];
 let disposed=false,awaitingMetadata=true,duration=null,chosenRate=DEFAULT_RATE;
 let generation=0,gestureGeneration=0,dragging=false,gesturePending=false,needsFreshGesture=false,preview=null,pointerId=null;
 let nativeOption=null;
 const listen=(target,type,fn)=>{
  if(typeof target?.addEventListener!=='function')return;
  target.addEventListener(type,fn);listeners.push([target,type,fn]);
 };
 const pitch=()=>{
  if(!video)return;
  for(const key of ['preservesPitch','webkitPreservesPitch','mozPreservesPitch']){
   try{video[key]=true;}catch{/* Unsupported read-only vendor properties do not disable playback. */}
  }
 };
 const removeNativeOption=()=>{
  if(!nativeOption)return;
  if(typeof nativeOption.remove==='function')nativeOption.remove();
  else speed?.removeChild?.(nativeOption);
  nativeOption=null;
 };
 const showRate=()=>{
  if(!speed)return;
  removeNativeOption();
  // Keep a native menu's valid extra rate visible without adding another
  // selectable custom speed or replacing the user's native choice.
  if(!RATES.includes(chosenRate)){
   const doc=speed.ownerDocument??host?.ownerDocument;
   if(typeof doc?.createElement==='function'&&typeof speed.appendChild==='function'){
    nativeOption=doc.createElement('option');nativeOption.value=String(chosenRate);
    nativeOption.disabled=true;nativeOption.textContent=`${t.native}: ${rateText(chosenRate,locale)}`;
    nativeOption.setAttribute?.('data-review-native-rate','');speed.appendChild(nativeOption);
   }
  }
  speed.value=String(chosenRate);
 };
 const applyChosenRate=()=>{
  if(!video||disposed)return;
  pitch();
  try{if(video.playbackRate!==chosenRate)video.playbackRate=chosenRate;}catch{/* Leave an unavailable media element usable. */}
  showRate();
 };
 const readDuration=()=>{
  const value=Number(video?.duration);
  duration=!awaitingMetadata&&Number.isFinite(value)&&value>0?value:null;
 };
 const current=()=>{
  const value=Number(video?.currentTime);
  if(awaitingMetadata)return 0;
  return Number.isFinite(value)?(duration===null?Math.max(0,value):clamp(value,duration)):0;
 };
 const draw=()=>{
  if(disposed)return;
  const now=dragging&&preview!==null&&duration!==null?clamp(preview,duration):current();
  const description=duration===null?t.unknown:t.position(clock(now),clock(duration));
  if(seek){
   seek.min='0';seek.max=duration===null?'0':String(duration);seek.step='0.1';seek.disabled=duration===null;
   if(!dragging||duration===null)seek.value=String(duration===null?0:now);
   seek.setAttribute?.('aria-valuetext',description);
  }
  if(time)time.textContent=`${clock(now)} / ${duration===null?'--:--':clock(duration)}`;
 };
 const refresh=()=>{if(disposed)return;readDuration();draw();};
 const rateChanged=()=>{
  if(disposed)return;
  const rate=Number(video?.playbackRate);
  if(Number.isFinite(rate)&&rate>0){chosenRate=rate;showRate();}
 };
 const speedChanged=()=>{
  if(disposed||!speed)return;
  const raw=String(speed.value??'').trim(),rate=raw===''?NaN:Number(raw);
  if(!Number.isFinite(rate)||!RATES.includes(rate)){showRate();return;}
  chosenRate=rate;applyChosenRate();
 };
 const freshGesture=()=>{
  if(disposed||duration===null)return false;
  needsFreshGesture=false;gesturePending=true;gestureGeneration=generation;return true;
 };
 const releasePointer=()=>{
  const id=pointerId;pointerId=null;
  if(id!==null){try{seek?.releasePointerCapture?.(id);}catch{/* Capture may already have ended. */}}
 };
 const pointerDown=event=>{
  if(!freshGesture())return;
  dragging=true;preview=current();pointerId=event.pointerId??null;
  if(pointerId!==null){try{seek?.setPointerCapture?.(pointerId);}catch{/* Document release listeners remain the fallback. */}}
 };
 const pointerEnd=event=>{
  if(disposed||!dragging)return;
  if(pointerId!==null&&event.pointerId!==undefined&&event.pointerId!==pointerId)return;
  dragging=false;preview=null;releasePointer();draw();
  // Keep the gesture pending until change: a source reset between pointerup
  // and its queued change must still invalidate the old change.
 };
 const blur=()=>{if(disposed)return;dragging=false;preview=null;releasePointer();draw();};
 const keyDown=()=>{freshGesture();}; // Native range keyboard behavior is retained.
 const seekChanged=event=>{
  if(disposed||!seek)return;
  if(duration===null||needsFreshGesture||(gesturePending&&gestureGeneration!==generation)){draw();return;}
  const raw=String(seek.value??'').trim(),value=raw===''?NaN:Number(raw);
  if(!Number.isFinite(value)){draw();return;}
  const next=clamp(value,duration);
  try{video.currentTime=next;}catch{draw();return;}
  seek.value=String(next);preview=next;
  if(event.type==='change'){dragging=false;gesturePending=false;preview=null;releasePointer();}
  draw();
 };
 const metadata=()=>{if(disposed)return;awaitingMetadata=false;readDuration();applyChosenRate();draw();};
 const playing=()=>{if(disposed)return;applyChosenRate();refresh();};
 const emptied=()=>{
  if(disposed)return;
  needsFreshGesture=needsFreshGesture||dragging||gesturePending;
  generation++;gesturePending=false;dragging=false;preview=null;releasePointer();
  awaitingMetadata=true;duration=null;draw();
 };
 function reset(){
  if(disposed)return;
  emptied();chosenRate=DEFAULT_RATE;
  if(video){try{video.defaultPlaybackRate=DEFAULT_RATE;}catch{}}
  // Cached initial markup may have loaded before binding. A real source load
  // clears readyState to 0, so its old finite duration is still ignored.
  if(Number(video?.readyState)>=1&&Number.isFinite(Number(video?.duration))&&Number(video.duration)>0){awaitingMetadata=false;readDuration();}
  applyChosenRate();draw();
 }
 function dispose(){
  if(disposed)return;
  disposed=true;dragging=false;gesturePending=false;preview=null;releasePointer();
  for(const [target,type,fn] of listeners)target.removeEventListener(type,fn);
  listeners.length=0;
 }
 listen(speed,'change',speedChanged);
 listen(seek,'input',seekChanged);listen(seek,'change',seekChanged);
 listen(seek,'pointerdown',pointerDown);listen(seek,'pointerup',pointerEnd);listen(seek,'pointercancel',pointerEnd);
 listen(seek,'lostpointercapture',pointerEnd);
 listen(seek,'blur',blur);listen(seek,'keydown',keyDown);
 if(documentTarget!==seek){listen(documentTarget,'pointerup',pointerEnd);listen(documentTarget,'pointercancel',pointerEnd);}
 listen(video,'ratechange',rateChanged);listen(video,'loadedmetadata',metadata);listen(video,'playing',playing);listen(video,'emptied',emptied);
 for(const type of ['timeupdate','durationchange','ended','seeked'])listen(video,type,refresh);
 reset();
 return {reset,dispose};
}

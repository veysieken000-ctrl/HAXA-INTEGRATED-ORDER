import {renderMedia,safeMediaUrl} from "./media.js";
import {ENV} from "./runtime-config.js";

export const H01_REVIEW_ROUTE="/review/H01-motion-visual-v01";
export const H01_VIDEO_LOCALES=Object.freeze(["tr","en","ku"]);
export const H01_DEFAULT_VIDEO_LOCALE="tr";
const videoLabels=Object.freeze({tr:"Türkçe",en:"English",ku:"Kurmancî"});
export const resolveH01VideoLocale=value=>H01_VIDEO_LOCALES.includes(value)?value:H01_DEFAULT_VIDEO_LOCALE;
export const h01DefaultCaptionLanguage=videoLocale=>videoLocale==="ku"?"off":resolveH01VideoLocale(videoLocale);
export function h01VideoLocaleFromHash(hash=""){
 const query=String(hash).split("?")[1]??"";
 return resolveH01VideoLocale(new URLSearchParams(query).get("lang"));
}
export const H01_REVIEW_METADATA=Object.freeze({
 id:"H01-motion-visual-v01",version:"locale-v01",state:"AUTHOR_REVIEW",
 sourceId:"H01",sourceVersion:"v15-r01",language:"tr",mediaLocale:"tr",
 sourceUrl:"https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/21ac9523c8156a9a9cd56f2b766c54c4eb8b3479/publications/H01/v15-r01/tr.html"
});

const copy={
 "ku": {
  "review": "Nirxandina nivîskar",
  "subtitle": "Ceribandina dîmenên tevgerî bê pêşkêşvan",
  "watch": "Ceribandinê temaşe bike",
  "captions": "Binnivîs",
  "off": "Girtî",
  "fullscreen": "Ekrana tijî",
  "exitFullscreen": "Ji ekrana tijî derkeve",
  "source": "Çavkanî",
  "note": "Baxçe û grafîkên raveker ên tevgerî.",
  "transcript": "Nivîsa axaftinê",
  "loading": "Nivîs tê barkirin…",
  "details": "Çavkanî û agahiya çêkirinê",
  "author": "Nivîskarê makaleya çavkanî: Veysi Eken.",
  "scope": "Dar, av, şopa demê û nexşeyên têkiliyan canlandırmayên raveker in.",
  "timing": "Nirxandina bilêvkirinê û hevdemiya wateyî ya deng û binnivîsan hê vekirî ye.",
  "sourceLink": "H01 v15-r01 · Çavkaniya Kurmancî ya sabît",
  "videoError": "Vîdyo niha nayê barkirin. Rûpelê nû bike û dîsa biceribîne.",
  "transcriptError": "Nivîsa axaftinê niha nayê barkirin.",
  "videoLanguage": "Zimanê vîdyoyê",
  "voicePrefix": "Deng:",
  "seconds": "çirke",
  "sourceLinkPrefix": "H01 v15-r01 · Çavkanî"
 },
 "tr": {
  "review": "Yazar incelemesi",
  "subtitle": "Sunucusuz hareketli görsel deneme",
  "watch": "Denemeyi izle",
  "captions": "Altyazı",
  "off": "Kapalı",
  "fullscreen": "Tam ekran",
  "exitFullscreen": "Tam ekrandan çık",
  "source": "Kaynak",
  "note": "Hareketli bahçe canlandırması ve grafikler.",
  "transcript": "Konuşma metni",
  "loading": "Metin yükleniyor…",
  "details": "Kaynak ve yapım bilgisi",
  "author": "Kaynak makale yazarı: Veysi Eken.",
  "scope": "Ağaçlar, su, zaman izi ve ilişki şemaları açıklayıcı canlandırmalardır.",
  "timing": "Telaffuz ve altyazıların anlamsal eşzaman incelemesi açık kalır.",
  "sourceLink": "H01 v15-r01 · Sabit Kurmancî kaynak",
  "videoError": "Video şu anda yüklenemedi. Sayfayı yenileyip yeniden deneyin.",
  "transcriptError": "Konuşma metni şu anda yüklenemedi.",
  "videoLanguage": "Video dili",
  "voicePrefix": "Ses:",
  "seconds": "saniye",
  "sourceLinkPrefix": "H01 v15-r01 · Kaynak"
 },
 "en": {
  "review": "Author review",
  "subtitle": "Presenter-free animated visual trial",
  "watch": "Watch the trial",
  "captions": "Subtitles",
  "off": "Off",
  "fullscreen": "Fullscreen",
  "exitFullscreen": "Exit fullscreen",
  "source": "Source",
  "note": "Animated garden and explanatory graphics.",
  "transcript": "Transcript",
  "loading": "Loading transcript…",
  "details": "Source and production details",
  "author": "Source article author: Veysi Eken.",
  "scope": "The trees, water, timeline and relationship diagrams are explanatory animations.",
  "timing": "Pronunciation and semantic subtitle synchronisation remain under review.",
  "sourceLink": "H01 v15-r01 · Fixed Kurmancî source",
  "videoError": "The video could not load. Refresh the page and try again.",
  "transcriptError": "The transcript could not load.",
  "videoLanguage": "Video language",
  "voicePrefix": "Narration:",
  "seconds": "seconds",
  "sourceLinkPrefix": "H01 v15-r01 · Source"
 },
 "de": {
  "review": "Autorenprüfung",
  "subtitle": "Bewegte visuelle Probe ohne Moderator",
  "watch": "Probe ansehen",
  "captions": "Untertitel",
  "off": "Aus",
  "fullscreen": "Vollbild",
  "exitFullscreen": "Vollbild beenden",
  "source": "Quelle",
  "note": "Animierter Garten und erklärende Grafiken.",
  "transcript": "Transkript",
  "loading": "Transkript wird geladen…",
  "details": "Quelle und Produktionsangaben",
  "author": "Autor des Quellartikels: Veysi Eken.",
  "scope": "Bäume, Wasser, Zeitspur und Beziehungsdiagramme sind erklärende Animationen.",
  "timing": "Aussprache und semantische Untertitelsynchronisation werden noch geprüft.",
  "sourceLink": "H01 v15-r01 · Feste Kurmancî-Quelle",
  "videoError": "Das Video konnte nicht geladen werden. Laden Sie die Seite neu.",
  "transcriptError": "Das Transkript konnte nicht geladen werden.",
  "videoLanguage": "Videosprache",
  "voicePrefix": "Sprechertext:",
  "seconds": "Sekunden",
  "sourceLinkPrefix": "H01 v15-r01 · Quelle"
 }
};
const labels={en:"English",tr:"Türkçe"};
const words=locale=>copy[locale]??copy.ku;
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Review visibility is separate from hosting authentication and catalog admission.
export const h01ReviewAllowed=config=>config?.env===ENV.STAGING&&config?.enableH01Review===true;
export function h01ReviewContract(config,requestedLocale=H01_DEFAULT_VIDEO_LOCALE){
 if(!h01ReviewAllowed(config))return null;
 const value=safeMediaUrl(config.h01ReviewAssetBase??"./review-assets/H01/");
 if(!value||/^http:/i.test(value)||/[?#]/.test(value))return null;
 const videoLocale=resolveH01VideoLocale(requestedLocale),base=(value.endsWith("/")?value:value+"/")+videoLocale+"/";
 const captionDefault=h01DefaultCaptionLanguage(videoLocale);
 const representation=Object.freeze({
  ...H01_REVIEW_METADATA,id:H01_REVIEW_METADATA.id+":"+videoLocale,version:videoLocale+"-v01",
  mediaLocale:videoLocale,language:videoLocale==="ku"?"kmr":videoLocale,title:"Hebûn · "+videoLabels[videoLocale],kind:"video",mime:"video/mp4",
  sourceUrl:H01_REVIEW_METADATA.sourceUrl.replace("/tr.html","/"+videoLocale+".html"),
  src:base+"H01-Hebun-"+videoLocale+"-v01.mp4",poster:base+"poster.webp",
  captions:Object.freeze(["en","tr"].map(language=>Object.freeze({src:base+"captions."+language+".vtt",srclang:language,label:labels[language],default:language===captionDefault})))
 });
 return Object.freeze({state:"AUTHOR_REVIEW",mediaLocale:videoLocale,captionDefault,representation,captionDataUrl:base+"captions.json"});
}

export function renderH01ReviewCard(config,{locale="ku"}={}){
 const contract=h01ReviewContract(config);if(!contract)return "";
 const tx=words(locale);
 return `<section class="h01-review-feature" aria-label="${esc(tx.review)}"><a class="h01-review-card" href="#${H01_REVIEW_ROUTE}?lang=tr"><img src="${esc(contract.representation.poster)}" alt="" width="1280" height="720"><div><p class="h01-review-badge">${esc(tx.review)}</p><h2>H01 · Hebûn</h2><p>${esc(tx.subtitle)}</p><p class="h01-review-meta">Türkçe · English · Kurmancî</p><span class="h01-review-cta">${esc(tx.watch)}</span></div></a></section>`;
}
export function renderH01Review(config,{locale="ku",videoLocale=h01VideoLocaleFromHash(globalThis.location?.hash)}={}){
 const contract=h01ReviewContract(config,videoLocale);if(!contract)return "";
 const tx=words(locale),name=videoLabels[contract.mediaLocale];
 const player=renderMedia(contract.representation,{demo:false,locale}).replace("<video ",`<video playsinline lang="${contract.representation.language}" aria-label="Hebûn · ${esc(name)}" `);
 return `<section class="page h01-review" data-h01-review data-review-state="AUTHOR_REVIEW" data-review-id="${H01_REVIEW_METADATA.id}" data-review-version="${contract.representation.version}" data-video-locale="${contract.mediaLocale}">
 <header class="h01-review-heading"><p class="h01-review-badge">${esc(tx.review)}</p><h1 data-h01-title>Hebûn · ${esc(name)}</h1><p>${esc(tx.subtitle)}</p><p class="h01-review-meta"><span data-h01-duration hidden></span><span data-h01-voice>${esc(tx.voicePrefix)} ${esc(name)}</span></p></header>
 <section class="h01-review-player" data-h01-player aria-label="Hebûn · ${esc(name)}"><div class="h01-review-frame">${player}</div>
 <div class="h01-review-caption" data-h01-fallback role="region" aria-label="${esc(tx.captions)}" aria-live="off" hidden><span data-h01-caption-text></span></div>
 <div class="h01-review-toolbar"><label>${esc(tx.videoLanguage)} <select data-h01-video-language aria-label="${esc(tx.videoLanguage)}">${H01_VIDEO_LOCALES.map(language=>`<option value="${language}"${language===contract.mediaLocale?" selected":""}>${videoLabels[language]}</option>`).join("")}</select></label><label>${esc(tx.captions)} <select data-h01-language aria-label="${esc(tx.captions)}">${["en","tr","off"].map(language=>`<option value="${language}"${language===contract.captionDefault?" selected":""}>${language==="off"?esc(tx.off):labels[language]}</option>`).join("")}</select></label><button type="button" data-h01-fullscreen aria-pressed="false">${esc(tx.fullscreen)}</button></div>
 <p class="h01-review-error" data-h01-error role="status" hidden></p></section>
 <p class="h01-review-source"><span>${esc(tx.source)}</span> Veysi Eken · H01 v15-r01</p><p class="h01-review-note">${esc(tx.note)}</p>
 <details><summary>${esc(tx.transcript)} <span data-h01-transcript-language>${videoLabels[contract.mediaLocale]}</span></summary><div class="h01-review-transcript" data-h01-transcript lang="${contract.representation.language}"><p>${esc(tx.loading)}</p></div></details>
 <details><summary>${esc(tx.details)}</summary><div class="h01-review-details"><p>${esc(tx.author)}</p><p>${esc(tx.scope)}</p><p>${esc(tx.timing)}</p><a data-h01-source-link href="${contract.representation.sourceUrl}" target="_blank" rel="noopener noreferrer">${esc(tx.sourceLinkPrefix)} · ${esc(name)}</a></div></details>
 </section>`;
}

export function bindH01Review(root,{config,locale="ku",videoLocale,fetcher=globalThis.fetch,scope=globalThis}={}){
 const host=root?.querySelector?.("[data-h01-review]");
 const video=host?.querySelector?.("video.media-player");
 const requested=videoLocale??host?.getAttribute?.("data-video-locale")??h01VideoLocaleFromHash(scope.location?.hash);
 let contract=h01ReviewContract(config,requested);
 if(!contract||!host||!video)return()=>{};
 const tx=words(locale),doc=host.ownerDocument??scope.document;
 const shell=host.querySelector("[data-h01-player]"),select=host.querySelector("[data-h01-language]"),videoSelect=host.querySelector("[data-h01-video-language]");
 const full=host.querySelector("[data-h01-fullscreen]"),fallback=host.querySelector("[data-h01-fallback]"),fallbackText=host.querySelector("[data-h01-caption-text]");
 const transcript=host.querySelector("[data-h01-transcript]"),transcriptLanguage=host.querySelector("[data-h01-transcript-language]"),error=host.querySelector("[data-h01-error]");
 const title=host.querySelector("[data-h01-title]"),voice=host.querySelector("[data-h01-voice]"),duration=host.querySelector("[data-h01-duration]"),sourceLink=host.querySelector("[data-h01-source-link]");
 if(!shell||!select||!videoSelect||!full||!fallback||!fallbackText||!transcript||!transcriptLanguage||!error)return()=>{};
 const raf=scope.requestAnimationFrame?.bind(scope)??(fn=>scope.setTimeout(fn,16)),caf=scope.cancelAnimationFrame?.bind(scope)??scope.clearTimeout?.bind(scope);
 const disposers=[],trackDisposers=[];let elements=Array.from(video.querySelectorAll("track")),readyTracks=new Set();
 let language=contract.captionDefault,data=null,frame=null,applying=false,disposed=false,captionFetchFailed=false,requestAbort=null,generation=0;
 const listen=(target,event,fn,list=disposers)=>{if(!target?.addEventListener)return;target.addEventListener(event,fn);list.push(()=>target.removeEventListener(event,fn));};
 const fullscreen=()=>[shell,video].includes(doc?.fullscreenElement)||[shell,video].includes(doc?.webkitFullscreenElement)||Boolean(video.webkitDisplayingFullscreen);
 const current=token=>!disposed&&token===generation;
 function stopTick(){if(frame!==null)caf?.(frame);frame=null}
 function disableTracks(){for(const track of Array.from(video.textTracks??[])){try{track.mode="disabled"}catch{}}}
 function nativeReady(){const element=elements.find(t=>t.srclang===language);try{return Boolean(readyTracks.has(element)&&element?.readyState===2&&element.track?.mode==="showing"&&element.track.cues?.length)}catch{return false}}
 function caption(){
  if(disposed)return;
  if(language==="off"||nativeReady()){fallback.hidden=true;fallbackText.textContent="";return}
  const cue=data?.segments.find(c=>video.currentTime>=c.start&&video.currentTime<c.end),text=cue?.[language]??"";
  if(fallbackText.textContent!==text)fallbackText.textContent=text;
  fallback.lang=language;fallback.hidden=!text;
 }
 function tick(){if(disposed)return;caption();frame=!video.paused&&!video.ended?raf(tick):null}
 function transcriptView(){
  if(disposed)return;
  transcriptLanguage.textContent=videoLabels[contract.mediaLocale];transcript.lang=contract.representation.language;transcript.setAttribute("data-video-locale",contract.mediaLocale);
  if(!data){const p=doc.createElement("p");p.textContent=tx.loading;transcript.replaceChildren(p);return}
  const fragment=doc.createDocumentFragment();
  for(const cue of data.segments){const p=doc.createElement("p");p.textContent=cue[contract.mediaLocale];fragment.appendChild(p)}
  transcript.replaceChildren(fragment);
 }
 function modes(){
  if(disposed)return;
  applying=true;const managed=elements.map(t=>t.track);
  for(const track of Array.from(video.textTracks??[])){if(!managed.includes(track)&&track.mode!=="disabled")track.mode="disabled"}
  for(const element of elements){try{const show=(fullscreen()||captionFetchFailed)&&readyTracks.has(element);const mode=element.srclang===language?(show?"showing":"hidden"):"disabled";if(element.track.mode!==mode)element.track.mode=mode}catch{}}
  applying=false;caption();
 }
 function choose(value){language=value==="tr"||value==="off"?value:"en";select.value=language;modes()}
 function nativeChange(){
  if(disposed||applying)return;
  // Embedded MP4 defaults must never override the new video's caption default.
  const managed=elements.map(t=>t.track);for(const t of Array.from(video.textTracks??[]))if(!managed.includes(t)&&t.mode!=="disabled")t.mode="disabled";
  const showing=elements.find(t=>t.track?.mode==="showing");
  if(showing&&labels[showing.srclang]){language=showing.srclang;select.value=language;modes()}
  else if(elements.every(t=>!t.track||t.track.mode==="disabled")){language="off";select.value="off"}
  caption();
 }
 function fullscreenChange(){if(disposed)return;const active=fullscreen();full.setAttribute("aria-pressed",String(active));full.textContent=active?tx.exitFullscreen:tx.fullscreen;modes()}
 async function toggleFullscreen(){try{if(fullscreen()){if(doc.exitFullscreen)await doc.exitFullscreen();else doc.webkitExitFullscreen?.()}else if(shell.requestFullscreen)await shell.requestFullscreen();else if(shell.webkitRequestFullscreen)shell.webkitRequestFullscreen();else if(video.webkitEnterFullscreen){modes();video.webkitEnterFullscreen()}}catch{}}
 function updateIdentity(){
  const rep=contract.representation,name=videoLabels[contract.mediaLocale];
  fallback.setAttribute("data-video-locale",contract.mediaLocale);host.setAttribute("data-video-locale",contract.mediaLocale);host.setAttribute("data-review-version",rep.version);videoSelect.value=contract.mediaLocale;
  video.setAttribute("lang",rep.language);video.setAttribute("aria-label",rep.title);video.setAttribute("poster",rep.poster);shell.setAttribute("aria-label",rep.title);
  if(title)title.textContent=rep.title;if(voice)voice.textContent=tx.voicePrefix+" "+name;
  if(duration){duration.textContent="";duration.hidden=true}
  if(sourceLink){sourceLink.setAttribute("href",rep.sourceUrl);sourceLink.textContent=tx.sourceLinkPrefix+" · "+name}
 }
 function attachTracks(initial,token){
  for(const dispose of trackDisposers.splice(0))dispose();readyTracks=new Set();
  if(!initial){for(const element of elements)element.remove();elements=[]}
  for(let i=0;i<contract.representation.captions.length;i++){
   const item=contract.representation.captions[i];let element=elements[i];const fresh=!element;
   if(fresh){element=doc.createElement("track");elements.push(element)}
   const same=element.getAttribute?.("src")===item.src;
   element.setAttribute("kind","captions");element.setAttribute("src",item.src);element.srclang=item.srclang;element.label=item.label;element.default=item.default;
   if(initial&&same&&element.readyState===2)readyTracks.add(element);
   listen(element,"load",()=>{if(current(token)&&elements.includes(element)){readyTracks.add(element);modes()}},trackDisposers);
   listen(element,"error",()=>{if(current(token)){readyTracks.delete(element);caption()}},trackDisposers);
   if(fresh)video.appendChild(element);
  }
 }
 function validData(value){
  const declared=value?.mediaLocale??value?.narrationLanguage;
  const mediaLanguage=declared==="kmr"||declared==="kur"?"ku":declared;
  if(declared&&mediaLanguage!==contract.mediaLocale)return false;
  if(!Array.isArray(value?.segments)||value.segments.length!==10)return false;
  let lastEnd=0;
  for(const c of value.segments){if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<lastEnd||c.end<=c.start||typeof c.en!=="string"||!c.en.trim()||typeof c.tr!=="string"||!c.tr.trim()||typeof c[contract.mediaLocale]!=="string"||!c[contract.mediaLocale].trim())return false;lastEnd=c.end}
  const end=value.audioDurationSeconds??value.durationSeconds;
  return end===undefined||(Number.isFinite(end)&&end>0&&lastEnd<=end+.05);
 }
 function fetchCaptions(token){
  if(typeof fetcher!=="function")return;
  const url=contract.captionDataUrl,signal=requestAbort.signal;
  Promise.resolve().then(()=>fetcher(url,{signal})).then(response=>{if(!response.ok)throw new Error("Caption file unavailable");return response.json()}).then(value=>{
   if(!current(token))return;
   if(!validData(value))throw new Error("Invalid caption data");data=value;transcriptView();caption();
  }).catch(()=>{if(!current(token))return;captionFetchFailed=true;modes();const p=doc.createElement("p");p.textContent=tx.transcriptError;transcript.replaceChildren(p)});
 }
 function switchVideo(value,{initial=false}={}){
  const next=h01ReviewContract(config,value);if(!next||disposed||(!initial&&next.mediaLocale===contract.mediaLocale))return;
  requestAbort?.abort();requestAbort=new AbortController();const token=++generation;disableTracks();stopTick();
  if(!initial){try{video.pause();video.currentTime=0}catch{}}
  data=null;captionFetchFailed=false;fallback.hidden=true;fallbackText.textContent="";error.hidden=true;contract=next;
  language=next.captionDefault;
  updateIdentity();transcriptView();attachTracks(initial,token);
  let source=Array.from(video.querySelectorAll("source"))[0];if(!source){source=doc.createElement("source");video.appendChild(source)}
  video.removeAttribute("src");source.setAttribute("src",next.representation.src);source.setAttribute("type","video/mp4");
  select.value=language;modes();
  if(!initial){try{video.load()}catch{};try{scope.history?.replaceState?.(null,"","#"+H01_REVIEW_ROUTE+"?lang="+next.mediaLocale)}catch{}}
  fetchCaptions(token);
 }
 listen(select,"change",()=>choose(select.value));listen(videoSelect,"change",()=>switchVideo(videoSelect.value));listen(full,"click",toggleFullscreen);
 listen(video.textTracks,"change",nativeChange);listen(video.textTracks,"addtrack",modes);
 listen(video,"loadedmetadata",()=>{if(duration&&Number.isFinite(video.duration)&&video.duration>0){duration.textContent=Math.round(video.duration)+" "+tx.seconds;duration.hidden=false}modes()});listen(video,"canplay",modes);
 for(const event of ["timeupdate","seeking","seeked","pause","ended"])listen(video,event,caption);
 listen(video,"play",()=>{if(frame===null)frame=raf(tick)});listen(video,"pause",stopTick);
 listen(video,"error",()=>{error.textContent=tx.videoError;error.hidden=false});listen(video,"loadeddata",()=>{error.hidden=true});
 listen(doc,"fullscreenchange",fullscreenChange);listen(doc,"webkitfullscreenchange",fullscreenChange);listen(video,"webkitbeginfullscreen",fullscreenChange);listen(video,"webkitendfullscreen",fullscreenChange);
 switchVideo(contract.mediaLocale,{initial:true});
 return()=>{
  if(disposed)return;disposed=true;requestAbort?.abort();stopTick();
  for(const dispose of [...trackDisposers.splice(0),...disposers.splice(0)])dispose();
  try{video.pause()}catch{};disableTracks();
  if(fullscreen()){try{Promise.resolve(doc.exitFullscreen?.()??doc.webkitExitFullscreen?.()).catch(()=>{})}catch{}}
  video.removeAttribute("src");for(const source of video.querySelectorAll("source"))source.removeAttribute("src");for(const element of elements)element.removeAttribute("src");
  try{video.load()}catch{}
 };
}

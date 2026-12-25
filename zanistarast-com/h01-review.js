import {renderMedia,safeMediaUrl} from "./media.js";
import {ENV} from "./runtime-config.js";

export const H01_REVIEW_ROUTE="/review/H01-motion-visual-v01";
export const H01_REVIEW_METADATA=Object.freeze({
 id:"H01-motion-visual-v01",version:"r03",state:"AUTHOR_REVIEW",
 sourceId:"H01",sourceVersion:"v15-r01",language:"kmr",durationSeconds:84,
 sha256:"65c467fb6d89d01904d01241709e566fce32e502cb2ed0ea22f20258ba63e2cd",
 sizeBytes:4599664,
 sourceUrl:"https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/21ac9523c8156a9a9cd56f2b766c54c4eb8b3479/publications/H01/v15-r01/ku.html"
});

const copy={
 ku:{review:"Nirxandina nivîskar",subtitle:"Ceribandina dîmenên tevgerî bê pêşkêşvan",watch:"Ceribandinê temaşe bike",duration:"84 çirke",voice:"Deng: Kurmancî",captions:"Binnivîs",off:"Girtî",fullscreen:"Ekrana tijî",exitFullscreen:"Ji ekrana tijî derkeve",source:"Çavkanî",note:"Canlandırmaya baxçeyê û grafîkên tevgerî · dengê derve yê Kurmancî.",transcript:"Nivîsa axaftinê",loading:"Nivîs tê barkirin…",details:"Çavkanî û agahiya çêkirinê",author:"Nivîskarê makaleya çavkanî: Veysi Eken.",scope:"Dar, av, şopa demê û nexşeyên têkiliyan canlandırmayên raveker in.",timing:"Nirxandina bilêvkirinê û hevdemiya wateyî ya deng û binnivîsan hê vekirî ye.",sourceLink:"H01 v15-r01 · Çavkaniya Kurmancî ya sabît",videoError:"Vîdyo niha nayê barkirin. Rûpelê nû bike û dîsa biceribîne.",transcriptError:"Nivîsa axaftinê niha nayê barkirin.",videoLabel:"Hebûn, ceribandina dîmenên tevgerî bi dengê Kurmancî"},
 tr:{review:"Yazar incelemesi",subtitle:"Sunucusuz hareketli görsel deneme",watch:"Denemeyi izle",duration:"84 saniye",voice:"Ses: Kurmancî",captions:"Altyazı",off:"Kapalı",fullscreen:"Tam ekran",exitFullscreen:"Tam ekrandan çık",source:"Kaynak",note:"Hareketli bahçe canlandırması ve grafikler · Kurmancî dış ses.",transcript:"Konuşma metni",loading:"Metin yükleniyor…",details:"Kaynak ve yapım bilgisi",author:"Kaynak makale yazarı: Veysi Eken.",scope:"Ağaçlar, su, zaman izi ve ilişki şemaları açıklayıcı canlandırmalardır.",timing:"Telaffuz ve altyazıların anlamsal eşzaman incelemesi açık kalır.",sourceLink:"H01 v15-r01 · Sabit Kurmancî kaynak",videoError:"Video şu anda yüklenemedi. Sayfayı yenileyip yeniden deneyin.",transcriptError:"Konuşma metni şu anda yüklenemedi.",videoLabel:"Hebûn, Kurmancî dış sesli hareketli görsel deneme"},
 en:{review:"Author review",subtitle:"Presenter-free animated visual trial",watch:"Watch the trial",duration:"84 seconds",voice:"Narration: Kurmancî",captions:"Subtitles",off:"Off",fullscreen:"Fullscreen",exitFullscreen:"Exit fullscreen",source:"Source",note:"Animated garden and explanatory graphics · Kurmancî narration.",transcript:"Transcript",loading:"Loading transcript…",details:"Source and production details",author:"Source article author: Veysi Eken.",scope:"The trees, water, timeline and relationship diagrams are explanatory animations.",timing:"Pronunciation and semantic subtitle synchronisation remain under review.",sourceLink:"H01 v15-r01 · Fixed Kurmancî source",videoError:"The video could not load. Refresh the page and try again.",transcriptError:"The transcript could not load.",videoLabel:"Hebûn, animated visual trial with Kurmancî narration"},
 de:{review:"Autorenprüfung",subtitle:"Bewegte visuelle Probe ohne Moderator",watch:"Probe ansehen",duration:"84 Sekunden",voice:"Sprechertext: Kurmancî",captions:"Untertitel",off:"Aus",fullscreen:"Vollbild",exitFullscreen:"Vollbild beenden",source:"Quelle",note:"Animierter Garten und erklärende Grafiken · Kurmancî-Sprechertext.",transcript:"Transkript",loading:"Transkript wird geladen…",details:"Quelle und Produktionsangaben",author:"Autor des Quellartikels: Veysi Eken.",scope:"Bäume, Wasser, Zeitspur und Beziehungsdiagramme sind erklärende Animationen.",timing:"Aussprache und semantische Untertitelsynchronisation werden noch geprüft.",sourceLink:"H01 v15-r01 · Feste Kurmancî-Quelle",videoError:"Das Video konnte nicht geladen werden. Laden Sie die Seite neu.",transcriptError:"Das Transkript konnte nicht geladen werden.",videoLabel:"Hebûn, bewegte visuelle Probe mit Kurmancî-Sprechertext"}
};
const labels={en:"English",tr:"Türkçe"};
const words=locale=>copy[locale]??copy.ku;
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// This is an author-review surface, not authentication or public admission.
// The hosting audience must independently be verified as owner-private.
export const h01ReviewAllowed=config=>config?.env===ENV.STAGING&&config?.enableH01Review===true;

export function h01ReviewContract(config){
 if(!h01ReviewAllowed(config))return null;
 const value=safeMediaUrl(config.h01ReviewAssetBase??"./review-assets/H01/");
 if(!value||/^http:/i.test(value)||/[?#]/.test(value))return null;
 const base=value.endsWith("/")?value:value+"/";
 const representation=Object.freeze({
  ...H01_REVIEW_METADATA,kind:"video",mime:"video/mp4",
  src:base+"H01-Hebun-Hareketli-Deneme-v01.mp4",
  poster:base+"H01-Hebun-Hareketli-Deneme-v01.webp",
  captions:Object.freeze([
   Object.freeze({src:base+"captions.en.vtt",srclang:"en",label:"English",default:true}),
   Object.freeze({src:base+"captions.tr.vtt",srclang:"tr",label:"Türkçe",default:false})
  ])
 });
 return Object.freeze({state:"AUTHOR_REVIEW",representation,captionDataUrl:base+"captions.json"});
}

export function renderH01ReviewCard(config,{locale="ku"}={}){
 const contract=h01ReviewContract(config);if(!contract)return "";
 const tx=words(locale);
 return `<section class="h01-review-feature" aria-label="${esc(tx.review)}"><a class="h01-review-card" href="#${H01_REVIEW_ROUTE}"><img src="${esc(contract.representation.poster)}" alt="" width="1280" height="720"><div><p class="h01-review-badge">${esc(tx.review)}</p><h2>H01 · Hebûn</h2><p>${esc(tx.subtitle)}</p><p class="h01-review-meta">${esc(tx.duration)} · ${esc(tx.voice)}</p><span class="h01-review-cta">${esc(tx.watch)}</span></div></a></section>`;
}

export function renderH01Review(config,{locale="ku"}={}){
 const contract=h01ReviewContract(config);if(!contract)return "";
 const tx=words(locale);
 const player=renderMedia(contract.representation,{demo:false,locale}).replace("<video ",`<video playsinline aria-label="${esc(tx.videoLabel)}" `);
 return `<section class="page h01-review" data-h01-review data-review-state="AUTHOR_REVIEW" data-review-id="${H01_REVIEW_METADATA.id}" data-review-version="r03">
 <header class="h01-review-heading"><p class="h01-review-badge">${esc(tx.review)}</p><h1>Hebûn</h1><p>${esc(tx.subtitle)}</p><p class="h01-review-meta">${esc(tx.duration)} · ${esc(tx.voice)}</p></header>
 <section class="h01-review-player" data-h01-player aria-label="${esc(tx.videoLabel)}"><div class="h01-review-frame">${player}</div>
 <div class="h01-review-caption" data-h01-fallback role="region" aria-label="${esc(tx.captions)}" aria-live="off" hidden><span data-h01-caption-text></span></div>
 <div class="h01-review-toolbar"><label>${esc(tx.captions)} <select data-h01-language aria-label="${esc(tx.captions)}"><option value="en" selected>English</option><option value="tr">Türkçe</option><option value="off">${esc(tx.off)}</option></select></label><button type="button" data-h01-fullscreen aria-pressed="false">${esc(tx.fullscreen)}</button></div>
 <p class="h01-review-error" data-h01-error role="status" hidden></p></section>
 <p class="h01-review-source"><span>${esc(tx.source)}</span> Veysi Eken · H01 v15-r01</p><p class="h01-review-note">${esc(tx.note)}</p>
 <details><summary>${esc(tx.transcript)} <span data-h01-transcript-language>English</span></summary><div class="h01-review-transcript" data-h01-transcript lang="en"><p>${esc(tx.loading)}</p></div></details>
 <details><summary>${esc(tx.details)}</summary><div class="h01-review-details"><p>${esc(tx.author)}</p><p>${esc(tx.scope)}</p><p>${esc(tx.timing)}</p><a href="${H01_REVIEW_METADATA.sourceUrl}" target="_blank" rel="noopener noreferrer">${esc(tx.sourceLink)}</a></div></details>
 </section>`;
}

export function bindH01Review(root,{config,locale="ku",fetcher=globalThis.fetch,scope=globalThis}={}){
 const contract=h01ReviewContract(config);
 const host=root?.querySelector?.("[data-h01-review]");
 const video=host?.querySelector?.("video.media-player");
 if(!contract||!host||!video)return()=>{};
 const tx=words(locale),doc=host.ownerDocument??scope.document;
 const shell=host.querySelector("[data-h01-player]");
 const select=host.querySelector("[data-h01-language]");
 const full=host.querySelector("[data-h01-fullscreen]");
 const fallback=host.querySelector("[data-h01-fallback]");
 const fallbackText=host.querySelector("[data-h01-caption-text]");
 const transcript=host.querySelector("[data-h01-transcript]");
 const transcriptLanguage=host.querySelector("[data-h01-transcript-language]");
 const error=host.querySelector("[data-h01-error]");
 const elements=Array.from(video.querySelectorAll("track")),disposers=[];
 const abort=new AbortController();
 const raf=scope.requestAnimationFrame?.bind(scope)??(fn=>scope.setTimeout(fn,16));
 const caf=scope.cancelAnimationFrame?.bind(scope)??scope.clearTimeout?.bind(scope);
 let language="en",textLanguage="en",data=null,frame=null,applying=false,disposed=false,captionFetchFailed=false;
 const on=(target,event,fn)=>{if(!target?.addEventListener)return;target.addEventListener(event,fn);disposers.push(()=>target.removeEventListener(event,fn));};
 const fullscreen=()=>[shell,video].includes(doc?.fullscreenElement)||[shell,video].includes(doc?.webkitFullscreenElement)||Boolean(video.webkitDisplayingFullscreen);
 function nativeReady(){const element=elements.find(t=>t.srclang===language);try{return Boolean(element?.readyState===2&&element.track?.mode==="showing"&&element.track.cues?.length)}catch{return false}}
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
  transcriptLanguage.textContent=labels[textLanguage];transcript.lang=textLanguage;
  if(!data)return;
  const fragment=doc.createDocumentFragment();
  for(const cue of data.segments){const p=doc.createElement("p");p.textContent=cue[textLanguage];fragment.appendChild(p)}
  transcript.replaceChildren(fragment);
 }
 function modes(){
  if(disposed)return;
  applying=true;
  const managed=elements.map(t=>t.track);
  for(const track of Array.from(video.textTracks??[])){if(!managed.includes(track)&&track.mode!=="disabled")track.mode="disabled"}
  for(const element of elements){try{const mode=element.srclang===language?(fullscreen()||captionFetchFailed?"showing":"hidden"):"disabled";if(element.track.mode!==mode)element.track.mode=mode}catch{/* JSON fallback remains available. */}}
  applying=false;caption();
 }
 function choose(value){language=value==="tr"||value==="off"?value:"en";select.value=language;if(language!=="off")textLanguage=language;modes();transcriptView()}
 function nativeChange(){
  if(disposed||applying)return;
  const managed=elements.map(t=>t.track);
  const embedded=Array.from(video.textTracks??[]).find(t=>!managed.includes(t)&&t.mode==="showing");
  if(embedded){choose(({en:"en",eng:"en",tr:"tr",tur:"tr"})[embedded.language]??language);return}
  const showing=elements.find(t=>t.track?.mode==="showing");
  if(showing&&labels[showing.srclang]){language=showing.srclang;textLanguage=language;select.value=language;transcriptView()}
  else if(elements.every(t=>!t.track||t.track.mode==="disabled")){language="off";select.value="off"}
  caption();
 }
 function fullscreenChange(){if(disposed)return;const active=fullscreen();full.setAttribute("aria-pressed",String(active));full.textContent=active?tx.exitFullscreen:tx.fullscreen;modes()}
 async function toggleFullscreen(){
  try{if(fullscreen()){if(doc.exitFullscreen)await doc.exitFullscreen();else doc.webkitExitFullscreen?.()}
   else if(shell.requestFullscreen)await shell.requestFullscreen();
   else if(shell.webkitRequestFullscreen)shell.webkitRequestFullscreen();
   else if(video.webkitEnterFullscreen){modes();video.webkitEnterFullscreen()}
  }catch{/* Native video controls remain available. */}
 }
 on(select,"change",()=>choose(select.value));on(full,"click",toggleFullscreen);
 for(const element of elements){on(element,"load",modes);on(element,"error",caption)}
 on(video.textTracks,"change",nativeChange);on(video.textTracks,"addtrack",modes);
 for(const event of ["loadedmetadata","canplay"])on(video,event,modes);
 for(const event of ["timeupdate","seeking","seeked","pause","ended"])on(video,event,caption);
 on(video,"play",()=>{if(frame===null)frame=raf(tick)});
 on(video,"pause",()=>{if(frame!==null)caf?.(frame);frame=null});
 on(video,"error",()=>{error.textContent=tx.videoError;error.hidden=false});
 on(video,"loadeddata",()=>{error.hidden=true});
 on(doc,"fullscreenchange",fullscreenChange);on(doc,"webkitfullscreenchange",fullscreenChange);
 on(video,"webkitbeginfullscreen",fullscreenChange);on(video,"webkitendfullscreen",fullscreenChange);
 if(typeof fetcher==="function")Promise.resolve().then(()=>fetcher(contract.captionDataUrl,{signal:abort.signal})).then(response=>{if(!response.ok)throw new Error("Caption file unavailable");return response.json()}).then(value=>{
  if(disposed)return;
  if(!Array.isArray(value?.segments)||value.segments.length!==10||value.segments.some(c=>!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.end<=c.start||typeof c.en!=="string"||typeof c.tr!=="string"))throw new Error("Invalid caption data");
  data=value;transcriptView();caption();
 }).catch(()=>{if(disposed)return;captionFetchFailed=true;modes();const p=doc.createElement("p");p.textContent=tx.transcriptError;transcript.replaceChildren(p)});
 choose("en");
 return()=>{
  if(disposed)return;disposed=true;abort.abort();
  for(const dispose of disposers)dispose();
  if(frame!==null)caf?.(frame);frame=null;
  try{video.pause()}catch{}
  for(const element of elements){try{element.track.mode="disabled"}catch{}}
  if(fullscreen()){try{Promise.resolve(doc.exitFullscreen?.()??doc.webkitExitFullscreen?.()).catch(()=>{})}catch{}}
  video.removeAttribute?.("src");for(const source of video.querySelectorAll("source"))source.removeAttribute("src");
  try{video.load()}catch{}
 };
}

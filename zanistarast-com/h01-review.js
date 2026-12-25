import {renderMedia,safeMediaUrl} from "./media.js";
import {ENV} from "./runtime-config.js";

export const H01_REVIEW_ROUTE="/review/H01-motion-visual-v01";
export const H01_VIDEO_LOCALES=Object.freeze(["tr","en","ku"]);
export const H01_DEFAULT_VIDEO_LOCALE="tr";
export const H01_DEFAULT_PLAYBACK_RATE=1.25;
export const H01_DISPLAY_AUTHOR="Veysi yê MALA SAF";
export const H01_TITLES=Object.freeze({tr:"Hebûn Ontolojisi",en:"Hebûn Ontology",ku:"Ontolojiya Hebûnê",de:"Hebûn-Ontologie"});
const videoLabels=Object.freeze({tr:"Türkçe",en:"English",ku:"Kurmancî"});
export const resolveH01VideoLocale=value=>H01_VIDEO_LOCALES.includes(value)?value:H01_DEFAULT_VIDEO_LOCALE;
export function h01VideoLocaleFromHash(hash=""){
 return resolveH01VideoLocale(new URLSearchParams(String(hash).split("?")[1]??"").get("lang"));
}
export const H01_REVIEW_METADATA=Object.freeze({
 id:"H01-motion-visual-v01",version:"locale-v04",state:"AUTHOR_REVIEW",
 displayAuthor:H01_DISPLAY_AUTHOR,durationSeconds:114,sourceId:"H01",sourceVersion:"v15-r01",language:"tr",mediaLocale:"tr",
 sourceUrl:"https://github.com/veysieken000-ctrl/zanistarast-ai-native-model/blob/21ac9523c8156a9a9cd56f2b766c54c4eb8b3479/publications/H01/v15-r01/tr.html"
});
const copy={
 "ku": {
  "title": H01_TITLES.ku,
  "review": "Nirxandina nivîskar",
  "subtitle": "B01 · Montaja hilberîna beşa yekem",
  "watch": "Ceribandinê temaşe bike",
  "source": "Çavkanî",
  "note": "Baxçe û grafîkên raveker ên tevgerî.",
  "transcript": "Nivîsa axaftinê",
  "loading": "Nivîs tê barkirin…",
  "details": "Çavkanî û agahiya çêkirinê",
  "author": "Nivîskar: "+H01_DISPLAY_AUTHOR+".",
  "scope": "Dar, av, şopa demê û nexşeyên têkiliyan canlandırmayên raveker in.",
  "timing": "Nirxandina bilêvkirin û vegotinê hê vekirî ye.",
  "sourceLink": "H01 v15-r01 · Çavkaniya Kurmancî ya sabît",
  "videoError": "Vîdyo niha nayê barkirin. Rûpelê nû bike û dîsa biceribîne.",
  "transcriptError": "Nivîsa axaftinê niha nayê barkirin.",
  "videoLanguage": "Zimanê vîdyoyê",
  "voicePrefix": "Deng:",
  "seconds": "çirke",
  "sourceLinkPrefix": "H01 v15-r01 · Çavkanî"
 },
 "tr": {
  "title": H01_TITLES.tr,
  "review": "Yazar incelemesi",
  "subtitle": "B01 · İlk bölümün üretim kurgusu",
  "watch": "Denemeyi izle",
  "source": "Kaynak",
  "note": "Hareketli bahçe canlandırması ve grafikler.",
  "transcript": "Konuşma metni",
  "loading": "Metin yükleniyor…",
  "details": "Kaynak ve yapım bilgisi",
  "author": "Yazar: "+H01_DISPLAY_AUTHOR+".",
  "scope": "Ağaçlar, su, zaman izi ve ilişki şemaları açıklayıcı canlandırmalardır.",
  "timing": "Telaffuz ve anlatımın son incelemesi açık kalır.",
  "sourceLink": "H01 v15-r01 · Sabit Kurmancî kaynak",
  "videoError": "Video şu anda yüklenemedi. Sayfayı yenileyip yeniden deneyin.",
  "transcriptError": "Konuşma metni şu anda yüklenemedi.",
  "videoLanguage": "Video dili",
  "voicePrefix": "Ses:",
  "seconds": "saniye",
  "sourceLinkPrefix": "H01 v15-r01 · Kaynak"
 },
 "en": {
  "title": H01_TITLES.en,
  "review": "Author review",
  "subtitle": "B01 · Production cut of the first section",
  "watch": "Watch the trial",
  "source": "Source",
  "note": "Animated garden and explanatory graphics.",
  "transcript": "Transcript",
  "loading": "Loading transcript…",
  "details": "Source and production details",
  "author": "Author: "+H01_DISPLAY_AUTHOR+".",
  "scope": "The trees, water, timeline and relationship diagrams are explanatory animations.",
  "timing": "Pronunciation and narration remain under review.",
  "sourceLink": "H01 v15-r01 · Fixed Kurmancî source",
  "videoError": "The video could not load. Refresh the page and try again.",
  "transcriptError": "The transcript could not load.",
  "videoLanguage": "Video language",
  "voicePrefix": "Narration:",
  "seconds": "seconds",
  "sourceLinkPrefix": "H01 v15-r01 · Source"
 },
 "de": {
  "title": H01_TITLES.de,
  "review": "Autorenprüfung",
  "subtitle": "B01 · Produktionsschnitt des ersten Abschnitts",
  "watch": "Probe ansehen",
  "source": "Quelle",
  "note": "Animierter Garten und erklärende Grafiken.",
  "transcript": "Transkript",
  "loading": "Transkript wird geladen…",
  "details": "Quelle und Produktionsangaben",
  "author": "Autor: "+H01_DISPLAY_AUTHOR+".",
  "scope": "Bäume, Wasser, Zeitspur und Beziehungsdiagramme sind erklärende Animationen.",
  "timing": "Aussprache und Sprechertext werden noch geprüft.",
  "sourceLink": "H01 v15-r01 · Feste Kurmancî-Quelle",
  "videoError": "Das Video konnte nicht geladen werden. Laden Sie die Seite neu.",
  "transcriptError": "Das Transkript konnte nicht geladen werden.",
  "videoLanguage": "Videosprache",
  "voicePrefix": "Sprechertext:",
  "seconds": "Sekunden",
  "sourceLinkPrefix": "H01 v15-r01 · Quelle"
 }
};
const words=locale=>copy[locale]??copy.ku;
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Review visibility is separate from hosting authentication and catalog admission.
export const h01ReviewAllowed=config=>config?.env===ENV.STAGING&&config?.enableH01Review===true;
export function h01ReviewContract(config,requestedLocale=H01_DEFAULT_VIDEO_LOCALE){
 if(!h01ReviewAllowed(config))return null;
 const value=safeMediaUrl(config.h01ReviewAssetBase??"./review-assets/H01/");
 if(!value||/^http:/i.test(value)||/[?#]/.test(value))return null;
 const videoLocale=resolveH01VideoLocale(requestedLocale),base=(value.endsWith("/")?value:value+"/")+videoLocale+"/";
 const representation=Object.freeze({
  ...H01_REVIEW_METADATA,id:H01_REVIEW_METADATA.id+":"+videoLocale,version:videoLocale+"-v04",mediaLocale:videoLocale,language:videoLocale==="ku"?"kmr":videoLocale,
  title:H01_TITLES[videoLocale],kind:"video",mime:"video/mp4",sourceUrl:H01_REVIEW_METADATA.sourceUrl.replace("/tr.html","/"+videoLocale+".html"),
  src:base+"H01-Hebun-"+videoLocale+"-v04.mp4",poster:base+"poster.webp",captions:Object.freeze([])
 });
 // The legacy JSON filename carries the same-language transcript only.
 return Object.freeze({state:"AUTHOR_REVIEW",mediaLocale:videoLocale,representation,transcriptDataUrl:base+"captions.json"});
}
export function renderH01ReviewCard(config,{locale="ku"}={}){
 const contract=h01ReviewContract(config);if(!contract)return "";const tx=words(locale);
 return `<section class="h01-review-feature" aria-label="${esc(tx.review)}"><a class="h01-review-card" href="#${H01_REVIEW_ROUTE}?lang=tr"><img src="${esc(contract.representation.poster)}" alt="" width="1280" height="720"><div><p class="h01-review-badge">${esc(tx.review)}</p><h2>${esc(tx.title)}</h2><p>${esc(tx.subtitle)}</p><p class="h01-review-meta">${esc(tx.author)}</p><p class="h01-review-meta">Türkçe · English · Kurmancî</p><span class="h01-review-cta">${esc(tx.watch)}</span></div></a></section>`;
}
export function renderH01Review(config,{locale="ku",videoLocale=h01VideoLocaleFromHash(globalThis.location?.hash)}={}){
 const contract=h01ReviewContract(config,videoLocale);if(!contract)return "";const tx=words(locale),name=videoLabels[contract.mediaLocale];
 const player=renderMedia(contract.representation,{demo:false,locale}).replace("<video ",`<video playsinline lang="${contract.representation.language}" aria-label="${esc(contract.representation.title)}" `);
 return `<section class="page h01-review" data-h01-review data-review-state="AUTHOR_REVIEW" data-review-id="${H01_REVIEW_METADATA.id}" data-review-version="${contract.representation.version}" data-video-locale="${contract.mediaLocale}">
 <header class="h01-review-heading"><p class="h01-review-badge">${esc(tx.review)}</p><h1 data-h01-title>${esc(contract.representation.title)}</h1><p>${esc(tx.subtitle)}</p><p class="h01-review-meta"><span data-h01-duration hidden></span><span data-h01-voice>${esc(tx.voicePrefix)} ${esc(name)}</span></p></header>
 <section class="h01-review-player" data-h01-player aria-label="${esc(contract.representation.title)}"><div class="h01-review-frame">${player}</div>
 <div class="h01-review-toolbar"><label>${esc(tx.videoLanguage)} <select data-h01-video-language aria-label="${esc(tx.videoLanguage)}">${H01_VIDEO_LOCALES.map(language=>`<option value="${language}"${language===contract.mediaLocale?" selected":""}>${videoLabels[language]}</option>`).join("")}</select></label></div>
 <p class="h01-review-error" data-h01-error role="status" hidden></p></section>
 <p class="h01-review-source">${esc(tx.author)} · <span>${esc(tx.source)}</span> H01 v15-r01</p><p class="h01-review-note">${esc(tx.note)}</p>
 <details><summary>${esc(tx.transcript)} <span data-h01-transcript-language>${esc(name)}</span></summary><div class="h01-review-transcript" data-h01-transcript lang="${contract.representation.language}"><p>${esc(tx.loading)}</p></div></details>
 <details><summary>${esc(tx.details)}</summary><div class="h01-review-details"><p>${esc(tx.author)}</p><p>${esc(tx.scope)}</p><p>${esc(tx.timing)}</p><a data-h01-source-link href="${contract.representation.sourceUrl}" target="_blank" rel="noopener noreferrer">${esc(tx.sourceLinkPrefix)} · ${esc(name)}</a></div></details>
 </section>`;
}

export function bindH01Review(root,{config,locale="ku",videoLocale,fetcher=globalThis.fetch,scope=globalThis}={}){
 const host=root?.querySelector?.("[data-h01-review]"),video=host?.querySelector?.("video.media-player");
 let contract=h01ReviewContract(config,videoLocale??host?.getAttribute?.("data-video-locale")??h01VideoLocaleFromHash(scope.location?.hash));
 if(!contract||!host||!video)return()=>{};
 const tx=words(locale),doc=host.ownerDocument??scope.document,select=host.querySelector("[data-h01-video-language]");
 const transcript=host.querySelector("[data-h01-transcript]"),transcriptLanguage=host.querySelector("[data-h01-transcript-language]"),error=host.querySelector("[data-h01-error]");
 const title=host.querySelector("[data-h01-title]"),voice=host.querySelector("[data-h01-voice]"),duration=host.querySelector("[data-h01-duration]"),sourceLink=host.querySelector("[data-h01-source-link]"),player=host.querySelector("[data-h01-player]");
 if(!select||!transcript||!transcriptLanguage||!error)return()=>{};
 const disposers=[];let data=null,requestAbort=null,generation=0,disposed=false;
 const listen=(target,event,fn)=>{if(!target?.addEventListener)return;target.addEventListener(event,fn);disposers.push(()=>target.removeEventListener(event,fn));};
 const current=token=>!disposed&&token===generation;
 function playbackDefaults(){
  try{video.defaultPlaybackRate=H01_DEFAULT_PLAYBACK_RATE;video.playbackRate=H01_DEFAULT_PLAYBACK_RATE}catch{}
  for(const key of ["preservesPitch","webkitPreservesPitch","mozPreservesPitch"]){try{if(key in video)video[key]=true}catch{}}
 }
 function transcriptView(){
  if(disposed)return;
  transcriptLanguage.textContent=videoLabels[contract.mediaLocale];transcript.lang=contract.representation.language;transcript.setAttribute("data-video-locale",contract.mediaLocale);
  if(!data){const p=doc.createElement("p");p.textContent=tx.loading;transcript.replaceChildren(p);return}
  const fragment=doc.createDocumentFragment();for(const cue of data.segments){const p=doc.createElement("p");p.textContent=cue[contract.mediaLocale];fragment.appendChild(p)}transcript.replaceChildren(fragment);
 }
 function validData(value){
  const declared=value?.mediaLocale??value?.narrationLanguage,language=declared==="kmr"||declared==="kur"?"ku":declared;
  if(declared&&language!==contract.mediaLocale)return false;
  if(!Array.isArray(value?.segments)||value.segments.length===0)return false;
  let last=0;for(const cue of value.segments){if(!Number.isFinite(cue.start)||!Number.isFinite(cue.end)||cue.start<last||cue.end<=cue.start||typeof cue[contract.mediaLocale]!=="string"||!cue[contract.mediaLocale].trim())return false;last=cue.end}
  const end=value.audioDurationSeconds??value.durationSeconds;return end===undefined||(Number.isFinite(end)&&end>0&&last<=end+.05);
 }
 function switchVideo(value,{initial=false}={}){
  const next=h01ReviewContract(config,value);if(!next||disposed||(!initial&&next.mediaLocale===contract.mediaLocale))return;
  requestAbort?.abort();requestAbort=new AbortController();const token=++generation;
  if(!initial){try{video.pause();video.currentTime=0}catch{}}
  contract=next;data=null;error.hidden=true;const rep=next.representation,name=videoLabels[next.mediaLocale];
  host.setAttribute("data-video-locale",next.mediaLocale);host.setAttribute("data-review-version",rep.version);select.value=next.mediaLocale;
  if(player)player.setAttribute("aria-label",rep.title);video.setAttribute("lang",rep.language);video.setAttribute("aria-label",rep.title);video.setAttribute("poster",rep.poster);
  if(title)title.textContent=rep.title;if(voice)voice.textContent=tx.voicePrefix+" "+name;if(duration){duration.textContent="";duration.hidden=true}
  if(sourceLink){sourceLink.setAttribute("href",rep.sourceUrl);sourceLink.textContent=tx.sourceLinkPrefix+" · "+name}
  transcriptView();let source=Array.from(video.querySelectorAll("source"))[0];if(!source){source=doc.createElement("source");video.appendChild(source)}
  video.removeAttribute("src");source.setAttribute("src",rep.src);source.setAttribute("type","video/mp4");
  if(!initial){try{video.load()}catch{};try{scope.history?.replaceState?.(null,"","#"+H01_REVIEW_ROUTE+"?lang="+next.mediaLocale)}catch{}}
  playbackDefaults();
  if(typeof fetcher!=="function")return;
  const signal=requestAbort.signal;
  Promise.resolve().then(()=>fetcher(next.transcriptDataUrl,{signal})).then(response=>{if(!response.ok)throw new Error("Transcript unavailable");return response.json()}).then(value=>{if(!current(token))return;if(!validData(value))throw new Error("Invalid transcript");data=value;transcriptView()}).catch(()=>{if(!current(token))return;const p=doc.createElement("p");p.textContent=tx.transcriptError;transcript.replaceChildren(p)});
 }
 listen(select,"change",()=>switchVideo(select.value));
 listen(video,"loadedmetadata",()=>{playbackDefaults();if(duration&&Number.isFinite(video.duration)&&video.duration>0){duration.textContent=Math.round(video.duration)+" "+tx.seconds;duration.hidden=false}});
 listen(video,"error",()=>{error.textContent=tx.videoError;error.hidden=false});listen(video,"loadeddata",()=>{error.hidden=true});
 switchVideo(contract.mediaLocale,{initial:true});
 return()=>{if(disposed)return;disposed=true;requestAbort?.abort();for(const dispose of disposers.splice(0))dispose();try{video.pause()}catch{}video.removeAttribute("src");for(const source of video.querySelectorAll("source"))source.removeAttribute("src");try{video.load()}catch{}};
}

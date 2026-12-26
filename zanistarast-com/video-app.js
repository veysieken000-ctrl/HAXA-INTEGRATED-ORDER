import {LANGUAGES,registry,videos,findVideo,seriesVideos,nextVideo,watchHref,seriesHref,parseRoute} from './video-catalog.js';
import {renderReviewPlaybackControls,bindReviewPlaybackControls} from './review-playback.js';

const main=document.querySelector('#main');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clock=value=>{const n=Math.floor(value);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
const words={
 tr:{series:'Seriler',all:'Tüm videolar',read:'Tam metni oku',chapters:'Bölümler',replay:'Yeniden izle',next:'Sıradaki videoyu izle',finished:'Video sona erdi',back:'Seriye dön',auto:'Sıradaki hazır videoyla devam et',pending:'Sıradaki video henüz hazır değil.',error:'Video yüklenemedi. Sayfayı yenileyip tekrar deneyin.',short:'Kısa örnek',full:'Tam videoyu izle',videos:'video'},
 en:{series:'Series',all:'All videos',read:'Read the full article',chapters:'Chapters',replay:'Watch again',next:'Watch next',finished:'The video has ended',back:'Back to series',auto:'Continue with the next available video',pending:'The next video is not available yet.',error:'The video could not load. Refresh the page and try again.',short:'Short sample',full:'Watch the full video',videos:'videos'},
 ku:{series:'Rêze',all:'Hemû vîdyo',read:'Nivîsa tevahî bixwîne',chapters:'Beş',replay:'Dîsa temaşe bike',next:'Vîdyoya din temaşe bike',finished:'Vîdyo bi dawî bû',back:'Vegere rêzê',auto:'Bi vîdyoya din a amade berdewam bike',pending:'Vîdyoya din hê ne amade ye.',error:'Vîdyo nehat barkirin. Rûpelê nû bike û dîsa biceribîne.',short:'Mînaka kurt',full:'Vîdyoya tevahî temaşe bike',videos:'vîdyo'}
};
const collections={tr:'Türkçe videolar',en:'English videos',ku:'Vîdyoyên Kurmancî'};
let cleanup=()=>{};
const sourceHref=video=>watchHref(video.articleId,video.language,{part:video.part});
function card(video,{current=false}={}){
 return `<article class="video-card" lang="${video.language==='ku'?'kmr':video.language}"${current?' aria-current="true"':''}><a class="video-link" href="${esc(sourceHref(video))}"><div class="video-image"><img src="${esc(video.poster)}" alt="" loading="lazy" width="1280" height="720"><span class="duration">${clock(video.duration)}</span></div><h3>${esc(video.title)}</h3></a><p>Veysi yê MALA SAF</p><p>${LANGUAGES[video.language]} · ${esc(video.seriesTitle)}</p></article>`;
}
function playlist(series,language){
 const items=seriesVideos(series.id,language);if(!items.length)return '';
 return `<article class="video-card" lang="${language==='ku'?'kmr':language}"><a class="video-link" href="${seriesHref(series.id,language)}"><div class="video-image"><img src="${esc(items[0].poster)}" alt="" loading="lazy" width="1280" height="720"><span class="play-icon" aria-hidden="true"><span>▶</span></span><span class="playlist-count">${items.length} ${words[language].videos}</span></div><h3>${esc(series.title)} · ${LANGUAGES[language]}</h3></a><p>Veysi yê MALA SAF</p></article>`;
}
function home(){
 main.innerHTML=`<h1 class="page-title">Video serileri</h1><p class="page-intro">Veysi yê MALA SAF · Zanistarast / Newroza Kawa</p>`+Object.entries(LANGUAGES).map(([language,label])=>`<section class="language-shelf" data-collection="${language}"><div class="shelf-heading"><h2>${label}</h2><a href="#/videos/${language}">${words[language].all}</a></div><div class="video-grid">${registry.series.map(series=>playlist(series,language)).join('')}</div></section>`).join('');
}
function collection(language){
 if(!Object.hasOwn(LANGUAGES,language))return unavailable();
 main.lang=language==='ku'?'kmr':language;
 main.innerHTML=`<h1 class="page-title">${collections[language]}</h1><p class="page-intro">Veysi yê MALA SAF</p>`+registry.series.map(series=>{
  const items=seriesVideos(series.id,language);if(!items.length)return '';
  return `<section class="language-shelf"><div class="shelf-heading"><h2><a href="${seriesHref(series.id,language)}">${esc(series.title)} · ${LANGUAGES[language]}</a></h2></div><div class="video-grid">${items.map(v=>card(v)).join('')}</div></section>`;
 }).join('');
}
function seriesPage(seriesId,language){
 const items=seriesVideos(seriesId,language),series=registry.series.find(s=>s.id===seriesId);
 if(!items.length||!series||!Object.hasOwn(LANGUAGES,language))return unavailable();
 main.lang=language==='ku'?'kmr':language;
 main.innerHTML=`<h1 class="page-title">${esc(series.title)} · ${LANGUAGES[language]}</h1><p class="page-intro">Veysi yê MALA SAF · ${items.length} ${words[language].videos}</p><div class="video-grid">${items.map(v=>card(v)).join('')}</div>`;
}
function search(query){
 const normalize=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'');
 const terms=normalize(query.trim()).split(/\s+/).filter(Boolean);
 const items=videos.filter(v=>terms.every(term=>normalize(v.title+' '+v.seriesTitle+' '+LANGUAGES[v.language]).includes(term)));
 main.innerHTML=`<h1 class="page-title">${query?'“'+esc(query)+'”':'Videolar'}</h1><p class="page-intro">${items.length} video</p><div class="video-grid">${items.map(v=>card(v)).join('')}</div>${items.length?'':'<p class="search-empty">Video bulunamadı.</p>'}`;
 document.querySelector('#top-q').value=query;
}
function unavailable(){main.innerHTML='<h1 class="page-title">Video henüz hazır değil</h1><p class="page-intro">Bu makalenin bu dildeki videosu tamamlandığında burada yer alacak.</p><a href="#/">Video serilerine dön</a>';}
function watch({articleId,language,part,short}){
 const original=findVideo(articleId,language,part);
 if(!original||!Object.hasOwn(LANGUAGES,language)||short&&articleId!=='H01')return unavailable();
 const video=short?{...original,src:`./review-assets/H01/${language}/H01-Hebun-${language}-v04.mp4`,poster:`./review-assets/H01/${language}/poster.webp`,duration:114,chapters:[],title:original.title+' · '+words[language].short}:original;
 const t=words[language],list=seriesVideos(video.seriesId,language),next=short?original:nextVideo(original),href=next?sourceHref(next):null;
 main.lang=language==='ku'?'kmr':language;
 document.title=video.title+' · Zanistarast';
 main.innerHTML=`<div class="watch-layout"><section class="watch-main" data-watch-article="${esc(articleId)}" data-watch-language="${language}">
 <div class="video-frame"><video controls playsinline preload="metadata" poster="${esc(video.poster)}" lang="${main.lang}" aria-label="${esc(video.title)}"><source src="${esc(video.src)}" type="video/mp4"></video></div>
 ${renderReviewPlaybackControls({locale:language})}<p class="watch-error" role="status" hidden></p>
 <h1 class="watch-heading">${esc(video.title)}</h1><div class="watch-meta"><p>Veysi yê MALA SAF · ${LANGUAGES[language]} · ${clock(video.duration)}</p><a class="read-link" href="${esc(video.readUrl)}" target="_blank" rel="noopener noreferrer">${t.read}</a></div>
 ${video.chapters.length?`<div class="chapter-bar"><label for="chapter-select">${t.chapters}</label><select id="chapter-select">${video.chapters.map(c=>`<option value="${c.start}">${clock(c.start)} · ${esc(c.title)}</option>`).join('')}</select></div>`:''}
 <section class="end-screen" hidden tabindex="-1"><h2>${t.finished}</h2><div class="end-actions"><button type="button" data-replay>${t.replay}</button>${href?`<a href="${esc(href)}">${short?t.full:t.next}</a>`:''}<a href="${seriesHref(video.seriesId,language)}">${t.back}</a></div>${next?'':`<p>${t.pending}</p>`}</section></section>
 <aside class="watch-list"><h2><a href="${seriesHref(video.seriesId,language)}">${esc(video.seriesTitle)} · ${LANGUAGES[language]}</a></h2>${next&&!short?`<label class="continue-option"><input type="checkbox" data-auto-continue> ${t.auto}</label>`:''}<div class="video-grid">${list.map(v=>card(v,{current:v.id===original.id&&!short})).join('')}</div></aside></div>`;
 const host=main.querySelector('.watch-main'),player=host.querySelector('video'),end=host.querySelector('.end-screen'),error=host.querySelector('.watch-error'),chapter=host.querySelector('#chapter-select');
 const controls=bindReviewPlaybackControls(host,player,{locale:language}),listeners=[];
 const listen=(target,type,fn)=>{if(target){target.addEventListener(type,fn);listeners.push(()=>target.removeEventListener(type,fn));}};
 let disposed=false;
 listen(player,'error',()=>{error.hidden=false;error.textContent=t.error;});
 listen(player,'loadeddata',()=>{error.hidden=true;});
 listen(player,'ended',()=>{
  if(disposed||!player.ended)return;
  end.hidden=false;
  const auto=main.querySelector('[data-auto-continue]');
  if(auto?.checked&&href){location.hash=href;return;}
  if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});
  end.focus({preventScroll:true});
 });
 listen(host.querySelector('[data-replay]'),'click',()=>{end.hidden=true;player.currentTime=0;player.play().catch(()=>{});});
 listen(player,'playing',()=>{end.hidden=true;});
 listen(chapter,'change',()=>{player.currentTime=Number(chapter.value);});
 listen(player,'timeupdate',()=>{const active=video.chapters.find(c=>player.currentTime>=c.start&&player.currentTime<c.end);if(chapter&&active)chapter.value=String(active.start);});
 cleanup=()=>{disposed=true;controls.dispose();listeners.forEach(fn=>fn());player.pause();player.removeAttribute('src');player.querySelectorAll('source').forEach(s=>s.removeAttribute('src'));player.load();};
}
function route(){
 cleanup();cleanup=()=>{};main.lang='tr';document.title='Zanistarast · Video';
 let r;try{r=parseRoute(location.hash);}catch{return unavailable();}
 if(r.kind==='redirect'){location.replace(location.pathname+location.search+r.href);return;}
 document.body.classList.remove('menu-open');document.querySelector('.menu-toggle').setAttribute('aria-expanded','false');
 if(r.kind==='watch')watch(r);else if(r.kind==='series')seriesPage(r.seriesId,r.language);else if(r.kind==='collection')collection(r.language);else if(r.kind==='search')search(r.query);else home();
 window.scrollTo({top:0,behavior:'instant'});
}
document.querySelector('#top-search').addEventListener('submit',event=>{event.preventDefault();location.hash='#/search?q='+encodeURIComponent(document.querySelector('#top-q').value.trim());});
document.querySelector('.menu-toggle').addEventListener('click',event=>{
 const mobile=matchMedia('(max-width:850px)').matches;
 document.body.classList.toggle(mobile?'menu-open':'menu-closed');
 event.currentTarget.setAttribute('aria-expanded',String(mobile?document.body.classList.contains('menu-open'):!document.body.classList.contains('menu-closed')));
});
document.querySelector('#side-menu').addEventListener('click',event=>{if(event.target.closest('a'))document.body.classList.remove('menu-open');});
window.addEventListener('hashchange',route);route();

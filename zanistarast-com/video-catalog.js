import {VIDEOS} from './video-data.js';
import {SERIES_REGISTRY,articleMembership} from './series-registry.js';
export const LANGUAGES=Object.freeze({tr:'Türkçe',en:'English',ku:'Kurmancî'});
export const registry=SERIES_REGISTRY;
export const videos=Object.freeze(VIDEOS.map(video=>{
 const membership=articleMembership(registry,video.articleId);
 if(!membership||membership.entry.sourceVersion!==video.sourceVersion)throw new Error('Video source does not match article registry');
 if(!Object.hasOwn(LANGUAGES,video.language))throw new Error('Unknown video language');
 const {series,entry}=membership,title=entry.titles?.[video.language]??video.title;
 return Object.freeze({...video,id:`${video.articleId}:${video.language}:${video.part}`,title:`${title} (${series.label} ${entry.number})`+(video.part==='application'?' · '+video.title:''),seriesId:series.id,seriesTitle:series.title,number:entry.number,readUrl:entry.fullTextUrls[video.language]});
}));
export const watchHref=(articleId,language,{part='full',short=false}={})=>`#/watch/${encodeURIComponent(articleId)}/${language}`+(short?'?cut=short':part==='full'?'':'?part='+encodeURIComponent(part));
export const seriesHref=(id,language)=>`#/series/${encodeURIComponent(id)}/${language}`;
export function findVideo(articleId,language,part='full'){return videos.find(v=>v.articleId===articleId&&v.language===language&&v.part===part)??null;}
export function seriesVideos(id,language){return videos.filter(v=>v.seriesId===id&&v.language===language).sort((a,b)=>a.number-b.number||(a.part==='full'?-1:1));}
export function nextVideo(video){
 const members=registry.series.find(s=>s.id===video.seriesId)?.entries.filter(e=>e.status!=='retired').sort((a,b)=>a.number-b.number)??[];
 const next=members[members.findIndex(e=>e.articleId===video.articleId)+1];
 return next?findVideo(next.articleId,video.language):null;
}
export function parseRoute(hash=''){
 const [path,query='']=String(hash).replace(/^#/,'').split('?'),params=new URLSearchParams(query),chunks=path.split('/').filter(Boolean);
 const legacy={'H01-motion-visual-v01':'H01','H02-motion-visual-v01':'H02','H03-motion-visual-v01':'H03'};
 if(chunks[0]==='review'&&legacy[chunks[1]])return {kind:'redirect',href:watchHref(legacy[chunks[1]],Object.hasOwn(LANGUAGES,params.get('lang'))?params.get('lang'):'tr',{short:legacy[chunks[1]]==='H01'&&params.get('cut')==='short'})};
 if(chunks[0]==='watch')return {kind:'watch',articleId:decodeURIComponent(chunks[1]??''),language:chunks[2],part:params.get('part')??'full',short:params.get('cut')==='short'};
 if(chunks[0]==='series'&&chunks[1]){
  const id=chunks[1]==='hebun'?'zs-hebun':decodeURIComponent(chunks[1]),language=chunks[2]??params.get('lang');
  return language?{kind:'series',seriesId:id,language}:{kind:'series-index'};
 }
 if(chunks[0]==='series')return {kind:'series-index'};
 if(chunks[0]==='videos'&&chunks[1])return {kind:'collection',language:chunks[1]};
 if(chunks[0]==='search')return {kind:'search',query:params.get('q')??''};
 return {kind:'home'};
}

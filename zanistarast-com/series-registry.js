import {INITIAL_SERIES_REGISTRY} from './series-registry-data.js?v=20261226-numbering-v1';

export const SERIES_REGISTRY=INITIAL_SERIES_REGISTRY;
const clone=value=>JSON.parse(JSON.stringify(value));
const validId=value=>typeof value==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value);
const https=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
export function validateRegistry(registry){
 if(!registry||!Array.isArray(registry.series))throw new Error('Invalid series registry');
 const ids=new Set(),slugs=new Set(),articles=new Set();
 for(const series of registry.series){
  if(!validId(series.id)||ids.has(series.id)||!validId(series.slug)||slugs.has(series.slug)||!series.label||!series.title||!Array.isArray(series.entries)||!Array.isArray(series.topicKeys))throw new Error('Invalid or duplicate series');
  ids.add(series.id);slugs.add(series.slug);const numbers=new Set();
  for(const entry of series.entries){
   if(!validId(entry.articleId)||articles.has(entry.articleId))throw new Error('Duplicate or invalid article identity');
   if(!Number.isSafeInteger(entry.number)||entry.number<1||numbers.has(entry.number))throw new Error('Duplicate or invalid article number');
   if(typeof entry.title!=='string'||!entry.title.trim()||!entry.sourceVersion||!https(entry.articleUrl))throw new Error('Missing verified public article metadata');
   for(const url of Object.values(entry.fullTextUrls??{}))if(!https(url))throw new Error('Invalid public full-text URL');
   articles.add(entry.articleId);numbers.add(entry.number);
  }
 }
 return true;
}
export function articleMembership(registry,articleId){
 for(const series of registry.series){const entry=series.entries.find(x=>x.articleId===articleId);if(entry)return {series,entry};}
 return null;
}
export function localizedArticle(entry,locale='tr'){
 const key=Object.hasOwn(entry.titles??{},locale)?locale:Object.hasOwn(entry.titles??{},'tr')?'tr':Object.keys(entry.titles??{})[0];
 return {title:entry.titles?.[key]??entry.title,language:key??'tr'};
}
export function numberedTitle(registry,articleId,locale='tr'){
 const found=articleMembership(registry,articleId);if(!found)return '';
 return `${localizedArticle(found.entry,locale).title} (${found.series.label} ${found.entry.number})`;
}
export function registerArticle(registry,article,{seriesId}={}){
 validateRegistry(registry);
 if(!article||!validId(article.articleId)||!article.title?.trim()||!article.sourceVersion||!https(article.articleUrl))throw new Error('A canonical identity, title, source version and public URL are required');
 const prior=articleMembership(registry,article.articleId);
 if(prior&&seriesId&&prior.series.id!==seriesId)throw new Error('The article already belongs to another primary series');
 let target=prior?.series;
 if(!target){
  const matches=registry.series.filter(s=>seriesId?s.id===seriesId:s.topicKeys.includes(article.topic));
  if(matches.length!==1)throw new Error('Unknown or ambiguous article topic; specify its verified primary series');
  target=matches[0];
 }
 const next=clone(registry),series=next.series.find(s=>s.id===target.id);
 const number=prior?.entry.number??Math.max(0,...series.entries.map(x=>x.number))+1;
 const allowed=['articleId','title','titles','sourceVersion','articleUrl','fullTextUrls','topic'];
 const metadata=Object.fromEntries(allowed.filter(k=>article[k]!==undefined).map(k=>[k,clone(article[k])]));
 const entry={...(prior?.entry??{}),...metadata,number,status:prior?.entry.status??'active'};
 const changed=!prior||JSON.stringify(entry)!==JSON.stringify(prior.entry);
 if(prior)series.entries[series.entries.findIndex(x=>x.articleId===entry.articleId)]=entry;else series.entries.push(entry);
 validateRegistry(next);
 next.verifiedArticleCount=next.series.reduce((n,s)=>n+s.entries.length,0);
 return {registry:next,entry,changed};
}
export function youtubePlan(registry,locale='tr'){
 validateRegistry(registry);
 const language={tr:'Türkçe',en:'English',ku:'Kurmancî'}[locale]??locale;
 return {state:'PLANNED_SITE_PROGRAM_FIRST',language:locale,published:false,playlists:registry.series.map(series=>({seriesId:series.id,title:`${series.title} · ${language}`,officialSeries:true,playlistId:null,items:series.entries.filter(e=>e.status!=='retired').sort((a,b)=>a.number-b.number).map(entry=>({articleId:entry.articleId,articleNumber:entry.number,fullTitle:numberedTitle(registry,entry.articleId,locale),videoId:null,sourceUrl:entry.fullTextUrls?.[locale]??entry.articleUrl}))})),rules:{oneOfficialSeriesPerVideo:true,umbrellaAndRelatedListsAreOrdinary:true,articleNumbersRemainStable:true,multipartSuffix:' · Bölüm 1/2',siteProgramMustBeComplete:true}};
}
validateRegistry(SERIES_REGISTRY);

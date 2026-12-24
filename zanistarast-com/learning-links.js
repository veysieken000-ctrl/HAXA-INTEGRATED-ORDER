import{safeMediaUrl}from"./media.js";
const list=x=>Array.isArray(x)?x:[];
const text=x=>typeof x==="string"&&x.trim().length>0;
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// lookup is the admitted content adapter, never the raw planning registry.
export function resolveLearningLinks(source,lookup){
 if(!source||typeof lookup!=="function")return Object.freeze([]);
 const links=[],seen=new Set();
 for(const ref of list(source.learningReferences)){
  if(!ref||!text(ref.targetWorkId)||!text(ref.targetVersion)||!text(ref.targetRepresentationId)||!text(ref.targetRepresentationVersion)||ref.targetWorkId===source.workId||!text(ref.reason)||!text(ref.context)||ref.review?.state!=="PASS"||ref.review.sourceVersion!==source.version||!list(ref.review.evidence).some(text))continue;
  const target=lookup(ref.targetWorkId,ref.targetLanguage),rep=target?.representation,live=target?.liveVerification;
  if(!target||target.demo===true||target.publicationState!=="PUBLISHED"||target.version!==ref.targetVersion||!rep||!["video","audio"].includes(rep.kind)||rep.id!==ref.targetRepresentationId||rep.version!==ref.targetRepresentationVersion||!safeMediaUrl(rep.src))continue;
  const language=rep.language??target.language;
  if(!text(ref.targetLanguage)||language!==ref.targetLanguage||live?.state!=="AVAILABLE"||live.version!==target.version||live.representationId!==rep.id||live.representationVersion!==rep.version||live.language!==language||live.src!==rep.src||!text(live.checkedAt)||!Number.isFinite(Date.parse(live.checkedAt))||!list(live.evidence).some(text))continue;
  let chapter=null;
  if(ref.targetChapterId){
   chapter=list(rep.chapters).find(c=>c?.id===ref.targetChapterId);
   if(!chapter||!text(chapter.title)||!Number.isFinite(rep.durationSeconds)||!Number.isFinite(chapter.start)||chapter.start<0||chapter.start>=rep.durationSeconds||chapter.end!=null&&(!Number.isFinite(chapter.end)||chapter.end<=chapter.start||chapter.end>rep.durationSeconds))continue;
  }
  if(ref.fromChapterId&&!list(source.representation?.chapters).some(c=>c?.id===ref.fromChapterId))continue;
  const key=[target.workId,target.version,rep.id,chapter?.id??"",language].join(":");if(seen.has(key))continue;seen.add(key);
  const query=new URLSearchParams({v:target.version,r:rep.version,lang:language});if(chapter)query.set("chapter",chapter.id);
  links.push(Object.freeze({workId:target.workId,version:target.version,conceptId:ref.conceptId??null,title:target.title,reason:ref.reason,context:ref.context,language,chapterId:chapter?.id??null,chapterTitle:chapter?.title??null,fromChapterId:ref.fromChapterId??null,href:"#/work/"+encodeURIComponent(target.workId)+"?"+query.toString()}));
 }
 return Object.freeze(links);
}
export function renderLearningLinks(links,{heading="Related explanations",chapterLabel="Chapter"}={}){
 const safe=list(links).filter(x=>typeof x?.href==="string"&&x.href.startsWith("#/work/"));if(!safe.length)return"";
 return `<section class="learning-links" data-learning-links><h2>${esc(heading)}</h2><ul>${safe.map(x=>`<li${x.fromChapterId?` data-from-chapter="${esc(x.fromChapterId)}"`:""}><a href="${esc(x.href)}">${esc(x.title)}${x.chapterTitle?` — ${esc(chapterLabel)}: ${esc(x.chapterTitle)}`:""}</a> <span class="muted">(${esc(x.language)})</span><p>${esc(x.reason)}</p></li>`).join("")}</ul></section>`;
}
export function bindLearningChapterStart(root,work,params){
 const media=root?.querySelector?.("video.media-player, audio.audio-player"),rep=work?.representation,id=params?.get?.("chapter");
 if(!media||!rep||!id||params.get("v")!==work.version||params.get("r")!==rep.version||params.get("lang")!==(rep.language??work.language))return()=>{};
 const chapter=list(rep.chapters).find(c=>c?.id===id);
 if(!chapter||!Number.isFinite(chapter.start)||chapter.start<0)return()=>{};
 const seek=()=>{if(Number.isFinite(media.duration)&&chapter.start<media.duration)media.currentTime=chapter.start};
 if(media.readyState>=1)seek();else media.addEventListener("loadedmetadata",seek,{once:true});
 return()=>media.removeEventListener("loadedmetadata",seek);
}

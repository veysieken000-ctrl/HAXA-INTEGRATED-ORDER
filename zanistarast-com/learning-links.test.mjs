import assert from"node:assert/strict";
import{resolveLearningLinks,renderLearningLinks,bindLearningChapterStart}from"./learning-links.js";
import{resolveLocalizedWork}from"./localized-work.js";
const target={workId:"hebun",version:"v1",title:"Hebûn — Öz",language:"tr",demo:false,publicationState:"PUBLISHED",representation:{id:"rep1",version:"m1",kind:"video",src:"/media/hebun.mp4",language:"tr",durationSeconds:720,chapters:[{id:"oz",title:"Öz",start:60,end:180}]},liveVerification:{state:"AVAILABLE",version:"v1",representationId:"rep1",representationVersion:"m1",language:"tr",src:"/media/hebun.mp4",checkedAt:"2026-12-24T12:00:00Z",evidence:["live-playback-review.md"]}};
const ref={conceptId:"oz",targetWorkId:"hebun",targetVersion:"v1",targetRepresentationId:"rep1",targetRepresentationVersion:"m1",targetLanguage:"tr",targetChapterId:"oz",fromChapterId:"knowledge",reason:"Öz kavramının kapsamlı anlatımı.",context:"Bilme ilişkisi için kısa hatırlatmanın dayanağı",review:{state:"PASS",sourceVersion:"v2",evidence:["context-review.md"]}};
const source={workId:"zanabun",version:"v2",representation:{chapters:[{id:"knowledge",title:"Bilme",start:0}]},learningReferences:[ref]};
const lookup=id=>id==="hebun"?target:null;
const links=resolveLearningLinks(source,lookup);assert.equal(links.length,1);assert.match(links[0].href,/chapter=oz/);assert.match(renderLearningLinks(links),/data-learning-links/);assert.equal(renderLearningLinks([]),"");
for(const mutate of [x=>{x.demo=true},x=>{x.publicationState="PENDING"},x=>{x.publicationState="WITHDRAWN"},x=>{x.version="v2"},x=>{x.representation.version="m2"},x=>{x.liveVerification.state="UNAVAILABLE"},x=>{x.liveVerification.representationId="other"},x=>{x.liveVerification.evidence=[]},x=>{x.liveVerification.language="en"},x=>{x.liveVerification.src="/media/other.mp4"},x=>{x.representation.chapters[0].end=721},x=>{x.representation.chapters=[]},x=>{x.representation.src="javascript:alert(1)"},x=>{x.representation.language="en"}]){
 const changed=structuredClone(target);mutate(changed);assert.equal(resolveLearningLinks(source,()=>changed).length,0);
}
for(const mutate of [x=>{x.review.state="PENDING"},x=>{x.review.sourceVersion="old"},x=>{x.review.evidence=[]},x=>{x.context=""},x=>{x.fromChapterId="missing"},x=>{x.targetWorkId="zanabun"}]){
 const changed=structuredClone(ref);mutate(changed);assert.equal(resolveLearningLinks({...source,learningReferences:[changed]},lookup).length,0);
}
assert.equal(resolveLearningLinks({...source,learningReferences:[ref,ref]},lookup).length,1);
assert.equal(renderLearningLinks([{href:"javascript:alert(1)"}]),"");
assert.doesNotMatch(renderLearningLinks([{...links[0],title:"<script>x</script>",reason:"<img onerror=x>"}]),/<script>|<img/);
const params=new URLSearchParams(links[0].href.split("?")[1]);let seekHandler=null;const media={readyState:0,duration:720,currentTime:0,addEventListener:(name,f)=>{seekHandler=f},removeEventListener:()=>{}};
bindLearningChapterStart({querySelector:()=>media},target,params);assert.equal(media.currentTime,0);seekHandler();assert.equal(media.currentTime,60);
media.currentTime=0;params.set("r","old");bindLearningChapterStart({querySelector:()=>media},target,params);assert.equal(media.currentTime,0);
const variant=resolveLocalizedWork({...source,liveVerification:target.liveVerification,localizations:{en:{learningReferences:[],liveVerification:{state:"UNAVAILABLE"}}}},"en");assert.equal(variant.learningReferences.length,0);assert.equal(variant.liveVerification.state,"UNAVAILABLE");
console.log("learning-links tests: OK");

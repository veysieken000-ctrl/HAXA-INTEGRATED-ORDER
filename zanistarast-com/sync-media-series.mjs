import fs from"node:fs";
import path from"node:path";
import{fileURLToPath}from"node:url";
import{createHash}from"node:crypto";
import{projectArticleCatalog}from"./series-catalog.js";
import{createSeriesQueue,syncSeriesQueue,renderSeriesChecklist,entryProgress,invalidateConcept}from"./media-series.js";
const [catalogPath,directoryArg,sourceRef]=process.argv.slice(2),directory=directoryArg??fileURLToPath(new URL("./series/",import.meta.url));
if(!catalogPath){console.error("Usage: node zanistarast-com/sync-media-series.mjs <current-publication-catalog.json> [planning-directory]");process.exit(2)}
try{
 const sourceBytes=fs.readFileSync(catalogPath),projected=projectArticleCatalog(JSON.parse(sourceBytes));
 projected.source={repository:"veysieken000-ctrl/zanistarast-ai-native-model",path:"publication-catalog.json",ref:sourceRef??null,sha256:createHash("sha256").update(sourceBytes).digest("hex")};
 const queuePath=path.join(directory,"queue.json");let queue=fs.existsSync(queuePath)?syncSeriesQueue(JSON.parse(fs.readFileSync(queuePath,"utf8")),projected.records):createSeriesQueue(projected.records,{baselineCount:75});
 const conceptPath=path.join(directory,"concepts.json");
 if(fs.existsSync(conceptPath))for(const concept of JSON.parse(fs.readFileSync(conceptPath,"utf8")).concepts??[]){
  const home=projected.records.find(x=>x.id===concept.homeSourceId),current=home?.version===concept.sourceVersion?concept.explanationVersion:null;
  queue=invalidateConcept(queue,concept.id,current);
 }
 fs.mkdirSync(directory,{recursive:true});
 for(const [name,content]of [["source-catalog.json",JSON.stringify(projected,null,2)+"\n"],["queue.json",JSON.stringify(queue,null,2)+"\n"],["PRODUCTION-CHECKLIST.md",renderSeriesChecklist(queue)]]){
  const target=path.join(directory,name),temporary=target+".tmp";fs.writeFileSync(temporary,content);fs.renameSync(temporary,target);
 }
 const byArticle=new Map();for(const e of queue.entries.filter(e=>e.active)){const states=byArticle.get(e.sourceId)??[];states.push(entryProgress(e).checked);byArticle.set(e.sourceId,states)}
 console.log(JSON.stringify({activeArticles:queue.articleCount,activeLanguageVariants:queue.activeCount,baseline:queue.baselineCount,autoIncludeNew:true,completed:[...byArticle.values()].filter(states=>states.every(Boolean)).length,completedLanguageVariants:queue.entries.filter(e=>entryProgress(e).checked).length,directory},null,2));
}catch(error){console.error(error.message);process.exitCode=1}

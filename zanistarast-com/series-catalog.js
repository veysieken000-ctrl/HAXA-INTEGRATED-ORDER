// Explicit projection from the public publication catalog: no submission/private fields.
const value=x=>typeof x==="string"&&x.trim()?x.trim():null;
const relative=x=>value(x)&&!x.startsWith("/")&&!x.includes("..")&&!/^[a-z]+:/i.test(x)?x:null;
export function projectArticleCatalog(input,{baseUrl="https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/",language="tr"}={}){
 if(!Array.isArray(input?.articles))throw new TypeError("PUBLIC_ARTICLES_ARRAY_REQUIRED");
 const base=new URL(baseUrl);if(base.protocol!=="https:")throw new TypeError("HTTPS_PUBLIC_SOURCE_REQUIRED");
 const records=input.articles.map(article=>{
  if(!article||typeof article!=="object"||!value(article.key??article.code))throw new TypeError("REAL_ARTICLE_ID_REQUIRED");
  const path=relative(article.route),readings=(Array.isArray(article.full_text)?article.full_text:[]).filter(x=>value(x?.language)&&relative(x.path)).map(x=>({language:x.language,path:x.path,url:new URL(x.path,base).href}));
  return {id:value(article.key)??value(article.code),code:value(article.code),title:value(article.title)??value(article.title_en)??"",question:value(article.question),version:value(article.public_version),language,publicUrl:path?new URL(path,base).href:null,doi:value(article.doi),corpusOrder:Number.isInteger(article.corpus_order)?article.corpus_order:null,availableLanguages:readings.map(x=>x.language),publicReadings:readings};
 });
 return {schemaVersion:1,baselineCount:75,autoIncludeNew:true,sourceCatalogVersion:value(input.version),sourceCatalogUpdatedOn:value(input.updated_on),note:"Public source inventory only; media production and admission remain separate.",records};
}

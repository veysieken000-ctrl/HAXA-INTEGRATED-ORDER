import{works}from"./data.js";
import{canRenderPublic,toWorkDetail,toWorkSummary}from"./contracts.js";

export function createContentAdapter(records=works){
 const admitted=()=>records.filter(canRenderPublic);
 return Object.freeze({
   list:()=>admitted().map(toWorkSummary).filter(Boolean),
   get:id=>{const r=admitted().find(x=>x.workId===id);return r?toWorkDetail(r):null}
 });
}

export function admitVerifiedCandidate(record,verification){
 if(!record||verification?.valid!==true||verification?.admission!=="ADMITTED")return null;
 if(verification.candidateId!==(record.candidateId??record.workId)||verification.version!==record.version)return null;
 if(record.demo===true||record.publicationState!=="PUBLISHED"||record.eligible!==true)return null;
 const admitted={...record,governance:{...record.governance,packageVerification:verification}};
 return canRenderPublic(admitted)?Object.freeze(admitted):null;
}

export const contentAdapter=createContentAdapter();

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=path.join(path.dirname(fileURLToPath(import.meta.url)),'add-h02-review-assets.mjs');
const temp=fs.mkdtempSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'../.h02-asset-contract-'));
const titles={tr:'Zanabûn Epistemolojisi',en:'Zanabûn Epistemology',ku:'Epîstemolojiya Zanabûnê'};
function scenario(label){
 const root=path.join(temp,label),dist=path.join(root,'dist'),assets=path.join(root,'assets'),sourceConfig=path.join(root,'unchanged-source-config.js');
 fs.mkdirSync(dist,{recursive:true});fs.mkdirSync(path.join(dist,'review-assets/H01'),{recursive:true});
 fs.writeFileSync(path.join(dist,'index.html'),'<!doctype html><main>Existing H01 shell</main>');fs.writeFileSync(path.join(dist,'deployment-config.js'),'globalThis.ZANISTARAST_ENV="staging";\nglobalThis.ZANISTARAST_ENABLE_H01_REVIEW=true;\n');fs.writeFileSync(path.join(dist,'review-assets/H01/keep.txt'),'old-H01-assets');fs.writeFileSync(sourceConfig,'source configuration remains unchanged');
 for(const locale of Object.keys(titles)){
  const dir=path.join(assets,locale);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,`H02-Zanabun-${locale}-full-v01.mp4`),'SYNTHETIC_PACKAGE_FIXTURE_'+locale);fs.writeFileSync(path.join(dir,'poster.webp'),'SYNTHETIC_POSTER_'+locale);
  const chapters=[],segments=[];let start=0;
  for(let i=1;i<=14;i++){const id='L'+String(i).padStart(2,'0'),end=start+100;chapters.push({id,title:locale+' chapter '+i,start,end,sourceLocators:['§'+i]});const count=[8,14].includes(i)?4:3;for(let j=1;j<=count;j++){const text=locale+': paragraph '+i+'-'+j;segments.push({id:id+'-S'+String(j).padStart(2,'0'),chapterId:id,start:start+(j-1)*100/count+.1,end:start+j*100/count-.1,text,[locale]:text,sourceLocators:['§'+i]});}start=end;}
  const transcript={sourceId:'H02',sourceVersion:'v13-r01',officialTitle:titles.tr,localizedTitle:titles[locale],displayAuthor:'Veysi yê MALA SAF',narrationLanguage:locale,mediaLocale:locale,audioDurationSeconds:1400,durationSeconds:1400,defaultPlaybackRate:1.25,subtitleTracks:0,chapters,segments};fs.writeFileSync(path.join(dir,'transcript.json'),JSON.stringify(transcript));
 }
 return{root,dist,assets,sourceConfig,run:(owner=true)=>spawnSync(process.execPath,[script,'--output',dist,'--h02-assets',assets,...(owner?['--owner-private']:[])],{encoding:'utf8'})};
}
function changeTranscript(s,fn,locale='ku'){const p=path.join(s.assets,locale,'transcript.json'),d=JSON.parse(fs.readFileSync(p,'utf8'));fn(d);fs.writeFileSync(p,JSON.stringify(d));}
function rejected(s){const before=fs.readFileSync(path.join(s.dist,'deployment-config.js'));const result=s.run();assert.notEqual(result.status,0,result.stdout);assert.equal(fs.existsSync(path.join(s.dist,'review-assets/H02')),false);assert.deepEqual(fs.readFileSync(path.join(s.dist,'deployment-config.js')),before);assert.equal(fs.readFileSync(path.join(s.dist,'review-assets/H01/keep.txt'),'utf8'),'old-H01-assets');}
try{
 const ok=scenario('success'),before=fs.readFileSync(ok.sourceConfig);const missingGate=ok.run(false);assert.notEqual(missingGate.status,0);assert.equal(fs.existsSync(path.join(ok.dist,'review-assets/H02')),false);
 const result=ok.run();assert.equal(result.status,0,result.stderr);const report=JSON.parse(result.stdout);assert.equal(report.reviewAssets,9);assert.equal(report.semanticCueCount,44);assert.equal(report.hostingAuthenticationVerifiedByThisScript,false);assert.equal(report.productionActivated,false);
 for(const locale of Object.keys(titles)){const copied=path.join(ok.dist,'review-assets/H02/full',locale);assert.deepEqual(fs.readdirSync(copied).sort(),[`H02-Zanabun-${locale}-full-v01.mp4`,'poster.webp','transcript.json'].sort());for(const name of fs.readdirSync(copied))assert.deepEqual(fs.readFileSync(path.join(copied,name)),fs.readFileSync(path.join(ok.assets,locale,name)));}
 assert.deepEqual(fs.readFileSync(ok.sourceConfig),before);assert.equal(fs.readFileSync(path.join(ok.dist,'review-assets/H01/keep.txt'),'utf8'),'old-H01-assets');const enabled=fs.readFileSync(path.join(ok.dist,'deployment-config.js'),'utf8');assert.match(enabled,/ZANISTARAST_ENABLE_H01_REVIEW=true/);assert.match(enabled,/ZANISTARAST_ENABLE_H02_REVIEW=true/);assert.notEqual(ok.run().status,0);assert.equal(fs.readFileSync(path.join(ok.dist,'deployment-config.js'),'utf8'),enabled);
 const badSource=scenario('bad-source');changeTranscript(badSource,d=>d.sourceId='H01');rejected(badSource);
 const badLocale=scenario('wrong-locale');changeTranscript(badLocale,d=>d.narrationLanguage='en');rejected(badLocale);
 const missingText=scenario('missing-own-language');changeTranscript(missingText,d=>{delete d.segments[0].ku;d.segments[0].en='wrong locale'});rejected(missingText);
 const missingUnit=scenario('missing-unit');changeTranscript(missingUnit,d=>d.segments.pop());rejected(missingUnit);
 const chapterGap=scenario('chapter-gap');changeTranscript(chapterGap,d=>d.chapters[2].start+=1);rejected(chapterGap);
 const wrongChapter=scenario('wrong-chapter-window');changeTranscript(wrongChapter,d=>d.segments[0].chapterId='L02');rejected(wrongChapter);
 const vtt=scenario('extra-vtt');fs.writeFileSync(path.join(vtt.assets,'en','captions.vtt'),'WEBVTT');rejected(vtt);
 const extra=scenario('extra-private-file');fs.writeFileSync(path.join(extra.assets,'tr','private-receipt.json'),'{}');rejected(extra);
 const duplicate=scenario('duplicate-movie');fs.copyFileSync(path.join(duplicate.assets,'tr','H02-Zanabun-tr-full-v01.mp4'),path.join(duplicate.assets,'en','H02-Zanabun-en-full-v01.mp4'));rejected(duplicate);
 const oversize=scenario('oversize');const file=path.join(oversize.assets,'tr','H02-Zanabun-tr-full-v01.mp4'),fd=fs.openSync(file,'w');fs.ftruncateSync(fd,25*1024*1024+1);fs.closeSync(fd);rejected(oversize);
 console.log('H02 asset-adder contract tests PASS: owner flag, exactly nine allowed assets, existing H01/config preservation, source+locale identity, 14 chapters/44 cue windows, no extra files, distinct movies, hosting size limit and no overwrite. Synthetic package fixtures; no actual-media or browser acceptance claim.');
}finally{fs.rmSync(temp,{recursive:true,force:true});}

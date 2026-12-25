import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import crypto from 'node:crypto';
import {renderGapScene} from './gap_scene.mjs';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
sharp.concurrency(2);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const arg=(name,fallback)=>{const n=process.argv.indexOf(name);if(n<0)return fallback;if(!process.argv[n+1]||process.argv[n+1].startsWith('--'))throw Error(`Missing ${name}`);return process.argv[n+1];};
const LOCALE=arg('--locale',null);
const REVISION=Number(arg('--revision','4'));if(!Number.isInteger(REVISION)||REVISION<1)throw Error('Use a positive --revision.');
if(!['tr','en','ku'].includes(LOCALE))throw Error('Use --locale tr, en or ku.');
const TEXTS_PATH=path.resolve(arg('--texts',path.join(ROOT,'..','texts.json')));
const bundleText=await fs.readFile(TEXTS_PATH,'utf8');
const bundle=JSON.parse(bundleText);
const localized=bundle.locales[LOCALE];
const GAP_TEXTS_PATH=path.resolve(arg('--gap-texts',path.join(ROOT,'..','gap-texts.json')));
const gapBundleText=await fs.readFile(GAP_TEXTS_PATH,'utf8');
const gapBundle=JSON.parse(gapBundleText);
const gapLocale=gapBundle.locales[LOCALE];
const DICTIONARY={...localized.visuals,...gapLocale.visuals};
const keys=[...JSON.parse(await fs.readFile(path.join(ROOT,'visual-keys.json'),'utf8')).keys,...JSON.parse(await fs.readFile(path.join(ROOT,'gap-visual-keys.json'),'utf8')).keys];
for(const key of keys)if(typeof DICTIONARY[key]!=='string'||!DICTIONARY[key].trim())throw Error(`Missing ${LOCALE} visual key: ${key}`);
const OUT=path.resolve(arg('--output',path.join(ROOT,'..','output-v04',LOCALE,`video-only-v04.mp4`)));
const QA=path.resolve(arg('--qa-dir',path.join(ROOT,'..','output-v04','qa',LOCALE)));
await fs.mkdir(path.dirname(OUT),{recursive:true});await fs.mkdir(QA,{recursive:true});
await fs.writeFile(path.join(QA,'texts-render-source.json'),bundleText);
await fs.writeFile(path.join(QA,'gap-render-source.json'),gapBundleText);
const OFFICIAL_TITLE='Hebûn Ontolojisi';
const DISPLAY_AUTHOR='Veysi yê MALA SAF';
const LOCALIZED_TITLE=bundle.localizedTitles[LOCALE];
if(bundle.officialTitle!==OFFICIAL_TITLE||bundle.displayAuthor!==DISPLAY_AUTHOR||typeof LOCALIZED_TITLE!=='string')throw Error('Expected the approved official title and exact display author.');
const sourceIdentifier=`${DISPLAY_AUTHOR} · H01 v15-r01 · §§1–3.2`;
const exemptText=new Set(['A','B','C',LOCALIZED_TITLE,sourceIdentifier]);
function translate(s){if(Object.hasOwn(DICTIONARY,s))return DICTIONARY[s];if(exemptText.has(s))return s;throw Error(`Unlocalized visible text (${LOCALE}): ${s}`);}
const markupEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const fontWidths={};
for(const s of new Set([...Object.values(DICTIONARY),...exemptText])){
 fontWidths[s]={};
 for(const weight of ['regular','bold']){
  const font=weight==='bold'?'DejaVu Sans Bold 100':'DejaVu Sans 100';
  const info=await sharp({text:{text:markupEscape(s),font,dpi:72,rgba:true}}).metadata();
  fontWidths[s][weight]=info.width;
 }
}
const fittedTexts=new Map();
const C = {paper:'#f5f3ed',ink:'#173c43',teal:'#237b7c',indigo:'#53628c',green:'#b9d6ba',pale:'#e5eee3',blue:'#78b8c9',sand:'#ded7c4',line:'#a5beb4',white:'#fffef9',soft:'#e5e7f1',gold:'#b68b47'};
const FPS=25, FRAMES=2850;
const INSERT_AT=23.24,GAP_DURATION=30,DURATION=114;
const scenes=[
 {id:'M01',start:0,end:10.72,cues:['K01'],title:'Aynı destek, ayrı ağaçlar',motion:'Leaves sway independently; separate roots pulse; water particles move along the channel.'},
 {id:'M02',start:10.72,end:17.46,cues:['K02'],title:'Dallar uzanır, gölge ortaklaşır',motion:'Branches extend inward; leaf tips sway; shared shadow expands; water continues moving.'},
 {id:'M03',start:17.46,end:23.25,cues:['K03'],title:'Her ağacın kendi izi',motion:'Separate root traces are revealed; growth tips move; individual history markers travel.'},
 {id:'M04',start:23.25,end:31.44,cues:['K04'],title:'Değişen yetiler, aynı kişi',motion:'A stable abstract person-record card remains; learning pages move, a capacity sign grows and another fades.'},
 {id:'M05',start:31.44,end:43.38,cues:['K05'],title:'Sözün aidiyeti ve zaman izi',motion:'A moving promise-record token stays linked to the same person-record through past and present.'},
 {id:'M06',start:43.38,end:55.8,cues:['K06','K07'],title:'Ortak kaynakla ayrı varlık nasıl düşünülür?',motion:'Two independent being cards are traced inside a conceptual relationship frame; no source object, ray or layer.'},
 {id:'M07',start:55.8,end:65.2,cues:['K08'],title:'Bütünlük ve devamlılık nasıl araştırılır?',motion:'Part nodes move relative to one another; relational links update; a continuity marker travels along retained records.'},
 {id:'M08',start:65.2,end:84,cues:['K09','K10'],title:'Eylem ve sorumluluk soruları',motion:'Evidence-question cards are drawn and shift; from 73.08 seconds four concept cards gather in a common frame.'},
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
function text(x,y,key,size=28,color=C.ink,anchor='middle',weight=500){
 const s=translate(key);
 let maximumWidth=1120;
 if(x===38&&y===34)maximumWidth=1204;
 else if(x===38&&y===70)maximumWidth=1204;
 else if(x===38&&y===102)maximumWidth=770;
 else if(anchor==='end')maximumWidth=420;
 else if(anchor==='start')maximumWidth=800;
 else if(x===0&&y===11)maximumWidth=208;
 else if(x===0&&y===10)maximumWidth=188;
 else if(x===0&&y===72)maximumWidth=300;
 else if(x===265||x===1010)maximumWidth=300;
 const naturalWidth=fontWidths[s][weight>=600?'bold':'regular']*size/100;
 const actualSize=Math.min(size,size*maximumWidth/Math.max(1,naturalWidth));
 fittedTexts.set(key,{source:key,text:s,requestedSize:size,actualSize:Number(actualSize.toFixed(3)),maximumWidth});
 return `<text x="${x}" y="${y}" font-size="${actualSize}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}">${esc(s)}</text>`;
}
const rect=(x,y,w,h,fill=C.white,r=18,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
const line=(x1,y1,x2,y2,color=C.line,width=4,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
const circle=(x,y,r,fill=C.teal,stroke='none',extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3" ${extra}/>`;
const pth=(d,color=C.teal,width=4,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const group=(content,x=0,y=0,extra='')=>`<g transform="translate(${x} ${y})" ${extra}>${content}</g>`;
function leaf(x,y,t,i,color=C.green){const angle=20*Math.sin(t*1.8+i*.7);return `<ellipse cx="${x}" cy="${y}" rx="12" ry="5.5" fill="${color}" transform="rotate(${angle} ${x} ${y})"/>`;}
function tree(x,t,id,branch=1,rootFocus=false){
 let s='';
 const pulse=.72+.22*Math.sin(t*1.8+(id==='B'?1.2:0));
 const rootPaths=['M0 0 Q-25 22 -98 47','M0 0 Q25 19 102 50','M0 1 Q-7 30 -35 64','M0 2 Q15 35 47 66'];
 for(const d of rootPaths)s+=pth(d,rootFocus?C.indigo:C.teal,rootFocus?5:3,`opacity="${pulse}"`);
 s+=pth('M0 0 Q7 -62 0 -150',C.ink,15);
 s+=pth('M1 -62 Q-35 -98 -97 -149',C.ink,7)+pth('M0 -100 Q42 -122 93 -165',C.ink,7);
 const reach=65+80*ease(branch);
 s+=pth(`M0 -103 Q${id==='A'?70:-70} -154 ${id==='A'?reach:-reach} -153`,C.teal,5);
 for(let i=0;i<42;i++){
  const a=i*2.399963,rr=Math.sqrt((i+.5)/42);
  const xx=Math.cos(a)*124*rr, yy=-175+Math.sin(a)*72*rr;
  s+=leaf(xx,yy,t,i,id==='A'?(i%3?C.green:'#8ab690'):(i%3?'#a4c7bd':'#c7d8b4'));
 }
 s+=circle(0,-10,25,C.white,C.teal)+text(0,0,id,25,C.teal,'middle',700);
 return group(s,x,450);
}
function water(t){let s=pth('M120 552 C400 540 840 564 1160 549',C.blue,20);for(let i=0;i<28;i++){const q=((t*.09+i/28)%1);const x=120+1040*q,y=550+5*Math.sin(q*Math.PI*3);s+=circle(x,y,3.7,C.white,'none',`opacity="${.4+.45*Math.sin(q*Math.PI)}"`);}return s;}
function garden(t,variant,local){
 let s=rect(88,452,1104,108,C.sand,20)+pth('M90 452 Q650 442 1190 452','#c6c2ab',3);
 if(variant===2){const grow=ease(local/4);s+=`<ellipse cx="640" cy="445" rx="${150+grow*220}" ry="${19+grow*10}" fill="${C.teal}" opacity=".12"/>`;}
 s+=tree(360,t,'A',variant===2?local/4:.25,variant===3)+tree(920,t,'B',variant===2?local/4:.25,variant===3)+water(t);
 if(variant===1)s+=text(640,585,'Ortak toprak ve su, yerel destek ilişkisidir.',25);
 if(variant===2)s+=text(640,585,'Ortak etki, ayrı ağaçların yerini tutmaz.',25);
 if(variant===3){
  for(const x of [360,920]){s+=line(x-95,396,x+95,396,C.line,4);for(let j=0;j<4;j++)s+=circle(x-90+j*60,396,5,C.indigo);s+=circle(x-90+180*((local*.18)%1),396,9,C.gold);}
  s+=text(640,585,'Ayrı kökler · ayrı gelişim · ayrı geçmiş',25);
 }
 return s;
}
function book(x,y,t){return group(pth('M0 13 Q-24 -4 -52 0 V68 Q-25 61 0 78 Q24 61 52 68 V0 Q24 -4 0 13 Z',C.teal,5)+pth(`M0 13 Q${10*Math.sin(t*2)} 43 0 78`,C.indigo,3)+line(-40,20,-15,25,C.line,3)+line(16,25,40,20,C.line,3),x,y);}
function document(x,y,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})">${rect(-38,-45,76,92,C.white,9,C.indigo)+line(-22,-18,20,-18,C.indigo,4)+line(-22,0,20,0,C.line,4)+pth('M-20 22 Q-4 8 12 25 L23 14',C.teal,4)}</g>`;}
function personRecord(x,y){return group(rect(-105,-48,210,96,C.indigo,20)+text(0,10,'Aynı kişi',30,C.white,'middle',650),x,y);}
function abilities(t,u){
 let s=personRecord(640,332);
 const pulse=ease(u/4),loss=1-.65*ease((u-4)/3);
 s+=pth('M520 326 Q360 315 280 248',C.line,3)+pth('M760 326 Q900 312 1000 250',C.line,3);
 s+=book(265,220,t)+text(265,358,'Öğrenme',28);
 s+=group(line(-55,0,55,0,C.teal,10)+rect(-65,-35,18,70,C.teal,6)+rect(47,-35,18,70,C.teal,6),1010,257-14*pulse);
 s+=text(1010,358,'Güçlenme',28);
 let signs='';for(let i=0;i<5;i++){const a=i*Math.PI*2/5;signs+=circle(Math.cos(a)*43,Math.sin(a)*43,12,C.green,C.teal);}
 s+=group(`<g opacity="${loss}">${signs+circle(0,0,17,C.indigo)}</g>`,640,478)+text(640,568,'Bazen yeti kaybı · kimlik kaybı sonucu çizilmez',25);
 return s+text(640,148,'Simgesel bir yeti değişimi örneği',25,C.indigo);
}
function promise(t,u){
 const q=ease(u/11),x=210+860*q;
 let s=personRecord(640,204)+line(210,455,1070,455,C.teal,5)+line(210,445,210,465,C.teal,4)+line(1070,445,1070,465,C.teal,4);
 s+=text(210,507,'Önce',29)+text(1070,507,'Bugün',29);
 s+=document(210,350,.85)+document(1070,350,.85);
 s+=pth(`M640 252 Q640 305 ${x} 380`,C.indigo,3,`stroke-dasharray="7 8"`);
 s+=document(x,385+4*Math.sin(t*1.5),.8)+circle(x,455,11,C.gold);
 s+=text(640,560,'Bu örnekte, eski sözün aynı kişiye aidiyeti izlenir.',28);
 return s;
}
function beingCard(x,t,id){
 const q=8*Math.sin(t*1.6+(id==='B'?1:0));
 return group(rect(-170,-100,340,205,C.white,20,C.line)+circle(0,-16,43,id==='A'?C.green:C.soft,C.teal)+pth(`M-35 ${-15+q*.2} Q0 -58 35 -15`,C.indigo,3)+text(0,72,id==='A'?'Bu varlık':'Öteki varlık',29),x,353+q);
}
function sourceQuestion(t,u){
 const reveal=ease(u/2.4),dash=3020*(1-reveal);
 let s=rect(122,159,1036,358,'none',26,C.indigo).replace('stroke-width="2.5"',`stroke-width="3" stroke-dasharray="3020" stroke-dashoffset="${dash}"`);
 s+=rect(278,133,724,60,C.paper,6)+text(640,173,'Kurucu kaynakla ilişki sorusu',31,C.indigo,'middle',650);
 s+=beingCard(382,t,'A')+beingCard(898,t,'B');
 s+=text(640,567,'Hebûn’un ontolojik kaynak ilişkisi önerisi',26);
 return s;
}
function network(t,u){
 const nodes=Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7;return [640+190*Math.cos(a)+8*Math.sin(t+i),300+125*Math.sin(a)+7*Math.cos(t*.8+i)];});
 let s='';for(let i=0;i<7;i++){for(const d of [1,3]){const j=(i+d)%7;s+=line(...nodes[i],...nodes[j],C.line,3,`opacity="${.35+.4*ease(u/3)}"`);}}
 s+=`<ellipse cx="640" cy="300" rx="285" ry="172" fill="none" stroke="${C.indigo}" stroke-width="3" stroke-dasharray="12 12"/>`;
 for(let i=0;i<7;i++)s+=circle(nodes[i][0],nodes[i][1],19,i%2?C.green:C.soft,C.teal);
 s+=text(640,500,'Parça · ilişki · bütün',29,C.indigo);
 s+=line(265,535,1015,535,C.teal,4);for(let i=0;i<5;i++)s+=circle(265+i*187.5,535,6,C.line);
 s+=circle(265+750*((u/8.6)%1),535,11,C.gold)+text(640,586,'Devamlılık için iz araştırılır.',25);
 return s;
}
function questionCard(x,y,label,t,i){const dy=5*Math.sin(t*1.4+i);return group(rect(-117,-62,234,124,i%2?C.soft:C.pale,18,C.line)+text(0,11,label,29,C.ink,'middle',650),x,y+dy);}
function responsibility(t,u){
 if(t<73.08){
  let s=text(640,147,'Hangi bilgiye dayanarak değerlendiriyoruz?',29,C.indigo);
  const labels=['Bilgi?','İmkân?','Tercih?','Eylem?'];
  for(let i=0;i<4;i++){const x=210+i*286;const show=ease((u-i*.3)/1.2);s+=`<g opacity="${show}" transform="translate(0 ${20*(1-show)})">${questionCard(x,285,labels[i],t,i)}</g>`;s+=line(x,360,640,433,C.line,2.5);}
  s+=rect(421,420,438,85,C.indigo,18)+text(640,473,'Sorumluluk?',33,C.white,'middle',650);
  return s+text(640,568,'Sorumluluk için koşulları ve dayanakları araştırmak',26);
 }
 const v=t-73.08,labels=['Kaynak','Tekillik','Bütünlük','Sorumluluk'];
 let s=rect(93,160,1094,342,'none',24,C.indigo)+text(640,199,'Hebûn’un aynı çerçevede düşünme önerisi',29,C.indigo);
 for(let i=0;i<4;i++){
  const x=211+i*286+10*Math.sin(v*.6+i),y=345+10*Math.sin(v*.8+i*.6);
  s+=questionCard(x,y,labels[i],t,i);
  s+=circle(x+75*Math.cos(v+i),y-98,5,C.gold);
 }
 s+=text(640,565,t>81.6?'Soruyu ve dayanağını birlikte araştırmak':'Hebûn’un kavramsal çerçeve önerisi',25);
 return s;
}
function sceneBody(index,t){const u=t-scenes[index].start;switch(index){case 0:return garden(t,1,u);case 1:return garden(t,2,u);case 2:return garden(t,3,u);case 3:return abilities(t,u);case 4:return promise(t,u);case 5:return sourceQuestion(t,u);case 6:return network(t,u);default:return responsibility(t,u);}}
function baseContent(t){
 let i=scenes.findIndex(s=>t>=s.start&&t<s.end);if(i<0)i=scenes.length-1;
 const blend=i?ease((t-scenes[i].start)/.32):1;
 let body=i&&blend<1?`<g opacity="${1-blend}">${sceneBody(i-1,t)}</g>`:'';
 body+=`<g opacity="${blend}">${sceneBody(i,t)}</g>`;
 const title=i===7&&t>=73.08?'Kaynak · tekillik · bütünlük · sorumluluk':scenes[i].title;
 return {body,title};
}
function frameSvg(t){
 let body,title;
 if(t>=INSERT_AT&&t<INSERT_AT+GAP_DURATION){
  const u=t-INSERT_AT;
  body=renderGapScene({u,t,C,rect,pth,line,circle,text,group,tree,water,leaf});
  title=u<12.5?'Yapraklar değişir, ağaç sürer':'Kesilen dal köklenir';
  if(u>29.68){const q=ease((u-29.68)/.32);body=`<g opacity="${1-q}">${body}</g><g opacity="${q}">${baseContent(INSERT_AT).body}</g>`;title=scenes[3].title;}
 }else{
  const oldTime=t<INSERT_AT?t:t-GAP_DURATION;
  ({body,title}=baseContent(oldTime));
  if(t>=INSERT_AT+GAP_DURATION&&oldTime<scenes[3].start)title=scenes[3].title;
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" lang="${LOCALE}"><style>text{font-family:DejaVu Sans,Arial,sans-serif}</style>${rect(0,0,1280,720,C.paper,0)}${body}${rect(0,0,1280,112,C.ink,0)}${text(38,34,LOCALIZED_TITLE,32,C.white,'start',700)}${text(38,70,title,26,C.white,'start',600)}${text(38,102,sourceIdentifier,24,'#d2e4db','start')}${text(1238,102,'Kavramsal temsil',24,'#d2e4db','end')}${rect(0,610,1280,110,C.ink,0)}</svg>`;
}
async function snapshots(){
 const dir=path.join(QA,'keyframes');await fs.mkdir(dir,{recursive:true});
 const times=[0,3,12,15,20,22,25,28,33,35.74,38,43,48,52,53,53.24,55,65,68,80,90,94,100,108,113];
 for(const t of times){const svg=frameSvg(t);await fs.writeFile(path.join(dir,`t${String(t).padStart(2,'0')}.svg`),svg);await sharp(Buffer.from(svg)).png().toFile(path.join(dir,`t${String(t).padStart(2,'0')}.png`));}
 const pairs=[];for(const t of [3,12,20,25,28,38,43,48,55,68,80,90,100,108]){
  const a=await sharp(Buffer.from(frameSvg(t))).raw().toBuffer();const b=await sharp(Buffer.from(frameSvg(t+.8))).raw().toBuffer();let different=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>15)different++;
  await sharp(Buffer.from(frameSvg(t+.8))).png().toFile(path.join(dir,`t${t}-plus080.png`));pairs.push({first:t,second:t+.8,pixelDifferenceCount:different});
 }
 await fs.writeFile(path.join(QA,'motion-pairs.json'),JSON.stringify({note:'Frame differences are a technical motion signal, not scientific evidence or a substitute for object-level review.',pairs},null,2)+'\n');
}
const narration=localized.narration;
if(narration.length!==10||narration.some(c=>!(c.end>c.start))||(narration.at(-1).end>84||narration.at(-1).end<73))throw Error('Expected the matched 84-second/10-cue source.');
const plan={sourceId:'H01',sourceVersion:'v15-r01',sourceLocator:'§§1–3.2',locale:LOCALE,renderRevision:REVISION,parentRepresentationVersion:'title-author-v03',officialTitle:OFFICIAL_TITLE,localizedTitle:LOCALIZED_TITLE,displayAuthor:DISPLAY_AUTHOR,scope:'B01 narration completed by inserting the exact omitted P02 into the existing sample; not complete nine-chapter H01 production',state:'RENDER_CANDIDATE',narrationLanguage:LOCALE==='ku'?'kmr':LOCALE,durationSeconds:114,fps:25,frames:2850,textBundleSha256:crypto.createHash('sha256').update(bundleText).digest('hex'),sourceInputSnapshot:'texts-render-source.json',narrationSceneSemanticSync:'PENDING',sourceRelationship:'Localized instructional vector animation based on the existing H01 public explanation; not experimental proof.',presenter:false,faces:false,photos:false,newAudio:false,audioPolicy:'COPY_ASSEMBLED_B01_V04_AAC',subtitleTracks:0,sourceBand:{y:0,height:112},insert:{atSeconds:INSERT_AT,durationSeconds:GAP_DURATION,frames:750,prefixSourceFrames:581,suffixSourceFrames:1519,gapTextSha256:crypto.createHash('sha256').update(gapBundleText).digest('hex'),gapSourceSnapshot:'gap-render-source.json',visualPhases:[{start:23.24,end:35.74,title:translate('Yapraklar değişir, ağaç sürer')},{start:35.74,end:53.24,title:translate('Kesilen dal köklenir')}],endTransition:'Crossfade only the final 0.32 seconds of the new insert into the retained source frame; retained source body frames remain unchanged.'},retainedScenes:scenes.map(s=>({...s,title:translate(s.title)}))};
await fs.writeFile(path.join(QA,'scene-plan.json'),JSON.stringify(plan,null,2)+'\n');
if(!process.argv.includes('--render-only'))await snapshots();
await fs.writeFile(path.join(QA,'visible-text-layout.json'),JSON.stringify({locale:LOCALE,allKeysProvided:keys.every(k=>typeof DICTIONARY[k]==='string'),font:'DejaVu Sans',measureMethod:'Sharp/Pango raster text width at 100px, scaled to SVG size',items:[...fittedTexts.values()]},null,2)+'\n');
await sharp(Buffer.from(frameSvg(3))).webp({quality:86}).toFile(path.join(path.dirname(OUT),'poster.webp'));
console.log(`Plan and keyframes ready for ${LOCALE}.`);
if(process.argv.includes('--snapshots-only'))process.exit(0);
try{await fs.access(OUT);throw Error('Output exists; preserve the current candidate.');}catch(e){if(e.code!=='ENOENT')throw e;}
const ff=spawn('ffmpeg',['-hide_banner','-loglevel','warning','-stats','-stats_period','10','-nostdin','-n','-f','image2pipe','-vcodec','png','-framerate','25','-i','pipe:0','-an','-frames:v',String(FRAMES),'-r','25','-fps_mode','cfr','-c:v','libx264','-preset','fast','-crf','23','-maxrate','800k','-bufsize','1600k','-threads','2','-g','50','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.0','-video_track_timescale','25000','-movflags','+faststart',OUT],{stdio:['pipe','inherit','inherit']});
ff.stdin.on('error',e=>{if(e.code!=='EPIPE')throw e;});
const began=Date.now();
for(let n=0;n<FRAMES;n++){
 const png=await sharp(Buffer.from(frameSvg(n/FPS))).png({compressionLevel:1,adaptiveFiltering:false}).toBuffer();
 if(!ff.stdin.write(png))await once(ff.stdin,'drain');
 if(n%250===0)console.log(`Rendered ${n}/${FRAMES} frames in ${((Date.now()-began)/1000).toFixed(1)}s`);
}
ff.stdin.end();const [code]=await once(ff,'close');if(code!==0)throw Error(`FFmpeg exit ${code}`);
await fs.writeFile(path.join(QA,'visible-text-layout.json'),JSON.stringify({locale:LOCALE,allKeysProvided:keys.every(k=>typeof DICTIONARY[k]==='string'),font:'DejaVu Sans',measureMethod:'Sharp/Pango raster text width at 100px, scaled to SVG size',items:[...fittedTexts.values()]},null,2)+'\n');
console.log(`Video-only render complete: ${OUT}; ${((Date.now()-began)/1000).toFixed(1)}s`);

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const args=process.argv.slice(2),appSource=path.dirname(fileURLToPath(import.meta.url));
const get=flag=>{const i=args.indexOf(flag);return i<0?null:args[i+1];};
const outputArg=get('--output'),assetsArg=get('--h02-assets');
if(!outputArg||!assetsArg||!args.includes('--owner-private'))throw Error('Use --output EXISTING_DIST --h02-assets H02_OUTPUT --owner-private after verifying owner-only hosting.');
const allowed=new Set(['--output','--h02-assets','--owner-private']);
for(let i=0;i<args.length;i++){if(!allowed.has(args[i]))throw Error('Unknown option '+args[i]);if(args[i]!=='--owner-private')i++;}
const output=path.resolve(outputArg),assets=path.resolve(assetsArg),target=path.join(output,'review-assets/H02');
const titles={tr:'Zanabûn Epistemolojisi',en:'Zanabûn Epistemology',ku:'Epîstemolojiya Zanabûnê'},locales=Object.keys(titles);
const maxBytes=25*1024*1024,sourceCommit='21ac9523c8156a9a9cd56f2b766c54c4eb8b3479';
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const has=file=>fs.existsSync(file);
const directory=file=>{const s=fs.lstatSync(file);if(s.isSymbolicLink()||!s.isDirectory())throw Error('Expected regular directory: '+file);};
const regular=file=>{const s=fs.lstatSync(file);if(s.isSymbolicLink()||!s.isFile()||s.size<=0)throw Error('Expected nonempty regular asset: '+file);if(s.size>maxBytes)throw Error('Asset exceeds the 25MiB hosting limit: '+file);return s;};
const sameMembers=(actual,expected)=>actual.length===expected.length&&actual.slice().sort().every((v,i)=>v===expected.slice().sort()[i]);
const normalize=v=>['kmr','kur'].includes(v)?'ku':v;
const bounded=(v,label)=>{if(!Array.isArray(v)||!v.length||v.some(s=>typeof s!=='string'||!s.trim()))throw Error('Missing source locations: '+label);};
const chapterIds=Array.from({length:14},(_,i)=>'L'+String(i+1).padStart(2,'0'));
const expectedCueIds=chapterIds.flatMap(id=>Array.from({length:['L08','L14'].includes(id)?4:3},(_,i)=>id+'-S'+String(i+1).padStart(2,'0')));

directory(output);directory(assets);
if(fs.realpathSync(output)===fs.realpathSync(appSource)||output.startsWith(appSource+path.sep))throw Error('Keep generated distribution output outside application source.');
if(output===assets||output.startsWith(assets+path.sep)||assets.startsWith(output+path.sep))throw Error('Keep the source media and output distribution separate.');
regular(path.join(output,'index.html'));regular(path.join(output,'deployment-config.js'));
if(has(path.join(output,'review-assets')))directory(path.join(output,'review-assets'));
if(has(target))throw Error('H02 destination already exists; preserve that version rather than overwrite it.');
if(!sameMembers(fs.readdirSync(assets),locales))throw Error('H02 asset root must contain exactly the three locale directories.');
const config=path.join(output,'deployment-config.js'),oldConfig=fs.readFileSync(config);
if(/ZANISTARAST_ENABLE_H02_REVIEW\s*=\s*true\b/.test(oldConfig.toString('utf8')))throw Error('Output already enables H02 review; use an unchanged distribution copy.');

const verified=[];
for(const locale of locales){
 const folder=path.join(assets,locale),movie=`H02-Zanabun-${locale}-full-v01.mp4`,names=[movie,'poster.webp','transcript.json'];directory(folder);
 if(!sameMembers(fs.readdirSync(folder),names))throw Error('Locale folder must contain only its movie, poster and transcript: '+locale);
 const files=names.map(name=>{const file=path.join(folder,name),s=regular(file);return{name,file,bytes:s.size,sha256:sha(file)};});
 const data=JSON.parse(fs.readFileSync(path.join(folder,'transcript.json'),'utf8'));
 if(data.sourceId!=='H02'||data.sourceVersion!=='v13-r01')throw Error('Transcript scientific source identity/version mismatch: '+locale);
 if(data.officialTitle!==titles.tr||data.localizedTitle!==titles[locale]||data.displayAuthor!=='Veysi yê MALA SAF')throw Error('Transcript title/author identity mismatch: '+locale);
 if(data.productionTitle!==undefined&&data.productionTitle!==titles.tr)throw Error('Transcript production title mismatch: '+locale);
 if(data.authorDisplayName!==undefined&&data.authorDisplayName!=='Veysi yê MALA SAF')throw Error('Transcript author display mismatch: '+locale);
 if(data.sourceCommit!==undefined&&data.sourceCommit!==sourceCommit)throw Error('Transcript source commit mismatch: '+locale);
 if(normalize(data.narrationLanguage)!==locale||normalize(data.mediaLocale)!==locale)throw Error('Transcript locale mismatch: '+locale);
 if(data.defaultPlaybackRate!==1.25||data.subtitleTracks!==0)throw Error('Transcript player/caption contract mismatch: '+locale);
 const duration=data.audioDurationSeconds??data.durationSeconds;
 if(!Number.isFinite(duration)||duration<=0||data.durationSeconds!==undefined&&Math.abs(data.durationSeconds-duration)>.05)throw Error('Invalid actual media duration: '+locale);
 if(!Array.isArray(data.chapters)||data.chapters.length!==14)throw Error('Expected fourteen complete chapters: '+locale);
 const chapters=new Map();let previous=0;
 for(let i=0;i<data.chapters.length;i++){
  const c=data.chapters[i];
  if(c.id!==chapterIds[i]||typeof c.title!=='string'||!c.title.trim()||!Number.isFinite(c.start)||!Number.isFinite(c.end)||Math.abs(c.start-previous)>.05||c.end<=c.start||c.end>duration+.05)throw Error('Invalid chapter continuity or identity: '+locale);
  bounded(c.sourceLocators,c.id);chapters.set(c.id,c);previous=c.end;
 }
 if(Math.abs(previous-duration)>.05)throw Error('Chapters must cover the complete media: '+locale);
 if(!Array.isArray(data.segments)||data.segments.length!==44)throw Error('Expected forty-four semantic transcript units: '+locale);
 previous=0;
 for(let i=0;i<data.segments.length;i++){
  const c=data.segments[i],chapter=chapters.get(c.chapterId);
  if(c.id!==expectedCueIds[i]||!chapter||!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<previous-.000001||c.end<=c.start||c.start<chapter.start-.05||c.end>chapter.end+.05||typeof c[locale]!=='string'||!c[locale].trim())throw Error('Invalid semantic cue window, chapter, identity or locale text: '+locale);
  if(c.text!==undefined&&c.text!==c[locale])throw Error('Generic transcript text differs from locale text: '+locale);
  if(locales.some(other=>other!==locale&&c[other]!==undefined))throw Error('Foreign locale cue field in single-language transcript: '+locale);
  bounded(c.sourceLocators,c.id);previous=c.end;
 }
 verified.push({locale,source:folder,movie,durationSeconds:duration,files});
}
if(new Set(verified.map(v=>v.files.find(f=>f.name===v.movie).sha256)).size!==3)throw Error('All three locales must have distinct movie media.');

const stage=path.join(output,'.h02-assets-stage-'+crypto.randomUUID()),configStage=path.join(output,'.h02-config-stage-'+crypto.randomUUID());
let targetCreated=false;
try{
 fs.mkdirSync(stage);
 for(const item of verified){const dest=path.join(stage,'full',item.locale);fs.mkdirSync(dest,{recursive:true});for(const file of item.files){const to=path.join(dest,file.name);fs.copyFileSync(file.file,to,fs.constants.COPYFILE_EXCL);if(sha(to)!==file.sha256)throw Error('Copied asset digest mismatch.');}}
 fs.writeFileSync(configStage,Buffer.concat([oldConfig,Buffer.from('\n// Owner-private H02 author review; hosting authentication and admission remain separate.\nglobalThis.ZANISTARAST_ENABLE_H02_REVIEW=true;\n')]),{flag:'wx'});
 fs.mkdirSync(path.dirname(target),{recursive:true});
 fs.renameSync(stage,target);targetCreated=true;
 fs.renameSync(configStage,config);
}catch(error){
 if(targetCreated)fs.rmSync(target,{recursive:true,force:true});
 throw error;
}finally{
 fs.rmSync(stage,{recursive:true,force:true});fs.rmSync(configStage,{force:true});
}
console.log(JSON.stringify({reviewAssets:9,sourceId:'H02',sourceVersion:'v13-r01',primaryCut:'full',chapterCount:14,semanticCueCount:44,defaultPlaybackRate:1.25,ownerPrivateReview:true,hostingAuthenticationVerifiedByThisScript:false,productionActivated:false,sourceRuntimeConfigurationModified:false,captionTracksAdded:false,media:verified.map(({locale,durationSeconds,movie,files})=>({locale,durationSeconds,watchSecondsAt125x:durationSeconds/1.25,movieSha256:files.find(f=>f.name===movie).sha256,files:files.map(({name,bytes,sha256})=>({name,bytes,sha256}))})),verificationScope:'Packaging identity, source, declared locale text, chapter/cue windows and byte integrity only; this does not replace final-media decode, listening, native-language, semantic-sync, author or browser/device acceptance.'}));

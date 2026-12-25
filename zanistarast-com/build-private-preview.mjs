import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url)),args=process.argv.slice(2);
const value=flag=>{const i=args.indexOf(flag);return i<0?null:args[i+1];};
const outputArg=value('--output'),shortArg=value('--h01-assets'),fullArg=value('--h01-full-assets');
if(!outputArg||!shortArg||!fullArg||!args.includes('--owner-private'))throw Error('Use --output, --h01-assets, --h01-full-assets and --owner-private after verifying owner-only hosting.');
const output=path.resolve(outputArg),shortRoot=path.resolve(shortArg),fullRoot=path.resolve(fullArg);
if(output===root||output.startsWith(root+path.sep))throw Error('Keep build output outside application source.');
if(fs.existsSync(output)&&fs.readdirSync(output).length)throw Error('Output must be empty.');
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const verified=[];
for(const locale of ['tr','en','ku'])for(const cut of ['short','full']){
 const source=path.join(cut==='short'?shortRoot:fullRoot,locale),movie=`H01-Hebun-${locale}-${cut==='short'?'v04':'full-v01'}.mp4`,transcript=cut==='short'?'captions.json':'transcript.json',files=[movie,'poster.webp',transcript];
 for(const name of files){const p=path.join(source,name);if(!fs.statSync(p).isFile()||fs.statSync(p).size<=0)throw Error('Missing/empty media '+p);if(fs.statSync(p).size>25*1024*1024)throw Error('Asset exceeds hosting limit: '+name);}
 const data=JSON.parse(fs.readFileSync(path.join(source,transcript),'utf8')),declared=data.mediaLocale??data.narrationLanguage;
 if((['kmr','kur'].includes(declared)?'ku':declared)!==locale)throw Error('Transcript locale mismatch');
 const duration=data.audioDurationSeconds??data.durationSeconds;
 if(!Number.isFinite(duration)||duration<=0)throw Error('Missing actual duration');
 if(cut==='full'&&(duration/1.25<12*60||duration/1.25>21*60))throw Error('Full video must be within requested12–21minutes at1.25×');
 if(!Array.isArray(data.segments)||data.segments.length===0)throw Error('Empty transcript');
 let last=0;for(const c of data.segments){if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<last||c.end<=c.start||c.end>duration+.05||typeof c[locale]!=='string'||!c[locale].trim())throw Error('Invalid transcript segment');last=c.end;}
 if(cut==='full'){
  if(!Array.isArray(data.chapters)||data.chapters.length!==12)throw Error('Expected12 complete chapters');
  let end=0;const ids=new Set();for(const c of data.chapters){if(ids.has(c.id)||!c.id||typeof c.title!=='string'||!c.title.trim()||!Number.isFinite(c.start)||!Number.isFinite(c.end)||Math.abs(c.start-end)>.08||c.end<=c.start)throw Error('Invalid chapter continuity');ids.add(c.id);end=c.end;}
  if(Math.abs(end-duration)>.08)throw Error('Chapters must cover full media');
 }
 verified.push({locale,cut,source,movie,files,durationSeconds:duration,movieSha256:digest(path.join(source,movie))});
}
if(new Set(verified.map(x=>x.movieSha256)).size!==6)throw Error('Each language/cut must have distinct actual media');
fs.mkdirSync(output,{recursive:true});
const runtime=fs.readdirSync(root).filter(name=>name==='index.html'||/\.(?:js|css|webmanifest)$/.test(name));
for(const name of runtime)fs.copyFileSync(path.join(root,name),path.join(output,name));
fs.appendFileSync(path.join(output,'deployment-config.js'),'\n// Owner-only review; catalog and production API remain separate.\nglobalThis.ZANISTARAST_ENABLE_H01_REVIEW=true;\n');
for(const item of verified){const target=path.join(output,'review-assets/H01',...(item.cut==='full'?['full']:[]),item.locale);fs.mkdirSync(target,{recursive:true});for(const name of item.files)fs.copyFileSync(path.join(item.source,name),path.join(target,name));}
console.log(JSON.stringify({runtimeFiles:runtime.length,reviewAssets:18,primaryCut:'full',chapterCount:12,videoDefault:'tr',captionsEnabled:false,nativeControlsOnly:false,nativeVideoControls:true,speedSelector:true,seekSlider:true,customFullscreenButton:false,defaultPlaybackRate:1.25,ownerPrivateReview:true,productionActivated:false,media:verified.map(({locale,cut,movieSha256,durationSeconds})=>({locale,cut,movieSha256,durationSeconds,watchSecondsAt125x:durationSeconds/1.25}))}));


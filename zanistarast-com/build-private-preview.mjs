import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url)),args=process.argv.slice(2);
const value=flag=>{const i=args.indexOf(flag);return i<0?null:args[i+1];};
const outputArg=value('--output'),assetArg=value('--h01-assets');
if(!outputArg||!assetArg||!args.includes('--owner-private'))throw new Error('Use --output <empty static directory> --h01-assets <three locale directories> --owner-private only after verifying owner-only hosting.');
const output=path.resolve(outputArg),assets=path.resolve(assetArg);
if(output===root||output.startsWith(root+path.sep))throw new Error('Keep generated output outside the source application.');
if(fs.existsSync(output)&&fs.readdirSync(output).length)throw new Error('The output directory must be empty.');
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const locales=['tr','en','ku'],verified=[];
for(const locale of locales){
 const directory=path.join(assets,locale),movie=`H01-Hebun-${locale}-v01.mp4`;
 const files=[movie,'poster.webp','captions.json','captions.en.vtt','captions.tr.vtt'];
 for(const file of files){const source=path.join(directory,file);if(!fs.existsSync(source)||!fs.statSync(source).isFile())throw new Error(`Missing H01 ${locale} asset: ${file}`);}
 const cues=JSON.parse(fs.readFileSync(path.join(directory,'captions.json'),'utf8'));
 const declared=cues.mediaLocale??cues.narrationLanguage,normalized=declared==='kmr'||declared==='kur'?'ku':declared;
 if(normalized!==locale)throw new Error('H01 caption/media locale mismatch: '+locale);
 let end=0;
 if(!Array.isArray(cues.segments)||cues.segments.length!==10)throw new Error('Expected ten H01 caption segments: '+locale);
 for(const cue of cues.segments){if(!Number.isFinite(cue.start)||!Number.isFinite(cue.end)||cue.start<end||cue.end<=cue.start||typeof cue.en!=='string'||!cue.en.trim()||typeof cue.tr!=='string'||!cue.tr.trim()||typeof cue[locale]!=='string'||!cue[locale].trim())throw new Error('Invalid H01 caption timing/text: '+locale);end=cue.end;}
 const duration=cues.audioDurationSeconds??cues.durationSeconds;
 if(!Number.isFinite(duration)||duration<=0||end>duration+.05)throw new Error('Invalid H01 declared duration: '+locale);
 for(const language of ['en','tr'])if(!fs.readFileSync(path.join(directory,`captions.${language}.vtt`),'utf8').startsWith('WEBVTT'))throw new Error('Invalid H01 subtitle file: '+locale+'/'+language);
 verified.push({locale,files,movie,movieSha256:digest(path.join(directory,movie)),captionSha256:digest(path.join(directory,'captions.json')),durationSeconds:duration});
}
if(new Set(verified.map(x=>x.movieSha256)).size!==locales.length)throw new Error('Each H01 video language requires its own movie.');
fs.mkdirSync(output,{recursive:true});
const runtime=fs.readdirSync(root).filter(name=>name==='index.html'||name.endsWith('.js')||name.endsWith('.css')||name.endsWith('.webmanifest'));
for(const name of runtime)fs.copyFileSync(path.join(root,name),path.join(output,name));
fs.appendFileSync(path.join(output,'deployment-config.js'),'\n// Enabled only for the verified owner-only application preview.\nglobalThis.ZANISTARAST_ENABLE_H01_REVIEW=true;\n');
for(const entry of verified){const target=path.join(output,'review-assets','H01',entry.locale);fs.mkdirSync(target,{recursive:true});for(const name of entry.files)fs.copyFileSync(path.join(assets,entry.locale,name),path.join(target,name));}
console.log(JSON.stringify({runtimeFiles:runtime.length,reviewAssets:verified.reduce((n,x)=>n+x.files.length,0),videoDefault:'tr',captionDefaults:{tr:'tr',en:'en',ku:'off'},ownerPrivateReview:true,productionActivated:false,mediaByLocale:verified.map(({locale,movieSha256,captionSha256,durationSeconds})=>({locale,movieSha256,captionSha256,durationSeconds}))}));

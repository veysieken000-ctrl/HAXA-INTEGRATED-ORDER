import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const value = flag => {const i=args.indexOf(flag); return i<0?null:args[i+1];};
const outputArg=value('--output'), assetArg=value('--h01-assets');
if (!outputArg || !assetArg || !args.includes('--owner-private')) {
  throw new Error('Use --output <empty static directory> --h01-assets <existing H01 files> --owner-private only after verifying owner-only hosting.');
}
const output=path.resolve(outputArg), assets=path.resolve(assetArg);
if (output===root || output.startsWith(root+path.sep)) throw new Error('Keep generated output outside the source application.');
if (fs.existsSync(output) && fs.readdirSync(output).length) throw new Error('The output directory must be empty.');
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const files=[
  'H01-Hebun-Hareketli-Deneme-v01.mp4',
  'H01-Hebun-Hareketli-Deneme-v01.webp',
  'captions.json','captions.en.vtt','captions.tr.vtt'
];
for (const file of files) if(!fs.statSync(path.join(assets,file)).isFile())throw new Error('Missing H01 asset: '+file);
if(digest(path.join(assets,files[0]))!=='65c467fb6d89d01904d01241709e566fce32e502cb2ed0ea22f20258ba63e2cd')throw new Error('Unexpected H01 movie version.');
if(digest(path.join(assets,'captions.json'))!=='55300e6e2525449fe20ffa705693ae92972dbe1cfb2e9c16d57c465420a5e614')throw new Error('Unexpected H01 captions.');
fs.mkdirSync(output,{recursive:true});
const runtime=fs.readdirSync(root).filter(name=>name==='index.html'||name.endsWith('.js')||name.endsWith('.css')||name.endsWith('.webmanifest'));
for(const name of runtime)fs.copyFileSync(path.join(root,name),path.join(output,name));
const config=path.join(output,'deployment-config.js');
fs.appendFileSync(config,'\n// Enabled only for the verified owner-only application preview.\nglobalThis.ZANISTARAST_ENABLE_H01_REVIEW=true;\n');
const target=path.join(output,'review-assets','H01');fs.mkdirSync(target,{recursive:true});
for(const name of files)fs.copyFileSync(path.join(assets,name),path.join(target,name));
console.log(JSON.stringify({runtimeFiles:runtime.length,reviewAssets:files.length,ownerPrivateReview:true,productionActivated:false,movieSha256:digest(path.join(target,files[0]))}));

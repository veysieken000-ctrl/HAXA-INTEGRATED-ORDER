import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);const sharp=require('sharp');
const qa=process.argv[2];if(!qa)throw Error('Pass the locale QA directory.');
const times=[3,12,20,25,38,50,60,70,78];const images=[];
for(let i=0;i<times.length;i++){
 const input=await sharp(path.join(qa,'decoded-frames',`t${times[i]}.png`)).resize(640,360).png().toBuffer();
 images.push({input,left:i%2*640,top:Math.floor(i/2)*360});
}
await sharp({create:{width:1280,height:1800,channels:3,background:'#153a40'}}).composite(images).png().toFile(path.join(qa,'contact-sheet.png'));
console.log(path.join(qa,'contact-sheet.png'));

import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LANGUAGES,registry,videos,findVideo,seriesVideos,nextVideo,watchHref,parseRoute} from './video-catalog.js';
import {validateRegistry,articleMembership} from './series-registry.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const html=read('./index.html'),app=read('./video-app.js'),css=read('./video-app.css'),sw=read('./sw.js');
const languages=['tr','en','ku'],articleIds=['H01','H02','H03'];
assert.deepEqual(Object.keys(LANGUAGES),languages);
assert.equal(validateRegistry(registry),true);
assert.equal(registry.verifiedArticleCount,75);
const entries=registry.series.flatMap(series=>series.entries.map(entry=>({series,entry})));
assert.equal(entries.length,75);
assert.equal(new Set(entries.map(({entry})=>entry.articleId)).size,75);
for(const series of registry.series){
 const numbers=series.entries.map(entry=>entry.number);
 assert.equal(new Set(numbers).size,numbers.length);
 assert.ok(numbers.every(number=>Number.isSafeInteger(number)&&number>0));
}
for(const [articleId,number] of [['H01',1],['VAROLMA-DUZEN-SISTEM-01',2],['H04',3]]){
 const member=articleMembership(registry,articleId);
 assert.equal(member.series.id,'zs-hebun');assert.equal(member.entry.number,number);
}

assert.equal(videos.length,10,'Nine main films and the existing Turkish application film');
assert.equal(new Set(videos.map(video=>video.id)).size,10);
assert.equal(videos.filter(video=>video.part==='full').length,9);
for(const articleId of articleIds)for(const language of languages){
 const video=findVideo(articleId,language);
 assert.ok(video,`${articleId}/${language} must have its own full film`);
 assert.equal(video.articleId,articleId);assert.equal(video.language,language);
 assert.deepEqual(parseRoute(watchHref(articleId,language)),{kind:'watch',articleId,language,part:'full',short:false});
 const readUrl=new URL(video.readUrl);
 assert.equal(readUrl.origin,'https://veysieken000-ctrl.github.io');
 assert.equal(readUrl.pathname,`/zanistarast-ai-native-model/publications/${articleId}/${video.sourceVersion}/${language}.html`);
 assert.equal(video.number,articleMembership(registry,articleId).entry.number);
 assert.ok(video.title.includes(`(${articleMembership(registry,articleId).series.label} ${video.number})`));
 assert.ok(video.chapters.length>0);
 assert.equal(video.chapters[0].start,0);
 assert.ok(Math.abs(video.chapters.at(-1).end-video.duration)<.1);
 for(let i=0;i<video.chapters.length;i++){
  const chapter=video.chapters[i];assert.ok(chapter.end>chapter.start);
  if(i)assert.ok(Math.abs(chapter.start-video.chapters[i-1].end)<.1);
 }
 const list=seriesVideos(video.seriesId,language);
 assert.ok(list.some(item=>item.id===video.id));
 assert.ok(list.every(item=>item.language===language&&item.seriesId===video.seriesId));
 const legacy=`#/review/${articleId}-motion-visual-v01?lang=${language}`;
 assert.deepEqual(parseRoute(legacy),{kind:'redirect',href:watchHref(articleId,language)});
}
const application=findVideo('H03','tr','application');
assert.ok(application);assert.equal(application.language,'tr');assert.equal(application.articleId,'H03');
assert.equal(findVideo('H03','en','application'),null);assert.equal(findVideo('H03','ku','application'),null);
assert.match(read('./rasterast-21yy.html'),/#\/watch\/H03\/tr\?part=application/);
for(const language of languages){
 assert.equal(findVideo('VAROLMA-DUZEN-SISTEM-01',language),null);
 assert.equal(nextVideo(findVideo('H01',language)),null,'Do not skip the unfinished second Hebûn article');
 assert.deepEqual(parseRoute(`#/review/H01-motion-visual-v01?lang=${language}&cut=short`),{kind:'redirect',href:watchHref('H01',language,{short:true})});
 assert.deepEqual(parseRoute(`#/videos/${language}`),{kind:'collection',language});
}
assert.equal(findVideo('H01','de'),null);assert.equal(findVideo('UNKNOWN','tr'),null);

assert.match(html,/src="\.\/video-app\.js/);
assert.match(read('./app.js'),/import '\.\/video-app\.js'/);
assert.match(html,/id="main"/);assert.match(html,/id="top-search"/);assert.match(html,/id="top-q"/);
for(const language of languages)assert.ok(html.includes(`#/videos/${language}`));
assert.doesNotMatch(html+app,/data-kurmanci-choice|data-locale|setLocale\(|activeLocale|locale-select|language-select|<track\b|transcript|<audio\b|\.audio-player/i);
assert.deepEqual([...app.matchAll(/<select\b[^>]*>/g)].map(match=>match[0]),['<select id="chapter-select">'],'Only chapter selection remains in the render tree');
assert.match(app,/<video controls playsinline/);
assert.match(app,/bindReviewPlaybackControls\(host,player/);
assert.match(app,/seriesVideos\(video\.seriesId,language\)/);
assert.match(app,/href="\$\{esc\(video\.readUrl\)\}"/);
assert.match(app,/nextVideo\(original\)/);assert.match(app,/data-auto-continue/);
assert.match(app,/player\.pause\(\)/);assert.match(app,/controls\.dispose\(\)/);
assert.match(css,/@media/);assert.match(css,/focus-visible/);
assert.match(sw,/zanistarast-video-only-/);
assert.match(sw,/headers\.has\('range'\)/);assert.match(sw,/endsWith\('\.mp4'\)/);
assert.doesNotMatch(html+app,/Library|data-i18n|id="language/);
console.log('Video-only smoke PASS: 75 stable article identities, nine same-article/language main routes, separate tr/en/ku series, legacy redirects, matching .org full texts, preserved H03 application, missing-video boundaries and video-only render controls. No private-media or browser acceptance claim.');

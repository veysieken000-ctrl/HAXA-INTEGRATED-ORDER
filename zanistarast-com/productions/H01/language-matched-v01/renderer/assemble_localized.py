"""Mux matched-language H01 graphics and narration; retain the original KU AAC.

The English/Turkish subtitle tracks are optional, never burned into the picture,
and have no automatic default. No narration is trimmed to make a long take fit.
"""
from pathlib import Path
import argparse
import hashlib
import json
import re
import subprocess

LANGUAGES={'tr':('tur','Türkçe'),'en':('eng','English'),'ku':('kur','Kurmancî')}

def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],text=True))

def packet_hashes(path,selector="a:0"):
    r=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams',selector,'-show_packets','-show_data_hash','sha256','-show_entries','packet=data_hash','-of','json',str(path)],text=True))
    return [p['data_hash'] for p in r['packets']]

def parse_vtt(text):
    def seconds(value):
        result=0.
        for part in value.split(':'):result=result*60+float(part)
        return result
    cues=[]
    for block in re.split(r'\n\s*\n',text.replace('\r','')):
        lines=block.strip().splitlines()
        for i,line in enumerate(lines):
            if ' --> ' in line:
                a,b=line.split(' --> ')
                cues.append((seconds(a),seconds(b.split()[0]),'\n'.join(lines[i+1:])))
                break
    return cues

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--locale',required=True,choices=LANGUAGES)
    p.add_argument('--video',required=True,type=Path)
    p.add_argument('--audio',required=True,type=Path)
    p.add_argument('--subtitle-en',type=Path)
    p.add_argument('--subtitle-tr',type=Path)
    p.add_argument('--output',required=True,type=Path)
    p.add_argument('--qa',required=True,type=Path)
    p.add_argument('--retain-aac',action='store_true')
    args=p.parse_args()
    if args.output.exists():raise SystemExit('Output exists; choose a new version to preserve the earlier candidate.')
    if args.retain_aac and args.locale!='ku':raise SystemExit('AAC preservation belongs to the existing approved KU recording.')
    vi=probe(args.video);ai=probe(args.audio)
    vs=next(s for s in vi['streams'] if s['codec_type']=='video')
    aud=next(s for s in ai['streams'] if s['codec_type']=='audio')
    assert (vs['width'],vs['height'],vs['r_frame_rate'],int(vs['nb_frames']))==(1280,720,'25/1',2100)
    duration=float(aud.get('duration',ai['format']['duration']))
    if duration>84.1:raise SystemExit(f'Audio is {duration}s: longer than this 84-second picture. Retiming or a separately authorized shorter take is required; no automatic truncation.')
    if duration<75:raise SystemExit(f'Audio is {duration}s: not the expected complete 84-second sample.')
    if args.retain_aac and aud['codec_name']!='aac':raise SystemExit('Expected the original AAC source.')
    subs=[(lang,path) for lang,path in [('en',args.subtitle_en),('tr',args.subtitle_tr)] if path]
    args.output.parent.mkdir(parents=True,exist_ok=True)
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-n','-i',str(args.video),'-i',str(args.audio)]
    for _,path in subs:cmd+=['-i',str(path)]
    cmd+=['-map','0:v:0','-map','1:a:0']
    for i in range(len(subs)):cmd+=['-map',f'{i+2}:s:0']
    cmd+=['-map_metadata','-1','-map_chapters','-1','-c:v','copy']
    if args.retain_aac:cmd+=['-c:a','copy']
    else:cmd+=['-c:a','aac','-b:a','192k','-ar','48000','-af','apad=whole_dur=84,atrim=duration=84']
    if subs:cmd+=['-c:s','mov_text']
    iso,label=LANGUAGES[args.locale]
    cmd+=['-t','84','-metadata:s:a:0',f'language={iso}','-metadata:s:a:0',f'title={label}','-metadata','artist=Veysi Eken','-metadata',f'title=H01 Hebûn · {label} · v01']
    for i,(lang,_) in enumerate(subs):
        subiso,sublabel=LANGUAGES[lang]
        cmd+= [f'-metadata:s:s:{i}',f'language={subiso}',f'-metadata:s:s:{i}',f'title={sublabel}',f'-disposition:s:{i}','0']
    cmd+=['-movflags','+faststart',str(args.output)]
    subprocess.run(cmd,check=True)
    out=probe(args.output);v=next(s for s in out['streams'] if s['codec_type']=='video');a=next(s for s in out['streams'] if s['codec_type']=='audio')
    assert int(v['nb_frames'])==2100 and abs(float(out['format']['duration'])-84)<.001
    assert a.get('tags',{}).get('language')==iso
    video_preserved=packet_hashes(args.video,'v:0')==packet_hashes(args.output,'v:0')
    assert video_preserved,'Localized video packets changed during the audio mux.'
    preserved=None
    if args.retain_aac:
        preserved=packet_hashes(args.audio)==packet_hashes(args.output)
        assert preserved,'Original KU encoded audio packets changed.'
    subtitle_checks={}
    for i,(lang,path) in enumerate(subs):
        actual=parse_vtt(subprocess.check_output(['ffmpeg','-hide_banner','-v','error','-i',str(args.output),'-map',f'0:s:{i}','-f','webvtt','-'],text=True))
        expected=parse_vtt(path.read_text())
        assert len(actual)==len(expected)==10
        delta=0
        for e,x in zip(expected,actual):
            assert e[2]==x[2]
            delta=max(delta,abs(e[0]-x[0]),abs(e[1]-x[1]))
        assert delta<=.002
        subtitle_checks[lang]={'cueCount':len(actual),'textExact':True,'maxTimingDifferenceSeconds':delta,'default':False}
    subprocess.run(['ffmpeg','-hide_banner','-v','error','-i',str(args.output),'-f','null','-'],check=True)
    data=args.output.read_bytes()
    qa={'file':args.output.name,'locale':args.locale,'audioLanguage':iso,'graphicsLanguage':args.locale,'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'durationSeconds':84,'dimensions':[v['width'],v['height']],'frames':2100,'fps':v['r_frame_rate'],'videoCodec':v['codec_name'],'audioCodec':a['codec_name'],'audioSource':args.audio.name,'originalKurmanciPacketsPreserved':preserved,'localizedVideoPacketsPreserved':video_preserved,'fullDecode':'PASS','fastStart':0<data.find(b'moov')<data.find(b'mdat'),'subtitleTracks':subtitle_checks,'narrationPronunciationAndSemanticSync':'PENDING_REVIEW','browserPlayback':'UNVERIFIED_ENVIRONMENT','finalAuthorAcceptance':'PENDING'}
    assert qa['fastStart']
    args.qa.parent.mkdir(parents=True,exist_ok=True);args.qa.write_text(json.dumps(qa,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(qa,ensure_ascii=False))

if __name__=='__main__':main()

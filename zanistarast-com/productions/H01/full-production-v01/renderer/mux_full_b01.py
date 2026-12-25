"""Mux the complete B01 picture with the once-encoded assembled AAC; no subtitles."""
from pathlib import Path
import argparse,hashlib,json,subprocess

LANGS={'tr':('tur','Hebûn Ontolojisi'),'en':('eng','Hebûn Ontology'),'ku':('kur','Ontolojiya Hebûnê')}
AUTHOR='Veysi yê MALA SAF'
OFFICIAL_TITLE='Hebûn Ontolojisi'

def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],text=True))

def packets(path,selector):
    r=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams',selector,'-show_packets','-show_data_hash','sha256','-show_entries','packet=data_hash','-of','json',str(path)],text=True))
    return [x['data_hash'] for x in r['packets']]

def main():
    p=argparse.ArgumentParser();p.add_argument('--locale',choices=LANGS,required=True);p.add_argument('--video',type=Path,required=True);p.add_argument('--audio-source',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--qa',type=Path,required=True);a=p.parse_args()
    if a.output.exists():raise SystemExit('Preserve the existing output; use a new version.')
    source=probe(a.audio_source);video=probe(a.video);v=next(x for x in video['streams'] if x['codec_type']=='video');audio=next(x for x in source['streams'] if x['codec_type']=='audio')
    assert len(source['streams'])==1 and source['streams'][0]['codec_type']=='audio'
    assert (v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==(1280,720,'25/1',2850)
    assert abs(float(source['format']['duration'])-114)<.001 and audio['codec_name']=='aac'
    iso,title=LANGS[a.locale];assert audio.get('tags',{}).get('language') in (iso,'und',None)
    a.output.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-n','-i',str(a.video),'-i',str(a.audio_source),'-map','0:v:0','-map','1:a:0','-c','copy','-sn','-map_metadata','-1','-map_chapters','-1','-metadata','title='+OFFICIAL_TITLE,'-metadata','artist='+AUTHOR,'-metadata:s:a:0','language='+iso,'-metadata:s:a:0','title='+{'tr':'Türkçe','en':'English','ku':'Kurmancî'}[a.locale],'-movflags','+faststart',str(a.output)],check=True)
    result=probe(a.output);streams=result['streams'];assert len(streams)==2 and sorted(x['codec_type'] for x in streams)==['audio','video']
    rv=next(x for x in streams if x['codec_type']=='video');ra=next(x for x in streams if x['codec_type']=='audio')
    assert int(rv['nb_frames'])==2850 and abs(float(result['format']['duration'])-114)<.001
    assert result['format']['tags']['title']==OFFICIAL_TITLE and result['format']['tags']['artist']==AUTHOR
    assert 'Veysi Eken' not in json.dumps(result,ensure_ascii=False)
    audio_equal=packets(a.audio_source,'a:0')==packets(a.output,'a:0');assert audio_equal
    video_equal=packets(a.video,'v:0')==packets(a.output,'v:0');assert video_equal
    subprocess.run(['ffmpeg','-hide_banner','-v','error','-i',str(a.output),'-f','null','-'],check=True)
    data=a.output.read_bytes();faststart=0<data.find(b'moov')<data.find(b'mdat');assert faststart
    report={'sourceId':'H01','sourceVersion':'v15-r01','representationVersion':'b01-complete-v04','scope':'Complete B01 narration including the recovered P02, not complete nine-chapter H01 production.','officialTitle':OFFICIAL_TITLE,'localizedTitle':title,'displayAuthor':AUTHOR,'locale':a.locale,'file':a.output.name,'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'durationSeconds':114,'frames':2850,'fps':'25/1','dimensions':[1280,720],'audioLanguage':ra.get('tags',{}).get('language'),'subtitleTracks':0,'dataTracks':0,'audioSource':a.audio_source.name,'audioSourceSha256':hashlib.sha256(a.audio_source.read_bytes()).hexdigest(),'audioPacketsPreservedFromAssembledB01':audio_equal,'retitledVideoPacketsPreservedInMux':video_equal,'oldNarrationRegenerated':False,'newP02NarrationAdded':True,'fullDecode':'PASS','fastStart':faststart,'defaultPlaybackRateEncoded':False,'narrationAndSceneSemanticReview':'PENDING','authorAcceptance':'PENDING','browserPlayback':'UNVERIFIED_ENVIRONMENT'}
    a.qa.parent.mkdir(parents=True,exist_ok=True);a.qa.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False))

if __name__=='__main__':main()

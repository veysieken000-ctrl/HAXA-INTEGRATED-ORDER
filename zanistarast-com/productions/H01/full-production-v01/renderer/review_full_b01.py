"""Read-only checks of the completed B01 candidate and decoded review frames."""
from pathlib import Path
import argparse,json,subprocess,xml.etree.ElementTree as ET,os
from PIL import Image
import numpy as np

def frame(video,t,path):
    subprocess.run(['ffmpeg','-hide_banner','-v','error','-n','-ss',str(t),'-i',str(video),'-frames:v','1','-update','1',str(path)],check=True)

def main():
    p=argparse.ArgumentParser();p.add_argument('--locale',choices=['tr','en','ku'],required=True);p.add_argument('--video',type=Path,required=True);p.add_argument('--texts',type=Path,required=True);p.add_argument('--gap-texts',type=Path,required=True);p.add_argument('--qa-dir',type=Path,required=True);a=p.parse_args()
    a.qa_dir.mkdir(parents=True,exist_ok=True);out=a.qa_dir/'decoded-frames';out.mkdir(exist_ok=True)
    data=json.loads(a.texts.read_text());gap=json.loads(a.gap_texts.read_text());credit='Veysi yê MALA SAF · H01 v15-r01 · §§1–3.2';title=data['localizedTitles'][a.locale]
    allowed=set(data['locales'][a.locale]['visuals'].values())|set(gap['locales'][a.locale]['visuals'].values())|{'A','B','C',credit,title};seen=set();sourceframes=[]
    for svg in sorted((a.qa_dir/'keyframes').glob('*.svg')):
        strings=[''.join(e.itertext()) for e in ET.fromstring(svg.read_text()).iter('{http://www.w3.org/2000/svg}text')]
        assert all(s in allowed for s in strings),(a.locale,strings)
        assert credit in strings and title in strings
        assert not any('Veysi Eken' in s for s in strings)
        seen.update(strings);sourceframes.append(svg.name)
    assert seen==allowed,sorted(allowed-seen)
    times=[3,12,20,25,28,38,43,48,55,68,80,90,100,108];pairs=[];ocr={}
    for t in times:
        pa,pb=out/f't{t}.png',out/f't{t}-plus080.png';frame(a.video,t,pa);frame(a.video,t+.8,pb)
        x=np.array(Image.open(pa).convert('RGB'))[112:610].astype(np.int16);y=np.array(Image.open(pb).convert('RGB'))[112:610].astype(np.int16)
        changed=int((np.abs(x-y).sum(axis=2)>30).sum());assert changed>100,(t,changed)
        pairs.append({'firstSeconds':t,'secondSeconds':t+.8,'changedBodyPixels':changed,'comparisonArea':[0,112,1280,498]})
        if t in [3,25,38,48,80,100]:
            env={**os.environ,'OMP_THREAD_LIMIT':'1'}
            ocr[str(t)]=subprocess.check_output(['tesseract',str(pa),'stdout','-l','eng','--psm','11'],text=True,stderr=subprocess.DEVNULL,env=env).strip()
            assert 'Veysi Eken' not in ocr[str(t)]
    layout=json.loads((a.qa_dir/'visible-text-layout.json').read_text());minimum=min(v['actualSize'] for v in layout['items']);assert minimum>=24
    result={'locale':a.locale,'officialTitle':'Hebûn Ontolojisi','localizedTitle':title,'displayAuthor':'Veysi yê MALA SAF','video':a.video.name,'exactVisibleSourceStrings':'PASS','visibleStrings':len(seen),'sourceKeyframes':len(sourceframes),'oldVisibleCreditAbsent':True,'minimumFittedFontSize':minimum,'headerHeightPixels':112,'motionPairs':pairs,'encodedBodyMotionSignal':'PASS','ocrEngine':'tesseract eng only; corroborating, not a native-language correctness approval','ocrSamples':ocr,'scope':'Complete first narration section B01 only; full nine-chapter H01 remains in production.','sourceDisclaimer':'Conceptual explanatory animation, not scientific proof or a measured creation timestamp.','nativeLanguageAndSemanticReview':'PENDING','authorAcceptance':'PENDING','browserPlayback':'UNVERIFIED_ENVIRONMENT'}
    (a.qa_dir/'encoded-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k not in ['ocrSamples','motionPairs']},ensure_ascii=False))

if __name__=='__main__':main()

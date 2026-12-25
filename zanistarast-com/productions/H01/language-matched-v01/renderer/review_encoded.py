"""Review decoded frames, localized SVG text, motion and optional English OCR.
OCR is corroborating evidence only: installed model is English, not TR/KU.
"""
from pathlib import Path
import argparse,json,subprocess,xml.etree.ElementTree as ET
from PIL import Image
import numpy as np

def frame(video,t,path):
    subprocess.run(['ffmpeg','-hide_banner','-v','error','-n','-ss',str(t),'-i',str(video),'-frames:v','1','-update','1',str(path)],check=True)

def main():
    p=argparse.ArgumentParser();p.add_argument('--locale',required=True,choices=['tr','en','ku']);p.add_argument('--video',required=True,type=Path);p.add_argument('--texts',required=True,type=Path);p.add_argument('--qa-dir',required=True,type=Path);a=p.parse_args()
    a.qa_dir.mkdir(parents=True,exist_ok=True);out=a.qa_dir/'decoded-frames';out.mkdir(exist_ok=True)
    data=json.loads(a.texts.read_text());allowed=set(data['locales'][a.locale]['visuals'].values())|{'A','B','HEBÛN','Veysi Eken · H01 v15-r01 · §§1–3.2'}
    seen=set()
    for svg in (a.qa_dir/'keyframes').glob('*.svg'):
        for el in ET.fromstring(svg.read_text()).iter('{http://www.w3.org/2000/svg}text'):
            s=''.join(el.itertext());assert s in allowed,(a.locale,s);seen.add(s)
    assert len(seen)==len(allowed),(len(seen),len(allowed))
    pairs=[];ocr={}
    for t in [3,12,20,25,38,50,60,70,78]:
        pa,pb=out/f't{t}.png',out/f't{t}-plus080.png';frame(a.video,t,pa);frame(a.video,t+.8,pb)
        x=np.array(Image.open(pa).convert('RGB'))[76:610].astype(np.int16);y=np.array(Image.open(pb).convert('RGB'))[76:610].astype(np.int16)
        changed=int((np.abs(x-y).sum(axis=2)>30).sum());assert changed>100,(t,changed)
        pairs.append({'firstSeconds':t,'secondSeconds':t+.8,'changedBodyPixels':changed,'comparisonArea':[0,76,1280,534]})
        if t in [3,20,25,50,70,78]:ocr[str(t)]=subprocess.check_output(['tesseract',str(pa),'stdout','-l','eng','--psm','11'],text=True,stderr=subprocess.DEVNULL).strip()
    layout=json.loads((a.qa_dir/'visible-text-layout.json').read_text())
    result={'locale':a.locale,'video':a.video.name,'exactVisibleSourceStrings':'PASS','visibleStrings':len(seen),'minimumFittedFontSize':min(v['actualSize'] for v in layout['items']),'motionPairs':pairs,'encodedBodyMotionSignal':'PASS','ocrEngine':'tesseract eng only; cannot establish native-language correctness','ocrSamples':ocr,'sourceDisclaimer':'Conceptual explanatory animation, not scientific proof.','nativeLanguageAndSemanticReview':'PENDING','browserPlayback':'UNVERIFIED_ENVIRONMENT'}
    (a.qa_dir/'encoded-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k not in ['ocrSamples','motionPairs']},ensure_ascii=False))

if __name__=='__main__':main()

"""Preserve the ten source cues as optional English/Turkish subtitles."""
from pathlib import Path
import argparse,json

def timestamp(seconds):
    ms=round(seconds*1000)
    return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d}.{ms%1000:03d}'

def main():
    p=argparse.ArgumentParser();p.add_argument('--texts',required=True,type=Path);p.add_argument('--output-root',required=True,type=Path);a=p.parse_args()
    data=json.loads(a.texts.read_text());loc=data['locales'];rows=[]
    for i,c in enumerate(loc['ku']['narration']):
        row={'id':c['id'],'start':c['start'],'end':c['end']}
        for lang in ['tr','en','ku']:
            t=loc[lang]['narration'][i]
            assert (t['id'],t['start'],t['end'])==(c['id'],c['start'],c['end'])
            row[lang]=t['text']
        rows.append(row)
    for locale in ['tr','en','ku']:
        out=a.output_root/locale;out.mkdir(parents=True,exist_ok=True)
        payload={'schemaVersion':1,'sourceId':'H01','sourceVersion':'v15-r01','representationVersion':f'motion-localized-{locale}-v01','audioDurationSeconds':84,'narrationLanguage':locale,'timingBasis':'Existing 84-second KU source; localized speech semantic timing pending review.','segments':rows}
        (out/'captions.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')
        for lang in ['en','tr']:
            vtt='WEBVTT\n\n'+'\n\n'.join(f"{r['id']}\n{timestamp(r['start'])} --> {timestamp(r['end'])}\n{r[lang]}" for r in rows)+'\n'
            (out/f'captions.{lang}.vtt').write_text(vtt)
    print(json.dumps({'locales':['tr','en','ku'],'cuesPerLocale':10,'subtitleTracks':['en','tr'],'timingReview':'PENDING'}))

if __name__=='__main__':main()

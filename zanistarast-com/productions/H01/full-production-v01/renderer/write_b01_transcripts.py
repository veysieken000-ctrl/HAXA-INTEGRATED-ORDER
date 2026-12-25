"""Write the 12-cue transcript data used by the subtitle-free review player.
The legacy captions.json filename is retained; no VTT or subtitle track is made.
"""
from pathlib import Path
import argparse,json

INSERT=23.24
GAP=30

def main():
    p=argparse.ArgumentParser();p.add_argument('--texts',type=Path,required=True);p.add_argument('--gap-texts',type=Path,required=True);p.add_argument('--output-root',type=Path,required=True);a=p.parse_args()
    base=json.loads(a.texts.read_text());gap=json.loads(a.gap_texts.read_text());rows=[]
    for i,c in enumerate(base['locales']['tr']['narration']):
        row={'id':c['id'],'start':c['start']+(GAP if i>=3 else 0),'end':c['end']+(GAP if i>=3 else 0)}
        for locale in ['tr','en','ku']:row[locale]=base['locales'][locale]['narration'][i]['text']
        rows.append(row)
        if i==2:
            for j,(id,start,end) in enumerate([('GapA',23.44,35.24),('GapB',35.94,52.74)]):
                extra={'id':id,'start':start,'end':end}
                for locale in ['tr','en','ku']:extra[locale]=gap['locales'][locale]['narration'][j]['text']
                rows.append(extra)
    assert len(rows)==12 and all(x['end']>x['start'] for x in rows)
    assert all(x['end']<=y['start'] for x,y in zip(rows,rows[1:]))
    for locale in ['tr','en','ku']:
        out=a.output_root/locale;out.mkdir(parents=True,exist_ok=True)
        data={'schemaVersion':1,'sourceId':'H01','sourceVersion':'v15-r01','representationVersion':'b01-complete-v04','officialTitle':'Hebûn Ontolojisi','localizedTitle':base['localizedTitles'][locale],'displayAuthor':'Veysi yê MALA SAF','audioDurationSeconds':114,'narrationLanguage':locale,'subtitleTracks':0,'use':'Transcript data only; the review player has no subtitle UI or inline captions.','timingBasis':'Original 10 source cue windows, shifted by the exact 30-second P02 insert; two new P02 cue windows. Technical placement is not native-language semantic acceptance.','segments':rows}
        (out/'captions.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'transcriptCues':len(rows),'locales':['tr','en','ku'],'durationSeconds':114,'subtitleTracks':0}))

if __name__=='__main__':main()

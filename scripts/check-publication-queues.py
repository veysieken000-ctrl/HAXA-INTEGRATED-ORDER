#!/usr/bin/env python3
"""Validate the four role queues without network access or publication writes."""
import argparse
import json
import re
from collections import Counter
from hashlib import sha1, sha256
from pathlib import Path

DEFAULTS=['00-AKTIF-YONETIM/CORPUS-UPDATE-QUEUE.json','00-AKTIF-YONETIM/ZENODO-UPDATE-QUEUE.json','HEBUN-ZANABUN-UPDATE-QUEUE.json','RESEARCH-SITE-UPDATE-QUEUE.json']
TOTAL = 73
PHASES = {'ZS': 36, 'NK': 37}

def check(path):
    queue=json.loads(path.read_text());rows=queue['ordered_items']
    assert len(rows)==TOTAL,f'{path}: expected {TOTAL} legacy rows'
    assert [r['queue_position'] for r in rows]==list(range(1,TOTAL+1)),f'{path}: positions differ'
    assert len({r['article_id'] for r in rows})==TOTAL,f'{path}: duplicate article'
    assert Counter(r['phase'] for r in rows)==PHASES,f'{path}: phase counts differ'
    assert next(r for r in rows if r['article_id']=='H03')['queue_position']==4
    assert next(r for r in rows if r['article_id']=='H02')['queue_position']==3
    supplemental=queue.get('catalogue_handoffs',[])
    all_rows=[*rows,*supplemental]
    assert len({r['article_id'] for r in all_rows})==len(all_rows),f'{path}: duplicate catalogue identity'
    assert len({r['execution_order'] for r in supplemental})==len(supplemental),f'{path}: duplicate catalogue number'
    for row in supplemental:
        assert row['queue_position'] is None and row['execution_order'] in (68,71),f'{path}: invalid catalogue handoff'
    for row in all_rows:
        assert type(row['checked']) is bool
        if row['checked']:
            assert row.get('scientific_version'),f'{path}: checked row has no version'
            assert row.get('completion_evidence'),f'{path}: checked row has no receipt'
            receipt=row['completion_evidence']
            if receipt.get('receipt_path'):
                receipt_path=path.parent/receipt['receipt_path']
                if receipt_path.exists():
                    data=receipt_path.read_bytes()
                    recorded_sha256=receipt.get('receipt_sha256')
                    if recorded_sha256 is None:
                        # This pinned legacy receipt recorded its Git blob before SHA-256 was added.
                        legacy_identity=(row['article_id'],row['scientific_version'],receipt.get('receipt_git_blob'))
                        assert legacy_identity==('L2-VARLIK','v09-r01','8e1c3866183a52cd067a384985daf61cda59949e'),f'{receipt_path}: SHA-256 missing'
                    else:
                        assert sha256(data).hexdigest()==recorded_sha256,f'{receipt_path}: SHA-256 differs'
                    assert sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()==receipt['receipt_git_blob'],f'{receipt_path}: Git blob differs'
                    published=json.loads(data)
                    assert published['article_id']==row['article_id'] and published['scientific_version']==row['scientific_version'],f'{receipt_path}: identity differs'
                    assert published['publication_commit']==row['site_publication_commit'],f'{receipt_path}: publication commit differs'
        assert row.get('claim') is None or isinstance(row['claim'],dict)
    expected=sum(r['checked'] for r in rows)
    assert queue['counts']['total']==TOTAL
    assert queue['counts']['completed']==expected
    assert queue['counts']['unchecked']==TOTAL-expected
    if 'catalogue_counts' in queue:
        catalogue=queue['catalogue_counts']
        completed=sum(r['checked'] for r in all_rows)
        assert catalogue=={'total':len(all_rows),'completed':completed,'unchecked':len(all_rows)-completed},f'{path}: catalogue counts differ'
    first=next((r for r in all_rows if not r['checked']),None)
    if 'next_queue_key' in queue:
        assert queue['next_queue_key']==(first['queue_key'] if first else None)
    md=path.with_suffix('.md')
    if md.exists():
        text=md.read_text()
        found=re.findall(r'^(\d+)\. \[([ x])\]',text,re.M)
        assert [int(n) for n,_ in found]==list(range(1,TOTAL+1)),f'{md}: checklist differs'
        assert [x=='x' for _,x in found]==[r['checked'] for r in rows],f'{md}: check marks differ'
        extra=re.findall(r'^- \[([ x])\] Katalog (\d+) · \*\*([A-Z0-9-]+) — ',text,re.M)
        assert [(int(n),article,x=='x') for x,n,article in extra]==[(r['execution_order'],r['article_id'],r['checked']) for r in supplemental],f'{md}: catalogue handoffs differ'
    return rows

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('queues',nargs='*',type=Path)
    args=parser.parse_args()
    paths=args.queues or [Path(p) for p in DEFAULTS if Path(p).exists()]
    assert paths,'No role queue found; pass explicit queue paths'
    mapping=None
    for path in paths:
        rows=check(path);current=[(r['queue_position'],r['article_id']) for r in rows]
        assert mapping is None or mapping==current,f'{path}: mapping differs between roles'
        mapping=current
        print(f'{path}: {TOTAL} unique legacy rows, {sum(r["checked"] for r in rows)} completed; JSON/Markdown match')

if __name__=='__main__':main()

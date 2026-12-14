#!/usr/bin/env python3
"""Validate the four role queues without network access or publication writes."""
import argparse
import json
import re
from collections import Counter
from pathlib import Path

DEFAULTS=['00-AKTIF-YONETIM/CORPUS-UPDATE-QUEUE.json','00-AKTIF-YONETIM/ZENODO-UPDATE-QUEUE.json','HEBUN-ZANABUN-UPDATE-QUEUE.json','RESEARCH-SITE-UPDATE-QUEUE.json']

def check(path):
    queue=json.loads(path.read_text());rows=queue['ordered_items']
    assert len(rows)==72,f'{path}: expected 72 rows'
    assert [r['queue_position'] for r in rows]==list(range(1,73)),f'{path}: positions differ'
    assert len({r['article_id'] for r in rows})==72,f'{path}: duplicate article'
    assert Counter(r['phase'] for r in rows)=={'ZS':36,'NK':36},f'{path}: phase counts differ'
    assert next(r for r in rows if r['article_id']=='H03')['queue_position']==4
    assert next(r for r in rows if r['article_id']=='H02')['queue_position']==3
    for row in rows:
        assert type(row['checked']) is bool
        if row['checked']:
            assert row.get('scientific_version'),f'{path}: checked row has no version'
            assert row.get('completion_evidence'),f'{path}: checked row has no receipt'
        assert row.get('claim') is None or isinstance(row['claim'],dict)
    expected=sum(r['checked'] for r in rows)
    assert queue['counts']['total']==72
    assert queue['counts']['completed']==expected
    assert queue['counts']['unchecked']==72-expected
    first=next((r for r in rows if not r['checked']),None)
    if 'next_queue_key' in queue:
        assert queue['next_queue_key']==(first['queue_key'] if first else None)
    md=path.with_suffix('.md')
    if md.exists():
        found=re.findall(r'^(\d+)\. \[([ x])\]',md.read_text(),re.M)
        assert [int(n) for n,_ in found]==list(range(1,73)),f'{md}: checklist differs'
        assert [x=='x' for _,x in found]==[r['checked'] for r in rows],f'{md}: check marks differ'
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
        print(f'{path}: 72 unique rows, {sum(r["checked"] for r in rows)} completed; JSON/Markdown match')

if __name__=='__main__':main()

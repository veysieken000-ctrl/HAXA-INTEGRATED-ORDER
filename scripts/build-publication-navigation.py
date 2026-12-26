#!/usr/bin/env python3
"""Build the public, static article hierarchy from publication-catalog.json."""
import argparse
import html
import json
import posixpath
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

AI = 'https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/'
CSS = '''*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#091119;color:#f4f7fb;font:18px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}a{color:#a9dcff;text-underline-offset:.2em;overflow-wrap:anywhere}a:focus-visible,summary:focus-visible{outline:3px solid #78dbff;outline-offset:5px}header,main,footer{width:min(1120px,100%);margin:auto;padding:1.4rem clamp(1rem,4vw,2rem)}header{border-bottom:1px solid #314455}header nav,.catalog-actions,.topic-links{display:flex;flex-wrap:wrap;gap:.7rem 1rem;align-items:center}.brand{color:white;font-weight:800;font-size:1.1rem;text-decoration:none}.catalog-breadcrumb{font-size:.95rem;margin:0 0 1.4rem;color:#aebdcb}.catalog-breadcrumb a{display:inline-block;padding:.25rem 0}.catalog-kicker{font-size:.9rem;color:#9cbdcf;margin:0 0 .5rem}h1{font-size:clamp(1.9rem,5vw,3.2rem);line-height:1.15;margin:.5rem 0 1rem;max-width:33ch}h2{font-size:clamp(1.35rem,3vw,1.9rem);line-height:1.3;margin:.1rem 0 1rem}h3{font-size:1.15rem;line-height:1.4;margin:.4rem 0}p{margin:.7rem 0 1rem;max-width:80ch}.catalog-section,.catalog-hero{padding:clamp(1.2rem,3vw,2rem);margin:0 0 1.4rem;border:1px solid #34414e;border-radius:24px;background:#121c27;min-width:0;scroll-margin-top:1rem}.catalog-hero{background:linear-gradient(135deg,#122638,#15202b)}.catalog-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:1rem}.catalog-card{border:1px solid #3b5266;border-radius:16px;background:#0b1723;padding:1.1rem;min-width:0;overflow-wrap:anywhere}.catalog-card h3 a{color:#edf7ff}.catalog-card p{font-size:1rem;color:#c2d0db}.catalog-meta{font-size:.9rem;color:#b3c3ce}.catalog-state{font-size:.95rem;color:#c5d6e6}.catalog-actions{margin:1rem 0}.catalog-pill{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.55rem 1.05rem;border:1px solid #b9e8ff;border-radius:999px;background:linear-gradient(135deg,#0987ba,#215ae0);color:#fff;font-weight:700;text-decoration:none;text-align:center;line-height:1.4}.catalog-pill:hover{background:#1763b9}.catalog-note{border-left:3px solid #6dc9f1;padding:.5rem 1rem;background:#0a1723}.catalog-count{color:#9dddff;font-weight:750}.catalog-reading-links{padding-left:1.3rem}.catalog-reading-links li{margin:.7rem 0}.catalog-english{color:#bacddc;font-size:1rem}.catalog-back{display:inline-flex;min-height:44px;align-items:center}.catalog-article-link{display:block;min-height:44px}.catalog-related{margin-top:1rem}summary{cursor:pointer;min-height:44px;display:list-item;font-weight:700}details[open]>summary{margin-bottom:1rem}footer{color:#a9bdcc;font-size:.95rem;border-top:1px solid #314455}code{overflow-wrap:anywhere}.catalog-abstract{max-width:78ch}@media(max-width:560px){body{font-size:17px}.topic-links{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}.topic-links .catalog-pill{font-size:1rem;min-width:0;padding:.65rem .4rem}.catalog-actions{gap:.55rem}.catalog-actions .catalog-pill{flex:1 1 140px}.catalog-section,.catalog-hero{border-radius:20px}.catalog-grid{grid-template-columns:1fr}header nav{gap:.5rem 1rem}h1{overflow-wrap:anywhere}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}'''

def esc(value):
    return html.escape(str(value), quote=True)

def pref(path):
    return '../' * (len(Path(path).parts)-1)

def anchor(url, label, cls=''):
    return f'<a href="{esc(url)}"'+(f' class="{esc(cls)}"' if cls else '')+f'>{esc(label)}</a>'

def load(root):
    return json.loads((root/'publication-catalog.json').read_text())

LANGUAGES = {'tr': 'Türkçe', 'en': 'English', 'ku': 'Kurmancî'}
WATCH_LABELS = {'tr': 'İzle', 'en': 'Watch', 'ku': 'Temaşe bike'}
PENDING_LABELS = {'tr': 'Video hazırlanıyor', 'en': 'Video in preparation', 'ku': 'Vîdyo tê amadekirin'}
WATCH_CSS = '''.article-watch-links{display:flex;flex-wrap:wrap;gap:.75rem;margin:.75rem 0}.article-watch-option{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .6rem;min-width:0;padding:.45rem .65rem;border:1px solid #49627a;border-radius:.75rem}.article-watch-language{font:600 1rem/1.5 system-ui,sans-serif}.article-watch-button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.5rem 1rem;border:1px solid #b1ddfa;border-radius:999px;background:#1764b5;color:#fff!important;font:700 1rem/1.4 system-ui,sans-serif;text-decoration:none!important;cursor:pointer}.article-watch-button:hover{background:#19568d}.article-watch-button:focus-visible{outline:3px solid #8cdaff;outline-offset:3px}.article-watch-button:disabled{background:#253648;border-color:#6b8297;color:#d9e2ec!important;cursor:default}.article-watch-pending{display:block;width:100%;font:400 .9rem/1.5 system-ui,sans-serif;color:inherit}.article-video-nav{margin:1rem 0;padding:.8rem 0;border-bottom:1px solid #49627a}.publication-rows>li>.article-watch-links{padding:0 .6rem .6rem;margin-top:.2rem}.publication-rows .article-watch-option{flex:1 1 9rem}.article-video-nav .article-watch-option{display:inline-flex}@media(max-width:560px){.article-watch-links{gap:.5rem}.article-watch-option{flex:1 1 9rem}.article-watch-button{padding:.5rem .8rem}}@media print{.article-video-nav,.article-watch-links{display:none}}'''

def load_video_links(root, rows):
    manifest = json.loads((root/'ARTICLE-VIDEO-LINKS.json').read_text())
    assert manifest['schemaVersion'] == 1, 'Unsupported video-link manifest'
    assert manifest['languages'] == list(LANGUAGES), 'Video languages must be tr/en/ku'
    assert manifest['routeTemplate'] == '#/watch/{articleId}/{language}', 'Direct video route changed'
    assert manifest['videoSiteUrl'].startswith('https://'), 'Video site must use HTTPS'
    assert set(manifest['articles']) == {r['key'] for r in rows}, 'Video manifest must cover every article exactly once'
    for article in manifest['articles'].values():
        ready = article['readyLanguages']
        assert len(ready) == len(set(ready)) and set(ready) <= set(LANGUAGES), 'Invalid ready video languages'
        assert not ready or article.get('sourceVersion'), 'Ready video requires a verified source version'
    return manifest

def watch_url(manifest, article_id, language):
    if language not in manifest['articles'][article_id]['readyLanguages']:
        return None
    return manifest['videoSiteUrl'].rstrip('/') + '/' + manifest['routeTemplate'].format(articleId=article_id, language=language)

def watch_controls(manifest, article, language=None):
    options = []
    for lang in ([language] if language else LANGUAGES):
        url = watch_url(manifest, article['key'], lang)
        content_language = 'kmr' if lang == 'ku' else lang
        label = WATCH_LABELS[lang] if language else 'İzle'
        context = f"{article.get('title_'+lang, article['title'])} · {LANGUAGES[lang]} · {label}"
        attrs = f'class="article-watch-button" data-watch-article="{esc(article["key"])}" data-watch-language="{lang}" aria-label="{esc(context)}"'
        control = f'<a {attrs} href="{esc(url)}" hreflang="{content_language}">{esc(label)}</a>' if url else f'<button {attrs} type="button" disabled aria-description="{esc(PENDING_LABELS[lang])}">{esc(label)}</button>'
        pending = '' if url else f'<small class="article-watch-pending">{esc(PENDING_LABELS[lang])}</small>'
        options.append(f'<span class="article-watch-option" lang="{content_language}"><span class="article-watch-language">{LANGUAGES[lang]}</span>{control}{pending}</span>')
    return '<div class="article-watch-links">' + ''.join(options) + '</div>'

def reading_with_watch(content, path, article, language, manifest):
    """Add one presentation-only control without changing the versioned article text."""
    content = re.sub(r'\n?<!-- BEGIN ARTICLE VIDEO LINK -->.*?<!-- END ARTICLE VIDEO LINK -->\n?', '', content, flags=re.S)
    content = re.sub(r'\n?<!-- ARTICLE VIDEO STYLE -->[^\n]*\n?', '', content)
    style = f'\n<!-- ARTICLE VIDEO STYLE --><link rel="stylesheet" href="{pref(path)}css/article-video-links.css">\n'
    assert '</head>' in content and re.search(r'<body\b[^>]*>', content), 'Reading HTML structure missing: ' + path
    content = content.replace('</head>', style + '</head>', 1)
    nav = f'\n<!-- BEGIN ARTICLE VIDEO LINK --><nav class="article-video-nav" aria-label="{esc(WATCH_LABELS[language])}">{watch_controls(manifest, article, language)}</nav><!-- END ARTICLE VIDEO LINK -->\n'
    return re.sub(r'(<body\b[^>]*>)', lambda m: m[1] + nav, content, count=1)

def validate_data(d):
    rows=d['articles']; topics={t['key']:t for t in d['topics']}
    counts = Counter(r['phase'] for r in rows)
    assert counts == {'ZS': 36, 'NK': 39}, 'Phase counts changed'
    assert d['counts'] == {'total': len(rows), **counts}, 'Catalogue counts disagree with article records'
    ids=[r['key'] for r in rows]
    assert len(set(ids)) == len(rows), 'Duplicate article identity'
    assert [r['corpus_order'] for r in rows] == list(range(1, len(rows) + 1)), 'Non-contiguous Corpus sequence'
    assert [r['phase'] for r in rows] == ['ZS'] * counts['ZS'] + ['NK'] * counts['NK'], 'Phase order changed'
    assert sorted(r['science_order'] for r in rows if r['phase']=='ZS')==list(range(1,37)), 'Science sequence changed'
    assert next(r for r in rows if r['key']=='H03')['phase']=='ZS', 'H03 is counted once in ZS'
    for phase, groups in d['navigation_groups'].items():
        orders = [n for g in groups for n in range(g['first'], g['last'] + 1)]
        assert orders == [r['corpus_order'] for r in rows if r['phase'] == phase], 'Topic groups must cover the phase in Corpus order'
        assert len({g['key'] for g in groups}) == len(groups), 'Duplicate directory topic'
        assert all('topic' not in g or g['topic'] in topics for g in groups), 'Unknown directory topic'
    assert set(d['navigation_groups']) == set(counts), 'Missing directory phase'
    for r in rows:
        assert r['primary_topic'] in topics
        assert all(t in topics for t in r['related_topics'])
        assert (r['reading_status']=='public_full_text')==bool(r['full_text'])
        assert r['route']==f"makaleler/{r['key']}.html"
        assert r['primary_topic'] in d['phase_topics'][r['phase']], 'Wrong primary phase'
        for f in r['full_text']:
            assert f['path'].startswith('publications/'), 'Reading must be a versioned public file'
            assert f"/{r['public_version']}/" in f['path'], 'Version mismatch'
    assert not any(s in json.dumps(d).lower() for s in ('submission-receipt','current_or_last_journal','@gmail.com','editorialmanager','research/chatgpt-academic'))

def render(root):
    d=load(root);validate_data(d)
    topics={t['key']:t for t in d['topics']};rows=d['articles'];byid={r['key']:r for r in rows}
    videos=load_video_links(root, rows)
    outputs={'css/publication-catalog.css':CSS+'\n', 'css/article-video-links.css':WATCH_CSS+'\n'}
    phase_route={'ZS':'zanistarast.html','NK':'newroza-kawa.html'}
    phase_label={'ZS':'Zanistarast','NK':'Newroza Kawa Uygarlığı'}
    total_label = f"{d['counts']['total']} çalışma"

    def page(path,title,body,crumbs=(),items=()):
        p=pref(path)
        bread=anchor(p+'index.html','Ana sayfa')+' / '+anchor(p+'makaleler.html',total_label)
        for url,label in crumbs: bread+=' / '+anchor(p+url,label)
        ld={'@context':'https://schema.org','@type':'CollectionPage' if items else 'WebPage','name':title,'url':AI+path,'inLanguage':'tr','author':{'@type':'Person','name':d['author']}}
        entry=next((r for r in rows if r['route']==path),None)
        if entry and entry['key']=='L2-VARLIK' and entry.get('doi'):
            ld['mainEntity']={'@type':'ScholarlyArticle','@id':'https://doi.org/'+entry['doi'],'name':entry.get('title_en',entry['title']) if entry.get('doi_language')=='en' else entry['title'],'inLanguage':entry.get('doi_language','tr'),'identifier':{'@type':'PropertyValue','propertyID':'DOI','value':entry['doi']}}
        if items: ld['mainEntity']={'@type':'ItemList','numberOfItems':len(items),'itemListElement':[{'@type':'ListItem','position':i+1,'name':r['title'],'url':AI+r['route']} for i,r in enumerate(items)]}
        js=json.dumps(ld,ensure_ascii=False).replace('</','<\\/')
        menu_links = (
            ('paper.html', 'Paper'), ('graph.html', 'Graph Sistem'),
            ('speech.html', 'AI & Speech'), ('announcements.html', 'Duyurular'),
            ('repositories.html', 'Depolar'),
        )
        menu = ''.join(anchor(p + url, label) for url, label in menu_links)
        return f'''<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} · Zanistarast</title><meta name="description" content="{esc(title)}: konu dizini, makale girişleri ve yayımlanmış tam metinler."><link rel="canonical" href="{AI+path}"><link rel="stylesheet" href="{p}css/publication-catalog.css"><link rel="stylesheet" href="{p}css/publication-disclosures.css"><link rel="stylesheet" href="{p}css/article-video-links.css"><link rel="alternate" type="application/json" href="{p}publication-catalog.json" title="{total_label} kataloğu"><script type="application/ld+json">{js}</script></head>
<body><a class="catalog-back" href="#okuma">İçeriğe geç</a><header class="catalog-header">{anchor(p+'index.html','Zanistarast','brand')}<details class="catalog-site-menu"><summary aria-label="Menü"><span aria-hidden="true">☰</span></summary><nav aria-label="Ana gezinme">{menu}</nav></details></header><main id="okuma"><nav class="catalog-breadcrumb" aria-label="Konum">{bread}</nav>{body}</main><footer>{esc(d['author'])} · {anchor('https://orcid.org/0009-0000-8560-6826','ORCID')} · {anchor(p+'publication-catalog.json','Makinece okunabilir katalog')} · {anchor(p+'docs/YAYIN-YERLESIM-KURALI.md','Yerleşim kuralı')}</footer></body></html>\n'''

    def state(r):
        return {'public_full_text':'Tam metin açık','not_yet_published':'Tam metin henüz yayımlanmadı','candidate':'Geliştirme başlığı · tam metin henüz yayımlanmadı','research_core':'Araştırma çekirdeği · tam metin henüz yayımlanmadı','research_outline':'Araştırma konusu ve 18 açık soru · tam makale henüz hazırlanmadı'}[r['reading_status']]

    def reading_links(r,p):
        return ''.join(anchor(p+f['path'],{'tr':'Türkçe tam metin','en':'English · Full text','ku':'Kurmancî · Metna tam'}[f['language']],'catalog-pill') for f in r['full_text'])

    def card(r,p):
        ident=f"{r['key']}"+(f" · katalog no. {r['legacy_number']}" if r['legacy_number'] else '')
        return f'<article class="catalog-card" data-article-id="{esc(r["key"])}"><p class="catalog-meta">{esc(ident)}</p><h3>{anchor(p+r["route"],r["title"],"catalog-article-link")}</h3><p>{esc(r["question"])}</p><p class="catalog-state">{esc(state(r))}</p><div class="catalog-actions">{anchor(p+r["route"],"Makale girişi","catalog-pill")}</div>{watch_controls(videos,r)}</article>'

    def cards(rs,p): return '<div class="catalog-grid">'+''.join(card(r,p) for r in rs)+'</div>'

    def ancestors(key):
        result=[]
        while key:
            assert key not in result, 'Topic cycle'
            result.append(key);key=topics[key].get('parent')
        return result

    def member(r,key): return key in ancestors(r['primary_topic'])
    def related(r,key): return any(key in ancestors(t) for t in r['related_topics']) and not member(r,key)

    def topic_links(keys,p):
        return '<nav class="topic-links" aria-label="Alt konular">'+''.join(anchor(p+topics[k]['route'],topics[k]['label'],'catalog-pill') for k in keys)+'</nav>'

    def directory_row(r, prefix, fragment=None):
        attributes = f' id="{esc(fragment)}"' if fragment else ''
        status = '' if r['full_text'] else f'<small>{esc(state(r))}</small>'
        return (
            f'<li{attributes} data-corpus-order="{r["corpus_order"]}" data-article-id="{esc(r["key"])}">'
            f'<a class="publication-row" href="{esc(prefix + r["route"])}">'
            f'<span class="publication-number">{r["corpus_order"]}.</span>'
            f'<span>{esc(r["title"])}{status}</span><span aria-hidden="true">›</span></a>{watch_controls(videos,r)}</li>'
        )

    def directory_topics(phase, prefix='', preserve_fragments=False):
        groups = d['navigation_groups'][phase]
        group_keys = {g['key'] for g in groups}
        old_topics = set(d['phase_topics'][phase]) - group_keys
        used_fragments = set()
        parts = []
        for group in groups:
            first, last = group['first'], group['last']
            selected = rows[first - 1:last]
            fragment = None
            if preserve_fragments:
                if phase == 'ZS':
                    section = f'bolum-{selected[0]["science_section"]}'
                    if section not in used_fragments:
                        fragment = section
                        used_fragments.add(section)
                elif group['key'] in d['phase_topics'][phase]:
                    fragment = group['key']
            list_id = f' id="{esc(fragment)}"' if fragment else ''
            children = []
            for r in selected:
                topic = r['primary_topic']
                old_fragment = None
                if preserve_fragments and phase == 'NK' and topic in old_topics and topic not in used_fragments:
                    old_fragment = topic
                    used_fragments.add(topic)
                children.append(directory_row(r, prefix, old_fragment))
            roster = f'<ol class="publication-rows"{list_id}>{"".join(children)}</ol>'
            if group['key'] == 'sentez':
                parts.append(roster)
            else:
                topic_link = ''
                if group.get('topic'):
                    route = topics[group['topic']]['route']
                    topic_link = anchor(prefix + route, 'Konu sayfası', 'publication-topic-link')
                parts.append(f'<details class="publication-topic"><summary>{esc(group["label"])}</summary>{roster}{topic_link}</details>')
        return ''.join(parts)

    def directory():
        panels = []
        for phase in ('ZS', 'NK'):
            groups = d['navigation_groups'][phase]
            name = esc(phase_label[phase])
            limits = f'{groups[0]["first"]}–{groups[-1]["last"]}'
            panels.append(
                f'<details class="publication-phase"><summary><span>{name}<small>{limits} · {d["counts"][phase]} çalışma</small></span></summary>'
                f'<div class="publication-topics">{directory_topics(phase)}</div>'
                f'{anchor(phase_route[phase], "Bölüm sayfası", "publication-topic-link")}</details>'
            )
        return '<div class="publication-directory">' + ''.join(panels) + '</div>'

    def topic_directory(keys, prefix):
        return '<details class="publication-topic"><summary>Konu sayfaları</summary>' + topic_links(keys, prefix) + '</details>'

    def historical_time_reading(prefix):
        path = 'makaleler/ZAMAN-SAPMASI-NUH-01.html'
        return '<section class="catalog-section"><h2>Önceki okumalar</h2><p>' + anchor(prefix + path, 'Nûh Tufanı') + '</p></section>'

    # Every stable article identity has one landing page, even before full-text release.
    for r in rows:
        path=r['route'];p=pref(path);t=topics[r['primary_topic']]
        crumbs=[(phase_route[r['phase']],phase_label[r['phase']]),(t['route'],t['label'])]
        english = f'<p class="catalog-english" lang="en">{esc(r["title_en"])}</p>' if r.get('title_en') else ''
        body=f'<article class="catalog-hero" data-catalog-entry="{esc(r["key"])}"><p class="catalog-kicker">{esc(phase_label[r["phase"]])} · {esc(r["key"])}</p><h1>{esc(r["title"])}</h1>{english}<p>{esc(d["author"])}</p><p class="catalog-state">{esc(state(r))}</p><p class="catalog-abstract">{esc(r["question"])}</p>'
        if r.get('purpose')=='RESEARCH_RESOURCE_FOR_FUTURE_STUDIES':body+='<p class="catalog-note">Gelecek araştırmalar için açık kaynak. Kurucunun kararıyla dergiye gönderilmeyecek.</p>'
        body+=f'<p class="catalog-meta">Corpus sırası: {r["corpus_order"]}</p>'
        if r.get('outline_path'):body+=f'<p>{anchor(p+r["outline_path"],"Konu, kurucu açıklaması ve 18 araştırma sorusu","catalog-pill")}</p>'
        if r['full_text']:
            body+=f'<p>Açık okuma sürümü: <strong>{esc(r["public_version"])}</strong>.</p><div class="catalog-actions">{reading_links(r,p)}</div>'
            if r['key']=='L2-VARLIK' and r.get('doi'):body+=f'<p data-source-doi="{esc(r["doi"])}">Özgün Türkçe ön baskı: {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p>'
            body+=f'<p>{anchor(p+r["files_path"],"Dosyalar, kaynakça ve atıf bilgileri")}</p>'
            if r.get('machine_path'):body+=f'<p>{anchor(p+r["machine_path"],"Makinece okunabilir tam metin")}</p>'
        else:
            body+='<p class="catalog-note">Bu sayfa çalışmanın konu dizinindeki kalıcı girişidir. Tam metin yayımlandığında aynı girişten okunacaktır.</p>'
        body+=watch_controls(videos,r)
        if r['key']=='H01':
            if r.get('doi'):
                body+=f'<p>İngilizce ön baskı: {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p><p>{anchor(r["verification_url"],"Biçimsel modeller ve yeniden üretilebilirlik")}</p>'
            else:
                body+=f'<p class="catalog-note">Açık tam metin v13 sürümüdür. Daha güncel Hebûn kavram açıklamaları {anchor(p+"docs/HEBUN_ONTOLOJI_GUNCEL_2026-12-12.md","güncel kavram kılavuzunda")} bulunur; bu kılavuz ayrı bir tam metin yayını değildir.</p>'
        if r['key']=='H02':
            if r.get('doi'):
                body+=f'<p>İngilizce ön baskı: {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p>'
            body+=f'<p class="catalog-note">İkinci bilenin güncel tanımı ve bilim–toplum ilişkisi: {anchor(p+"docs/ZANABUN_IKINCI_BILEN_VE_RASTERAST_2026-12-12.md","Zanabûn kavram açıklaması")}.</p>'
        if r['key']=='H03':
            if r.get('doi'):
                body+=f'<p>İngilizce ön baskı: {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p>'
            body+=f'<p>Doğrulama kaynakları: {anchor(byid["H03"].get("verification_url", AI+"verification/H03/v13-r01/index.html"),"Kaynaklar, örnekler ve doğrulama dosyaları")}. Bu dosyalar AI-native model deposunda tutulur.</p>'
        if r['key']=='H04' and r.get('doi'):
            body+=f'<p>İngilizce ön baskı: {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p><p>{anchor(r["verification_url"],"Zamanında eylem ve gözlem modelleri: kod ve sonuçlar")}</p>'
        if r['key']=='A03' and r.get('doi'):
            body+=f'<p>İngilizce ön baskı: {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p><p>{anchor(r["verification_url"],"Alanlar arası çıkarım modelleri: kod ve sonuçlar")}</p>'
        if r['key']=='Y03-GECIS-01' and r.get('doi'):
            body+=f'<p>İngilizce ön baskı: {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p><p>{anchor(r["verification_url"],"Geçiş ve taşıyıcı modelleri: kod ve sonuçlar")}</p>'
        if r['key'] in ('VAROLMA-DUZEN-SISTEM-01','A15') and r.get('doi'):
            body+=f'<p>İngilizce ön baskı {anchor("https://doi.org/"+r["doi"],r["doi"])} · CC BY 4.0.</p><p>{anchor(r["verification_url"],"Model kodu ve sonuçlar")}</p>'
        body+='</article><section class="catalog-section"><h2>İlgili konular</h2>'+topic_links([r['primary_topic']]+r['related_topics'],p)
        linked=[byid[k] for k in r['related_articles'] if k in byid and k!=r['key']]
        if linked:body+='<h3 class="catalog-related">Bağlantılı çalışmalar</h3><ul class="catalog-reading-links">'+''.join('<li>'+anchor(p+x['route'],x['title'])+'</li>' for x in linked)+'</ul>'
        body+='</section>'
        outputs[path]=page(path,r['title'],body,crumbs)
        for reading in r['full_text']:
            reading_path=reading['path']
            outputs[reading_path]=reading_with_watch((root/reading_path).read_text(),reading_path,r,reading['language'],videos)

    # Primary topic membership and related references are displayed separately.
    for key,t in topics.items():
        path=t['route'];p=pref(path)
        main=[r for r in rows if member(r,key)];extra=[r for r in rows if related(r,key)]
        body=f'<section class="catalog-hero"><p class="catalog-kicker">Konu dizini</p><h1>{esc(t["label"])}</h1><p>{esc(t["description"])}</p><p class="catalog-count">Bu başlıkta {len(main)} çalışma</p>'
        children=[x['key'] for x in d['topics'] if x.get('parent')==key]
        if children:body+=topic_links(children,p)
        body+='</section>'
        if key=='hebun':body+=f'<section class="catalog-section"><h2>Hebûn ana makalesi</h2><div class="catalog-actions">{reading_links(byid["H01"],p)}</div><p>{anchor(p+"docs/HEBUN_ONTOLOJI_GUNCEL_2026-12-12.md","Önceki kavram açıklaması · 12 Aralık 2026")}</p></section>'
        if key=='zanabun':body+=f'<section class="catalog-section"><h2>Zanabûn ana makalesi</h2><div class="catalog-actions">{reading_links(byid["H02"],p)}</div><p>{anchor(p+"docs/ZANABUN_IKINCI_BILEN_VE_RASTERAST_2026-12-12.md","İkinci bilen ve bilim–toplum ilişkisi · güncel açıklama")}</p></section>'
        if key in ('rasterast','rasterast-bilim'):
            body+=f'<section class="catalog-section"><h2>Rasterast ana makalesi · H03</h2><div class="catalog-actions">{reading_links(byid["H03"],p)}</div><p>{anchor(byid["H03"].get("verification_url", AI+"verification/H03/v13-r01/index.html"),"Tıklanabilir doğrulama kaynakları")}</p></section>'
        for phase in ('ZS','NK'):
            subset=[r for r in main if r['phase']==phase]
            if subset:body+=f'<section class="catalog-section"><h2>{phase_label[phase]} · {len(subset)}</h2>'+cards(subset,p)+'</section>'
        if extra:body+='<section class="catalog-section"><h2>Bağlantılı çalışmalar</h2><p>Bu bağlantılar aynı makaleyi başka bir konuda yeniden bulmayı sağlar.</p>'+cards(extra,p)+'</section>'
        if key == 'zaman':
            body += historical_time_reading(p)
        if path in d['legacy_archives']:body+='<p>'+anchor(d['legacy_archives'][path],'Önceki konu sayfasının tarihsel arşivi')+'</p>'
        outputs[path]=page(path,t['label'],body,items=main)

    for phase,path in phase_route.items():
        selected=[r for r in rows if r['phase']==phase];p=pref(path)
        body = (
            f'<section class="catalog-hero"><h1>{phase_label[phase]}</h1><p class="catalog-count">{len(selected)} çalışma</p></section>'
            f'<section class="publication-topics" aria-label="Konular">{directory_topics(phase, p, preserve_fragments=True)}'
            f'{topic_directory(d["phase_topics"][phase], p)}</section>'
        )
        if phase == 'ZS':
            body += historical_time_reading(p)
        else:
            body+=f'<section class="catalog-section"><h2>Ortak bilimsel temel</h2><p>Rasterast’ın bilimdeki doğrulama filtresi ile toplumdaki yaklaşımı birbirine bağlanır. H03, Zanistarast dizisinde bir kez sayılır.</p><p>{anchor(p+byid["H03"]["route"],"H03 · Rasterast ana makalesi")}</p></section>'
        outputs[path]=page(path,phase_label[phase],body,items=selected)

    body=f'<section class="catalog-hero"><h1>Makale dizini</h1><p class="catalog-count">{total_label}</p></section>'+directory()
    body+='<p>'+anchor('research/physics-chemistry-biology/index.html','12–16 · Araştırma kaynakları ve yeni genişleme konusu','catalog-pill')+'</p>'
    body += topic_directory(d['homepage_topics'], '')
    outputs['makaleler.html']=page('makaleler.html',f'{total_label} · konu ve makale dizini',body,items=rows)

    start = '<!-- BEGIN PUBLICATION CATALOG -->'
    end = '<!-- END PUBLICATION CATALOG -->'
    homepage = (root / 'index.html').read_text()
    if 'href="css/article-video-links.css"' not in homepage:
        homepage=homepage.replace('</head>','  <link rel="stylesheet" href="css/article-video-links.css">\n</head>',1)
    assert homepage.count(start) == homepage.count(end) == 1, 'Homepage catalogue markers missing or duplicated'
    head, middle = homepage.split(start)
    _, tail = middle.split(end)
    home_catalogue = (
        '<section id="konu-dizini" class="publication-home" aria-label="Makale dizini">'
        + directory() + '<p>' + anchor('makaleler.html', f'Makale dizini · {total_label}') + '</p></section>'
    )
    outputs['index.html'] = f'{head}{start}\n{home_catalogue}\n{end}{tail}'

    for old,target in d['aliases'].items():
        p=pref(old)
        body=f'<section class="catalog-hero"><h1>Güncel konu dizini</h1><p>{anchor(p+target,"Makale ve konu bağlantılarını aç","catalog-pill")}</p>'
        if old in d['legacy_archives']:body+='<p>'+anchor(d['legacy_archives'][old],'Özgün tarihsel sayfa')+'</p>'
        outputs[old]=page(old,'Güncel konu dizini',body+'</section>').replace('<title>','<meta http-equiv="refresh" content="0; url='+esc(p+target)+'"><title>',1).replace('href="'+AI+old+'"','href="'+AI+target+'"',1)
    return outputs

class Links(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.ids=[];self.watch=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if 'data-watch-article' in a:self.watch.append((tag,a))
        for key in ('href','src'):
            if key in a:self.links.append(a[key])

def check(root,outputs,inventory=None):
    errors=[]
    rows=load(root)['articles']
    manifest=load_video_links(root,rows)
    readings={f['path']:(r['key'],f['language']) for r in rows for f in r['full_text']}
    for path,content in outputs.items():
        actual=root/path
        if not actual.exists() or actual.read_text()!=content:errors.append('Generated file differs: '+path)
        if not path.endswith('.html'):continue
        p=Links()
        if path == 'index.html':
            content = content.split('<!-- BEGIN PUBLICATION CATALOG -->', 1)[1].split('<!-- END PUBLICATION CATALOG -->', 1)[0]
        p.feed(content)
        if len(p.ids)!=len(set(p.ids)):errors.append('Duplicate HTML id: '+path)
        for tag,attributes in p.watch:
            article_id=attributes['data-watch-article'];language=attributes.get('data-watch-language')
            if article_id not in manifest['articles'] or language not in LANGUAGES:
                errors.append('Unknown article or language in video link: '+path);continue
            expected=watch_url(manifest,article_id,language)
            if expected:
                if tag!='a' or attributes.get('href')!=expected:errors.append('Wrong direct article-language video: '+path)
            elif tag!='button' or 'disabled' not in attributes or 'href' in attributes:
                errors.append('Missing video must have a disabled Watch button: '+path)
        if path in readings:
            expected_article,expected_language=readings[path]
            if len(p.watch)!=1 or any(a['data-watch-article']!=expected_article or a['data-watch-language']!=expected_language for _,a in p.watch):
                errors.append('Full text must link only its own article and language: '+path)
        for href in p.links:
            u=urlsplit(href)
            if u.scheme or u.netloc:continue
            target=posixpath.normpath(posixpath.join(posixpath.dirname(path),unquote(u.path))) if u.path else path
            if target.startswith('../'):errors.append('Link escapes root: '+path+' -> '+href)
            elif not (root/target).is_file() and not (root/target/'index.html').is_file() and target not in (inventory or set()) and target + '/index.html' not in (inventory or set()):errors.append('Broken local link: '+path+' -> '+href)
    if errors:raise ValueError('\n'.join(errors))

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,default=Path('.'));ap.add_argument('--check',action='store_true');a=ap.parse_args()
    outputs=render(a.root)
    if a.check:
        check(a.root,outputs,set(json.loads((a.root/'REMOTE-INVENTORY.json').read_text())) if (a.root/'REMOTE-INVENTORY.json').exists() else None);print(f'PASS: 75 unique articles; ZS 36 / NK 39; {len(outputs)} generated files; all reading and topic links resolve.')
    else:
        for path,value in outputs.items():
            dest=a.root/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(value)
        print(f'Wrote {len(outputs)} navigation files.')

if __name__=='__main__':main()

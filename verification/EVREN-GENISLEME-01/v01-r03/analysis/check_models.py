"""Scoped r03 calculations: finite models, not empirical theology proofs."""
from collections import Counter
from itertools import product
from pathlib import Path
import json
import re
import runpy
import xml.etree.ElementTree as ET

REV=Path(__file__).resolve().parents[1]

def components(n,edges):
    neighbors={i:set() for i in range(n)}
    for a,b in edges:neighbors[a].add(b);neighbors[b].add(a)
    remaining=set(neighbors);count=0
    while remaining:
        count+=1;todo=[next(iter(remaining))]
        while todo:
            x=todo.pop()
            if x not in remaining:continue
            remaining.remove(x);todo.extend(neighbors[x]&remaining)
    return count,sorted(len(v) for v in neighbors.values())

def restricted_growth(prefix,n):
    if len(prefix)==n:
        yield tuple(prefix);return
    for label in range(max(prefix)+2):yield from restricted_growth(prefix+[label],n)

def run():
    baseline=runpy.run_path(str(REV/'analysis/base_examples.py'),run_name='baseline')
    report=json.loads(json.dumps(baseline['run']()))
    assert len(report['groups'])==7 and report['all_passed']
    for group in report['groups']:group['origin']='RETAINED_CONDITIONAL_EXAMPLE'
    path=[(i,i+1)for i in range(8)];star=[(0,i)for i in range(1,9)]
    pc,pd=components(9,path);sc,sd=components(9,star)
    assert pc==sc==1 and len(path)==len(star)==8 and pd!=sd
    disconnected,_=components(9,[(0,1),(1,2),(3,4),(4,5),(6,7),(7,8)])
    assert disconnected==3
    report['groups'].append({'name':'nine_Tek_one_whole_different_relations','passed':True,
        'constituents':9,'represented_whole_count':1,'path_degree_profile':pd,'star_degree_profile':sd,
        'each_edge_count':8,'same_count_disconnected_example_components':disconnected,
        'actual_ontological_integration_certified':False,
        'meaning':'Constituent and whole counts have different units; actual integration needs its own relation.'})
    stirling=[[0]*10 for _ in range(10)];stirling[0][0]=1
    for n in range(1,10):
        for k in range(1,n+1):stirling[n][k]=k*stirling[n-1][k]+stirling[n-1][k-1]
    observed=Counter();profiles=set();count=0
    for labels in restricted_growth([0],9):
        count+=1;groups=Counter(labels);observed[len(groups)]+=1
        profiles.add(tuple(sorted(groups.values())))
    dp=[0]*10;dp[0]=1
    for value in range(1,10):
        for total in range(value,10):dp[total]+=dp[total-value]
    assert count==sum(stirling[9])==21147
    assert [observed[k]for k in range(1,10)]==stirling[9][1:]
    assert len(profiles)==dp[9]==30
    report['groups'].append({'name':'diversity_of_nine_constituents','passed':True,
        'Bell9_by_recurrence':sum(stirling[9]),'Bell9_by_independent_enumeration':count,
        'Stirling9_by_group_count':stirling[9][1:],'integer_size_profiles':len(profiles),
        'integer_partitions_by_independent_dp':dp[9],
        'actual_Yek_count_claimed':False,'source_uniqueness_proved_by_counting':False})
    admitted=[]
    for ilm,numbers,numerals in product([False,True],repeat=3):
        dependence=ilm or (not numbers and not numerals)
        if dependence and (numbers or numerals):
            assert ilm;admitted.append({'I_m':ilm,'N':numbers,'Z':numerals})
    assert len(admitted)==3
    source_models=[f for f in product([False,True],repeat=2)if any(f)]
    unique_models=[f for f in source_models if sum(f)==1]
    assert (True,True)in source_models and len(unique_models)==2
    report['groups'].append({'name':'conditional_mathematical_ilm_and_source_argument','passed':True,
        'ilm_truth_assignments':8,'admitted_with_dependence_and_presence':admitted,
        'without_dependence_premise_countermodel':{'I_m':False,'N':True,'Z':False},
        'unity_premise_required_in_source_abstraction':True,
        'source_models_with_nonempty_premise':len(source_models),
        'source_models_with_explicit_unity_premise':len(unique_models),
        'metaphysical_premises_empirically_proved':False,
        'meaning':'Conditional validity and role of premises; not divine existence by enumeration.'})
    context=json.loads((REV/'DOMAIN-INCLUSION-CONTEXT.json').read_text())
    directions=json.loads((REV/'JUDGMENT-DIRECTIONS.json').read_text())
    order=json.loads((REV/'ESMA-AND-ETERNAL-ORDER.json').read_text())
    assert context['widest_domain']=='D6'and context['domains_and_layers_similar']
    assert order['Ehad_encompasses_D6']and order['Allah_owner_of_names']
    assert len({d['relation_type']for d in directions['directions']})==5
    scope=set(range(1,7));before=set(range(1,6));after=set()
    assert 5 in scope and 5 in before and 5 not in after
    assert order['worldly_phase']['first5_worldly_modes']=='active'
    assert order['eternal_phase']['first5_worldly_modes']=='closed'
    report['groups'].append({'name':'typed_judgment_and_phase_scope_representation','passed':True,
        'maximal_numbered_domain':6,'source_is_seventh_domain':False,'distinct_relation_types':5,
        'first5_worldly_active_before':sorted(before),'first5_worldly_active_after':sorted(after),
        'earlier_roles_within_D6_scope':sorted(scope),'worldly_moral_realization_label':'A_w',
        'new_eternal_moral_order_label':'A_e',
        'same_phase_same_mode_both_active_and_inactive_claimed':False,
        'empirical_confirmation_of_eternity':False})
    pub=REV.parents[2]/'publications/EVREN-GENISLEME-01/v01-r03'
    en=(pub/'EVREN-GENISLEME-01-EN-v01-r03-p01.md').read_text()
    tr=(pub/'EVREN-GENISLEME-01-TR-v01-r03-p01.md').read_text()
    full={'texts':{lang:json.loads((pub/name).read_text())['text_markdown']for lang,name in [('en','EVREN-GENISLEME-01-EN-v01-r03-p01.fulltext.json'),('tr','EVREN-GENISLEME-01-TR-v01-r03-p01.fulltext.json')]}}
    for lang,text in [('en',en),('tr',tr)]:
        assert full['texts'][lang]==text
        assert re.findall(r'\\tag\{(\d+)\}',text)==[str(i)for i in range(1,18)]
        assert len(re.findall(r'^## \d+\.',text,re.M))==14
        assert len(re.findall(r'^#{3,4} \d+\.',text,re.M))==10
        assert len(re.findall(r'^\|---',text,re.M))==8
    assert re.findall(r'\$\$(.*?)\$\$',en,re.S)==re.findall(r'\$\$(.*?)\$\$',tr,re.S)
    assert 'The founder names constitutive deduction'not in en
    assert 'The founder names an initial deduction'in en
    assert 'widest universe in this cosmos is the moral'not in en
    assert 'en geniş evrenin ahlak evreni'not in tr
    trace=json.loads((REV/'ARGUMENT-TRACE.json').read_text())
    assert len(trace['claims'])==trace['claim_count']==43
    labels=set(re.findall(r'^- \*\*([A-Z]+\d+)\.\*\*',en,re.M))
    assert all(set(c['sources'])<=labels for c in trace['claims'])
    for p in REV.glob('figures/*.svg'):ET.parse(p)
    for p in REV.glob('*.json'):json.loads(p.read_text())
    response=json.loads((REV/'REVISION-RESPONSE.json').read_text())
    assert {x['id']for x in response['items']}=={f'L{i:02}'for i in range(1,7)}
    assert all(x['status']=='ADDRESSED_IN_REVISED_TEXT'for x in response['items'])
    report['version']='v01-r03';report['group_count']=len(report['groups'])
    report['all_passed']=all(g['passed']for g in report['groups'])
    assert report['group_count']==11 and report['all_passed']
    report['manuscript_structure']={'main_sections':14,'numbered_subsections':10,
        'numbered_equations':17,'tables':8,'claim_count':43,'bibliography_labels':len(labels)}
    report['bilingual_math_parity']=True
    report['limits']+=['Combinatorial groupings are not all actual integrated Yek.',
        'Source and divine-name premises remain explicit philosophical/theological premises.',
        'Phase-indexed closure and renewal represent the founder theological account; not a physical prediction tested here.']
    return report

if __name__=='__main__':
    result=run()
    (REV/'CALCULATION-CHECK.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'all_passed':result['all_passed'],'groups':result['group_count'],
        'Bell9':21147,'integer9_profiles':30,'structure':result['manuscript_structure']}))

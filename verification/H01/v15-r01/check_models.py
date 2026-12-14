"""Finite witnesses for the manuscript's explicitly limited formal claims."""
from pathlib import Path
from itertools import permutations,product
import json

ROOT=Path(__file__).resolve().parent
models=[]
for n in [1,2,3]:
    beings=tuple(range(n))
    source={x:'Ehad' for x in beings}
    essence={x:('individual_reference',x) for x in beings}
    assert len(set(source.values()))==1
    assert len(set(essence.values()))==n
    models.append({'individuals':n,'sources':len(set(source.values())),'distinct_essence_references':n})

initial=('left','right');final=('left_final','right_final')
histories=[]
for perm in permutations(final):
    mapping=dict(zip(initial,perm))
    observation={'initial_occupied':['left','right'],'final_occupied':['left','right'],'initial_edges':[[0,1]],'final_edges':[[0,1]]}
    histories.append({'mapping':mapping,'observation':observation,'first_bearer_end':mapping['left']})
assert histories[0]['observation']==histories[1]['observation']
assert histories[0]['first_bearer_end']!=histories[1]['first_bearer_end']

layer_map={1:1,2:2,3:3,4:4,5:5,6:5}
assert len(layer_map)==6
assert len(set(layer_map.values()))==5
assert layer_map[5]==layer_map[6] and 6 not in layer_map.values()

table=[]
for v,c,a in product([False,True],repeat=3):
    o=(v and c) or a
    table.append({'choice':v,'capacity':c,'independent_arrangement':a,'delivery':o})
witness=[x for x in table if x['capacity'] and x['independent_arrangement']]
assert len(witness)==2 and all(x['delivery'] for x in witness)
assert {x['choice'] for x in witness}=={False,True}
rights=[{'delivery':True,'old_turn_intention':True,'valid_turn':'morning','fulfils_current_turn':True},
        {'delivery':True,'old_turn_intention':True,'valid_turn':'evening','fulfils_current_turn':False}]
assert rights[0]['delivery']==rights[1]['delivery']
assert rights[0]['old_turn_intention']==rights[1]['old_turn_intention']
assert rights[0]['fulfils_current_turn']!=rights[1]['fulfils_current_turn']

report={'schema':'zanistarast.h01.formal-check.v1','article_id':'H01','version':'v15-r01','result':'PASS',
        'scope':'Finite witnesses supplement the written proofs; no empirical or metaphysical truth is established by enumeration.',
        'proposition_1':{'models':models,'result':'PASS'},
        'proposition_2':{'histories':histories,'result':'PASS'},
        'proposition_3':{'human_layer_to_cosmic_scope':layer_map,'injective':False,'image_size':5,'result':'PASS'},
        'proposition_4':{'truth_table':table,'opposing_choice_witness':witness,'rights_relation_witness':rights,'result':'PASS'},
        'inherited_results':{'snapshot_argument':'H01 v13 §6.2','layer_mapping':'ANA-SENTEZ-01 v07-r01 §3.2',
                             'chemical_and_biological_results':'Referenced within their original model scope, not reclassified as new experiments.'}}
(ROOT/'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'result':'PASS','source_models':len(models),'tracking_histories':len(histories),'boolean_assignments':len(table),'rights_histories':len(rights)}))

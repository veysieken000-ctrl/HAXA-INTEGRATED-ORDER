"""Finite checks for H03 v14-r01, using only Python's standard library.

These constructed models test stated conditional relationships. They are
neither empirical validation nor independent scientific peer review.
"""
from itertools import product, combinations
from pathlib import Path
from fractions import Fraction
import json

ROOT = Path(__file__).resolve().parent

def subsets(items, nonempty=False):
    items=tuple(items)
    return [tuple(c) for n in range(1 if nonempty else 0,len(items)+1)
            for c in combinations(items,n)]

def evaluate(histories,routes):
    if not histories:
        raise ValueError('A nonempty admissible history set is required.')
    n=len(histories[0])
    confirmed={g for g in range(n) if all(h[g] for h in histories)}
    possible={g for g in range(n) if any(h[g] for h in histories)}
    old_lower=any(set(r)<=confirmed for r in routes)
    old_upper=any(set(r)<=possible for r in routes)
    per_history=[any(all(h[g] for g in r) for r in routes) for h in histories]
    return old_lower,all(per_history),any(per_history),old_upper

total=0;refinements=0;duplicates=0
for n in [1,2,3]:
    worlds=tuple(product([0,1],repeat=n))
    available_routes=subsets(range(n),nonempty=True)
    for omega in subsets(worlds,nonempty=True):
        for routes in subsets(available_routes):
            low0,low,up,up0=evaluate(omega,routes)
            assert int(low0)<=int(low)<=int(up)<=int(up0)
            # Separate reference calculation: the truth set of the DNF over
            # the complete Boolean universe, restricted to admissible worlds.
            satisfying={w for w in worlds
                        if any(set(r)<={g for g,v in enumerate(w) if v}
                               for r in routes)}
            assert low==(set(omega)<=satisfying)
            assert up==bool(set(omega)&satisfying)
            if routes:
                assert evaluate(omega,routes+(routes[0],))==evaluate(omega,routes)
                duplicates+=1
            if len(omega)>1:
                for removed in omega:
                    refined=tuple(h for h in omega if h!=removed)
                    _,new_low,new_up,_=evaluate(refined,routes)
                    assert not low or new_low
                    assert not new_up or up
                    refinements+=1
            total+=1

omega=((1,0),(0,1))
incompatible=evaluate(omega,((0,1),))
alternative=evaluate(omega,((0,),(1,)))
assert incompatible==(False,False,False,True)
assert alternative==(False,True,True,True)
try:
    evaluate((),((0,),))
except ValueError:
    empty_rejected=True
else:
    raise AssertionError('Empty history set was accepted.')

fibers_checked=0
histories=tuple(range(4))
for observation in product(range(3),repeat=4):
    labels=tuple(sorted(set(observation)))
    for diagnosis in product(range(3),repeat=4):
        constant=all(diagnosis[i]==diagnosis[j]
                     for i in histories for j in histories
                     if observation[i]==observation[j])
        # Brute-force all possible maps from observed labels to diagnoses.
        exists=False
        for values in product(range(3),repeat=len(labels)):
            mapping=dict(zip(labels,values))
            if all(mapping[observation[i]]==diagnosis[i] for i in histories):
                exists=True;break
        assert constant==exists
        fibers_checked+=1

irrigation=[{'history':'premise_failure','F':0,'N':1,'X':1},
            {'history':'criterion_failure','F':1,'N':0,'X':1},
            {'history':'execution_failure','F':1,'N':1,'X':0},
            {'history':'all_three_conditions_met','F':1,'N':1,'X':1}]
for h in irrigation:h['toy_outcome']=h['F']*h['N']*h['X']
failed=[h['history'] for h in irrigation if h['toy_outcome']==0]
assert len(failed)==3
assert len({(h['F'],h['N'],h['X']) for h in irrigation})==4

# The inherited calibration example: conjunction within a route, alternative
# routes across cases; the separately supported C survives a calibration loss.
acquisition=set('ABC');old_calibration=set('ABC');new_calibration=set('AB')
extra_check=set('BC');reference_c=set('C')
before=(acquisition&old_calibration)|(acquisition&old_calibration&extra_check)|reference_c
after=(acquisition&new_calibration)|(acquisition&new_calibration&extra_check)|reference_c
assert before==after==set('ABC')
assert 'C' not in acquisition&new_calibration and 'C' in reference_c
pointwise={'A':{'r1'},'C':{'r3'}}
assert all(pointwise.values()) and not set.intersection(*pointwise.values())

# Equal reports can share a fixed error; averaging removes neither its value
# nor, under the stipulated independent zero-mean private-error model, bias.
reports=[Fraction(5)]*4;target=Fraction(0)
assert len(set(reports))==1 and sum(reports)/len(reports)-target==5
error_patterns=tuple(product([-1,1],repeat=3))
means=[Fraction(5)+Fraction(sum(e),3) for e in error_patterns]
assert sum(means)/len(means)==5
assert sum((x-5)**2 for x in means)/len(means)==Fraction(1,3)

report={'schema':'zanistarast.h03.finite-models.v1','article_id':'H03',
        'scientific_version':'v14-r01','result':'PASS',
        'scope':'Finite constructed models under the manuscript premises; no empirical or metaphysical truth certification.',
        'support_model':{'configurations':total,'ground_counts':[1,2,3],
                         'reference_semantics':'DNF satisfying assignments on the full Boolean universe',
                         'duplicate_route_checks':duplicates,'one_world_refinement_checks':refinements,
                         'incompatible_conjunction_bounds':list(incompatible),
                         'alternative_routes_bounds':list(alternative),
                         'bound_order':['L0','L_star','U_star','U0'],
                         'empty_admissible_set_rejected':empty_rejected},
        'diagnosis_model':{'observation_target_pairs':fibers_checked,
                           'reference_semantics':'Exhaustive search for a function from observations to diagnoses',
                           'irrigation_fixture':irrigation,
                           'failed_outcome_possible_diagnoses':failed},
        'inherited_examples':{'calibration_cases_before':sorted(before),
                              'calibration_cases_after':sorted(after),
                              'common_route_for_A_and_C':False,
                              'equal_reports_error':5,
                              'private_error_patterns':len(error_patterns),
                              'average_private_error_variance':'1/3'}}
(ROOT/'model-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'result':'PASS','support_configurations':total,
                  'refinements':refinements,'diagnosis_pairs':fibers_checked}))

"""Finite target-transition analysis; synthetic checks, not observations.

The fixed-point algorithm is checked against a separate recursive path search.
Maximal paths include infinite paths and finite paths ending at a dead end.
An initial target counts as already reached. No fairness assumption is imposed.
"""
from itertools import product
from pathlib import Path
import json


def target_sets(successors, target):
    possible = set(target)
    necessary = set(target)
    while True:
        updated = possible | {x for x, ys in enumerate(successors)
                              if set(ys) & possible}
        if updated == possible:
            break
        possible = updated
    while True:
        updated = necessary | {x for x, ys in enumerate(successors)
                               if ys and set(ys) <= necessary}
        if updated == necessary:
            break
        necessary = updated
    return possible, necessary


def path_oracle(successors, target, start):
    """Independent depth-first traversal, without fixed-point iteration."""
    def can_hit(x, seen):
        if x in target:
            return True
        if x in seen:
            return False
        return any(can_hit(y, seen | {x}) for y in successors[x])

    def must_hit(x, ancestors):
        if x in target:
            return True
        if x in ancestors or not successors[x]:
            return False
        return all(must_hit(y, ancestors | {x}) for y in successors[x])

    return can_hit(start, frozenset()), must_hit(start, frozenset())


def run_inherited():
    cases = comparisons = graphs = 0
    mismatches = []
    by_size = []
    for n in (1, 2, 3):
        graph_count = case_count = 0
        for mask in range(1 << (n * n)):
            successors = tuple(tuple(y for y in range(n)
                               if mask & (1 << (x * n + y))) for x in range(n))
            graph_count += 1
            for target_mask in range(1 << n):
                target = {x for x in range(n) if target_mask & (1 << x)}
                possible, necessary = target_sets(successors, target)
                if not necessary <= possible:
                    raise AssertionError("Necessity must imply possibility")
                for start in range(n):
                    expected = path_oracle(successors, target, start)
                    actual = start in possible, start in necessary
                    cases += 1
                    case_count += 1
                    comparisons += 2
                    if actual != expected:
                        mismatches.append({"n": n, "mask": mask,
                                           "target": target_mask, "start": start})
        graphs += graph_count
        by_size.append({"vertices": n, "graphs": graph_count, "cases": case_count})

    named = []
    examples = [
        ("closure_without_target", ((0,), (1,)), {1}, 0, (False, False)),
        ("possible_not_necessary", ((1, 2), (1,), (2,)), {1}, 0, (True, False)),
        ("forced_target", ((1,), (2,), (2,)), {2}, 0, (True, True)),
        ("dead_end_is_not_success", ((), (1,)), {1}, 0, (False, False)),
        ("waiting_loop_requires_fairness", ((0, 1), (1,)), {1}, 0, (True, False)),
        ("initial_target", ((),), {0}, 0, (True, True)),
        ("empty_target", ((0,),), set(), 0, (False, False)),
    ]
    for label, successors, target, start, expected in examples:
        possible, necessary = target_sets(successors, target)
        actual = start in possible, start in necessary
        if actual != expected:
            raise AssertionError(label)
        named.append({"case": label, "possible": actual[0], "necessary": actual[1]})

    # In a three-stage counterhistory, an identity link followed by a lineage
    # link does not force identity between the first and last stages.
    continuity = {"stages": ["parent_at_t0", "parent_at_t1", "offspring_at_t2"],
                  "entity_ids": ["P", "P", "C"],
                  "links": ["individual_identity", "lineage"],
                  "composite_is_individual_identity": False}
    if continuity["entity_ids"][0] == continuity["entity_ids"][-1]:
        raise AssertionError("Mixed continuity counterhistory failed")

    result = {"schema": "zanistarast.gecis.finite-analysis.v1",
              "graphs_enumerated": graphs, "cases": cases,
              "predicate_comparisons": comparisons, "mismatches": mismatches,
              "by_size": by_size, "named_countermodels": named,
              "mixed_continuity_counterhistory": continuity,
              "semantics": {"all_maximal_paths": True, "fairness_assumed": False,
                            "dead_end_outside_target_is_failure": True,
                            "initial_target_is_success": True},
              "scope": "Finite synthetic graph verification only; no physical, biological, clinical or afterlife data."}
    if mismatches:
        raise AssertionError(mismatches[:5])
    return result




# Evidence codes are 0=established nonidentity on the selected link,
# 1=unresolved ("?" in the manuscript), 2=verified individual continuity ("1").
# The integer order is only an implementation of accumulation, not probability.
from fractions import Fraction as Q

def lift(n, labels):
    return tuple(tuple(3*y+min(s,label)
                       for (x,y),label in sorted(labels.items()) if x==v)
                 for v in range(n) for s in range(3))

def certified_sets(n, labels, target):
    graph=lift(n,labels)
    p,a=target_sets(graph,{3*v+2 for v in target})
    return {v for v in range(n)if 3*v+2 in p},{v for v in range(n)if 3*v+2 in a}

def direct_witness_oracle(n,labels,target,start):
    """Traverse original histories with two explicit memory flags, not a lift."""
    edges=tuple(tuple((y,l)for(x,y),l in labels.items()if x==v)for v in range(n))
    def visit(v,bad,open_link,ancestors,all_paths):
        if v in target and not bad and not open_link:return True
        state=(v,bad,open_link)
        if state in ancestors or not edges[v]:return False
        results=[visit(y,bad or l==0,open_link or l==1,
                       ancestors|{state},all_paths)for y,l in edges[v]]
        return all(results)if all_paths else any(results)
    return (visit(start,False,False,frozenset(),False),
            visit(start,False,False,frozenset(),True))

def evaluate(n,labels,target,start):
    p,a=certified_sets(n,labels,target)
    actual=(start in p,start in a)
    assert actual==direct_witness_oracle(n,labels,target,start)
    return actual

def enumerate_typed_models():
    configured=completions=predicate_comparisons=0
    successful_possible=successful_necessary=0
    by_size=[]
    for n in (1,2):
        graph_count=case_count=0
        for code in product((-1,0,1,2),repeat=n*n):
            labels={(x,y):code[x*n+y]for x in range(n)for y in range(n)
                    if code[x*n+y]!=-1}
            unknown=[e for e in labels if labels[e]==1]
            graph_count+=1
            for mask in range(1<<n):
                target={v for v in range(n)if mask&(1<<v)}
                lower={e:0 if l==1 else l for e,l in labels.items()}
                upper={e:2 if l==1 else l for e,l in labels.items()}
                lo=certified_sets(n,lower,target);hi=certified_sets(n,upper,target)
                certified=certified_sets(n,labels,target)
                for start in range(n):
                    actual=(start in certified[0],start in certified[1])
                    assert actual==direct_witness_oracle(n,labels,target,start)
                    configured+=1;case_count+=1;predicate_comparisons+=2
                    successful_possible+=actual[0];successful_necessary+=actual[1]
                    bounds_lo=(start in lo[0],start in lo[1])
                    bounds_hi=(start in hi[0],start in hi[1])
                    assert actual==bounds_lo
                    values=[]
                    for assignment in product((0,2),repeat=len(unknown)):
                        completion=dict(labels)
                        completion.update(zip(unknown,assignment))
                        value=evaluate(n,completion,target,start)
                        completions+=1;predicate_comparisons+=2;values.append(value)
                        assert all(a<=b<=c for a,b,c in zip(bounds_lo,value,bounds_hi))
                    assert tuple(all(v[k]for v in values)for k in (0,1))==bounds_lo
                    assert tuple(any(v[k]for v in values)for k in (0,1))==bounds_hi
        by_size.append({'vertices':n,'edge_label_configurations':graph_count,
                        'target_start_cases':case_count})
    assert configured==2056 and completions==5010
    return {'configured_graph_target_start_models':configured,
            'complete_label_outcomes_examined':completions,
            'predicate_comparisons':predicate_comparisons,
            'certified_possible_models':successful_possible,
            'certified_necessary_models':successful_necessary,
            'mismatches':0,'by_size':by_size,
            'all_combinations_are_formal_test_inputs_not_physical_identity_models':True,
            'completion_independence_or_probability_inferred':False}

def named_carrier_cases():
    cases=[
        ('verified_chain',3,{(0,1):2,(1,2):2},{2},0,(True,True),(True,True)),
        ('unresolved_link',2,{(0,1):1},{1},0,(True,True),(False,False)),
        ('established_different_carrier',2,{(0,1):0},{1},0,(True,True),(False,False)),
        ('target_guaranteed_mixed_carriers',3,{(0,1):2,(0,2):0,(2,1):2},
         {1},0,(True,True),(True,False)),
        ('verified_waiting_loop',2,{(0,0):2,(0,1):2},{1},0,
         (True,False),(True,False)),
        ('nontarget_dead_end',2,{}, {1},0,(False,False),(False,False)),
        ('initial_target',1,{(0,0):0},{0},0,(True,True),(True,True))]
    out=[]
    for name,n,labels,target,start,ordinary,witness in cases:
        graph=tuple(tuple(y for x,y in labels if x==v)for v in range(n))
        p,a=target_sets(graph,target)
        assert (start in p,start in a)==ordinary
        assert evaluate(n,labels,target,start)==witness
        out.append({'case':name,'ordinary_possible':ordinary[0],
                    'ordinary_necessary':ordinary[1],
                    'certified_possible':witness[0],
                    'certified_necessary':witness[1]})
    labels={(0,1):2,(0,2):0,(2,1):2};target={1}
    pruned=tuple(tuple(y for (x,y),l in labels.items()if x==v and l==2)
                 for v in range(3))
    _,a=target_sets(pruned,target)
    assert 0 in a and evaluate(3,labels,target,0)==(True,False)
    # A joint constraint can exclude the optimistic all-pass completion.
    uncertain={(0,1):1,(1,2):1}
    family=[{(0,1):2,(1,2):0},{(0,1):0,(1,2):2}]
    assert all(evaluate(3,g,{2},0)==(False,False)for g in family)
    optimistic={e:2 for e in uncertain}
    assert evaluate(3,optimistic,{2},0)==(True,True)
    return {'cases':out,'edge_deletion_counterexample':{
                'ordinary_necessary':True,'certified_necessary':False,
                'incorrect_result_after_deleting_failed_edge':True},
            'coupled_completion_family':{
                'family_size':2,'all_actual_family_predicates':[False,False],
                'optimistic_envelope_predicates':[True,True],
                'optimistic_envelope_not_in_family':True,
                'empty_families_not_accepted_as_evidence':True},
            'unresolved_is_not_an_assertion_of_actual_nonidentity':True}

def schwarzschild_checks():
    count=0
    for g,c,m in product((Q(1),Q(2),Q(3)),repeat=3):
        rs=2*g*m/c**2
        k=48*g**2*m**2/(c**4*rs**6)
        assert k==3*c**8/(4*g**4*m**4)>0;count+=1
    return {'exact_positive_rational_substitutions':count,
            'unit_dimensions':'K has length^-4; G*M/c^2 has length',
            'new_observations':0}

def run_all():
    inherited=run_inherited()
    typed=enumerate_typed_models();named=named_carrier_cases()
    return {'schema':'zanistarast.gecis.finite-analysis.v2',
            'article_id':'Y03-GECIS-01','version':'v03-r01',
            'inherited_v02':inherited,'carrier_witness_extension':typed,
            'named_carrier_cases':named,'schwarzschild':schwarzschild_checks(),
            'passed':True,'new_empirical_data':0,
            'independent_language_or_peer_review_claimed':False,
            'scope':'Conditional finite models and witnesses; no numerical identity, spirit or postmortem event inferred from computation.'}

if __name__=='__main__':
    result=run_all()
    Path(__file__).with_name('model-results.json').write_text(
        json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'old_cases':result['inherited_v02']['cases'],
                     'old_predicate_comparisons':result['inherited_v02']['predicate_comparisons'],
                     'new_models':result['carrier_witness_extension']['configured_graph_target_start_models'],
                     'completion_outcomes':result['carrier_witness_extension']['complete_label_outcomes_examined'],
                     'new_predicate_comparisons':result['carrier_witness_extension']['predicate_comparisons'],
                     'mismatches':0,'passed':True}))

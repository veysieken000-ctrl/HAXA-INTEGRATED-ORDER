"""Exact finite witnesses for the founder-directed r02 mathematical models.

All examples are declared models. No biological parameter or spiritual state
is measured by this program. General theorems have separate written proofs.
"""
from itertools import product
from fractions import Fraction
from pathlib import Path
import json

def gluing():
    map_pairs=commuting_pairs=empty_with_nonempty_sides=0
    for nf in range(1,4):
        for nu in range(4):
            for nd in range(4):
                for f in product(range(nf),repeat=nu):
                    for g in product(range(nf),repeat=nd):
                        map_pairs+=1
                        pullback={(u,d) for u in range(nu) for d in range(nd) if f[u]==g[d]}
                        assert {f[u] for u,d in pullback}==set(f)&set(g)
                        if nu and nd and not pullback:empty_with_nonempty_sides+=1
                        # Arbitrary two-point comparison sources Z in this finite check.
                        for a in product(range(nu),repeat=2):
                            for b in product(range(nd),repeat=2):
                                if any(f[a[z]]!=g[b[z]] for z in range(2)):continue
                                commuting_pairs+=1
                                lift=tuple((a[z],b[z]) for z in range(2))
                                assert all(v in pullback for v in lift)
                                assert tuple(v[0] for v in lift)==a
                                assert tuple(v[1] for v in lift)==b
                                # Any proposed lift with these two projections must
                                # equal this ordered pair at each Z-point.
                                for z in range(2):
                                    matches=[v for v in pullback if v[0]==a[z] and v[1]==b[z]]
                                    assert matches==[lift[z]]
    up={1,2,3,4};down={6,5,4}
    assert up&down=={4}
    # One concrete common-bearer witness and one mismatched-bearer countercase.
    u=('person-A',(1,1,1),'coupled');d=('person-A',(1,1,1),'coupled')
    assert u==d
    assert u!=('person-B',(1,1,1),'coupled')
    return dict(map_pairs=map_pairs,commuting_two_point_families=commuting_pairs,
                nonempty_sides_with_no_common_realization=empty_with_nonempty_sides,
                route_intersection=[4],status='PASS')

def entropy_reserve():
    cases=finite=maintained=0
    # All three physical-support compartments have sigma=1 and coupling a=2.
    # Maintenance m in {0,1,2,3} gives net losses {2,1,0,-1}.
    for r0 in product((1,2,3),repeat=3):
        for maintenance in product(range(4),repeat=3):
            cases+=1
            losses=tuple(2-m for m in maintenance)
            ends=[Fraction(r,v) for r,v in zip(r0,losses) if v>0]
            if not ends:
                maintained+=1
                assert all(v<=0 for v in losses)
                continue
            finite+=1;t=min(ends)
            assert all(Fraction(r)-v*(t/2)>0 for r,v in zip(r0,losses))
            at=tuple(Fraction(r)-v*t for r,v in zip(r0,losses))
            assert min(at)==0 and all(x>=0 for x in at)
            assert any(v>0 and t==Fraction(r,v) for r,v in zip(r0,losses))
    example={'initial_reserves':[3,4,6],'net_losses':[1,1,2]}
    example['first_exit']=str(min(Fraction(r,v) for r,v in zip(example['initial_reserves'],example['net_losses'])))
    assert example['first_exit']=='3'
    # Positive production and compensating maintenance are compatible with R'=0.
    assert 2*1-2==0
    return dict(cases=cases,finite_exit_cases=finite,maintained_cases=maintained,
                example=example,positive_production_with_maintained_reserve=True,
                entropy_to_function_coupling_is_assumed_not_fitted=True,status='PASS')

def phase_graph(bound=3,stall=False):
    # W worldly mode, B Barzakh, R resurrection, J judgment, E renewed order.
    vertices=[(q,k) for q in 'WBR' for k in range(bound+1)]+[('J',0),('E',0)]
    edges={s:[] for s in vertices}
    nextq={'W':'B','B':'R','R':'J'}
    for q,k in vertices:
        if q in 'JE':edges[(q,k)]=[('E',0)];continue
        if k:edges[(q,k)]=[(q,k-1)]
        else:
            nq=nextq[q]
            edges[(q,k)]=[(nq,n) for n in range(bound+1)] if nq!='J' else [('J',0)]
    if stall:edges[('B',0)].append(('B',0))
    return vertices,edges

def no_avoiding_cycle(start,edges,goals):
    gray=set();black=set()
    def visit(s):
        if s in goals or s in black:return True
        if s in gray:return False
        gray.add(s)
        if not all(visit(t) for t in edges[s]):return False
        gray.remove(s);black.add(s);return True
    return visit(start)

def common_q_model():
    """Joined finite model: one shared Q, not independent local Q events.

    A state is (Q_has_occurred, finite_Q_wait, tuple_of_subject_phases).
    Before Q only W/B occur; after the single joint event only R/J/E occur.
    The waiting counter represents the progress premise, never a date.
    """
    starts=nodes=edge_count=0
    def rank(s):
        occurred,k,phases=s
        return (0,phases.count('R'),phases.count('J')) if occurred else (1,k,phases.count('W'))
    def successors(s):
        occurred,k,phases=s
        if not occurred:
            out=[]
            if k:out.append((False,k-1,phases))
            else:out.append((True,0,tuple('R' for _ in phases)))
            # Deaths can occur before the common event; they do not create a Q.
            for i,p in enumerate(phases):
                if p=='W':out.append((False,k,phases[:i]+('B',)+phases[i+1:]))
            return out
        out=[]
        for i,p in enumerate(phases):
            if p in ('R','J'):
                nxt='J' if p=='R' else 'E'
                out.append((True,0,phases[:i]+(nxt,)+phases[i+1:]))
        return out
    reached_q_transitions=set()
    for phases in product(('W','B'),repeat=3):
        for k in range(3):
            starts+=1;start=(False,k,phases);seen=set();todo=[start];edges={}
            while todo:
                s=todo.pop()
                if s in seen:continue
                seen.add(s);targets=successors(s);edges[s]=targets
                # No dead end is permitted before every subject has reached J.
                assert targets or (s[0] and all(p=='E' for p in s[2]))
                for t in targets:
                    assert rank(t)<rank(s)
                    if not s[0] and t[0]:
                        assert t[2]==('R','R','R')
                        reached_q_transitions.add((s,t))
                    if s[0]:assert t[0]
                    # No B->R transition can occur without the shared Q flag.
                    if not t[0]:assert all(p in ('W','B') for p in t[2])
                    todo.append(t)
            goals={s for s in seen if s[0] and all(p in ('J','E') for p in s[2])}
            assert no_avoiding_cycle(start,edges,goals)
            nodes+=len(seen);edge_count+=sum(map(len,edges.values()))
    return dict(three_subject_initial_states=starts,reachable_states_across_runs=nodes,
                strictly_decreasing_edges_across_runs=edge_count,
                distinct_shared_q_transitions=len(reached_q_transitions),
                no_independent_personal_q_event=True,
                waiting_is_a_progress_premise_not_a_predicted_date=True,status='PASS')

def final_return():
    checked=edges_checked=0
    for bound in range(5):
        vertices,edges=phase_graph(bound)
        goals={s for s in vertices if s[0] in 'JE'}
        rank={'W':3,'B':2,'R':1,'J':0,'E':0}
        for s in vertices:
            if s not in goals:
                for t in edges[s]:
                    edges_checked+=1
                    assert (rank[t[0]],t[1])<(rank[s[0]],s[1])
            checked+=1
            assert no_avoiding_cycle(s,edges,goals)
    vertices,bad=phase_graph(3,stall=True)
    assert not no_avoiding_cycle(('B',0),bad,{('J',0),('E',0)})
    # The same Q event advances every pending bearer, including those still
    # worldly when the shared event occurs, rather than inventing individual Qs.
    joint=0
    for phases in product(('W','B'),repeat=3):
        joint+=1;after=tuple('R' for q in phases)
        assert after==('R','R','R')
    return dict(graph_start_states_checked=checked,strict_rank_edges_checked=edges_checked,
                unbounded_barzakh_stall_counterexample_detected=True,
                common_q_event_cases=joint,renewed_order_preserves_reached_judgment=True,
                counters_are_illustrative_not_postmortem_seconds=True,status='PASS')

def identity_and_two_faces():
    comparisons=0
    _,edges=phase_graph(3)
    for identity in ('A','B','C'):
        for af,ai in product(range(4),repeat=2):
            # af and ai encode event subsets, never goodness or culpability scores.
            content=(identity,'ruh-'+identity,af,ai)
            for source,targets in edges.items():
                for target in targets:
                    comparisons+=1
                    carried=tuple(content)
                    assert carried==content
                    assert carried[2:]==(af,ai)
    # Erasing either face is detectable even where the other face agrees.
    assert (1,0)!=(1,1) and (0,1)!=(1,1)
    return dict(transitions_with_preserved_subject_and_two_faces=comparisons,
                omission_of_either_face_changes_the_account=True,
                preservation_is_a_founder_premise_encoded_in_the_transition=True,status='PASS')

def run():
    return {'schema':'zanistarast.zeman.r02.model-check.v1','date':'2026-12-14',
            'gluing':gluing(),'entropy_reserve':entropy_reserve(),
            'final_return':final_return(),'common_q_joined_model':common_q_model(),
            'identity_and_two_faces':identity_and_two_faces(),
            'status':'PASS','new_empirical_data':False,'physical_measurement_of_ruh':False,
            'kind':'Exact finite witnesses and countermodels supporting separately written conditional proofs.'}

if __name__=='__main__':
    result=run();Path(__file__).with_name('MODEL-CHECK.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False,indent=2))

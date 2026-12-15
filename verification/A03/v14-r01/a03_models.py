#!/usr/bin/env python3
"""Reproduce A03's stated finite and exact model checks; no field observations."""
from collections import deque
from fractions import Fraction as F
from itertools import combinations, permutations, product
from pathlib import Path
import argparse
import hashlib
import json
import re

HERE = Path(__file__).resolve().parent


def factorization():
    checked = 0
    for retained in product((0, 1), repeat=4):
        for target in product((0, 1), repeat=4):
            constant = all(retained[i] != retained[j] or target[i] == target[j]
                           for i in range(4) for j in range(4))
            possible = any(all(target[i] == h[retained[i]] for i in range(4))
                           for h in product((0, 1), repeat=2))
            assert constant == possible
            checked += 1
    target_set = {5-F(i, 2) for i in range(11)}
    refined = {5-F(i, 2) for i in range(5)}
    assert refined <= target_set and min(target_set) == 0 and max(target_set) == 5
    return {"finite_function_pairs": checked, "scope": "four-model binary codomains",
            "theorem_proof_in_manuscript": True, "probabilities_inferred": False}


def kepler():
    rows = []
    for speed, expected_energy, expected_l, roots in [
            (1, F(-3, 4), F(1, 2), [F(1, 3), F(1)]),
            (3, F(5, 4), F(3, 2), [F(1), F(-9, 5)])]:
        masses = [F(1), F(1)]
        positions = [(F(-1, 2), F(0)), (F(1, 2), F(0))]
        velocities = [(F(0), F(-speed, 2)), (F(0), F(speed, 2))]
        centre = [sum(m*p[k] for m, p in zip(masses, positions))/sum(masses)
                  for k in range(2)]
        momentum = [sum(m*v[k] for m, v in zip(masses, velocities)) for k in range(2)]
        energy = sum(m*sum(z*z for z in v)/2 for m, v in zip(masses, velocities))-1
        angular = sum(m*(p[0]*v[1]-p[1]*v[0])
                      for m, p, v in zip(masses, positions, velocities))
        assert centre == [0, 0] and momentum == [0, 0]
        assert energy == expected_energy and angular == expected_l
        for r in roots:
            assert energy == angular**2/r**2-1/r
        rows.append({"u": speed, "energy": str(energy), "angular_momentum": str(angular),
                     "turning_polynomial_roots": list(map(str, roots)),
                     "positive_roots": list(map(str, filter(lambda r: r > 0, roots)))})
    assert rows[0]["energy"].startswith("-") and not rows[1]["energy"].startswith("-")
    return {"cases": rows, "orbit_integration": False,
            "classification_ground": "analytical ideal Kepler argument, not a numerical sample"}


def reports():
    mean = F(5)
    assert [F(5)]*4 == [F(0)+5]*4
    assert abs(mean-5) == 0 and abs(mean-0) == 5
    assert F(120)+0 == F(116)+4
    a1, a2, x1, x2 = F(1), F(-1), F(124), F(116)
    theta = (a1*x2-a2*x1)/(a1-a2)
    offset = (x1-x2)/(a1-a2)
    assert theta == 120 and offset == 4
    for proposed in [-10, 0, 120, 200]:
        offsets = [x1-proposed, x2-proposed]
        assert [proposed+v for v in offsets] == [124, 116]
    completed = {"hub": "C", "reports": [5]*4, "version": "T", "label": "no flag"}
    unexamined = dict(completed)
    assert completed == unexamined
    execution = [True, False]
    assert len(set(execution)) == 2
    return {"shared_error_absolute_errors": [0, 5], "distinct_sensitivity_solution": [120, 4],
            "same_received_label_execution_states": execution,
            "field_error_frequency_estimated": False}


def remit_and_transmission():
    truth_table = []
    for delegation, other in product((False, True), repeat=2):
        truth_table.append([delegation, other, delegation and other])
    assert truth_table[1][-1] is False and truth_table[3][-1] is True
    delivery = []
    for arrivals in product((False, True), repeat=3):
        receipt = all(arrivals)
        assert receipt == (sum(arrivals) == 3)
        delivery.append({"delivered": list(arrivals), "full_receipt_by_round_one": receipt})
    assert sum(row["full_receipt_by_round_one"] for row in delivery) == 1
    return {"remit_boolean_cases": truth_table, "delivery_patterns": delivery,
            "failed_delivery_changes_a_positive_case_premise": True}


def graph():
    edges = [(0, 1), (0, 3), (0, 5), (1, 2), (1, 3), (1, 4), (2, 3), (2, 4)]
    adjacency = {v: set() for v in range(6)}
    for a, b in edges:
        adjacency[a].add(b)
        adjacency[b].add(a)
    distances = {}
    for start in adjacency:
        dist = {start: 0}
        queue = deque([start])
        while queue:
            v = queue.popleft()
            for w in adjacency[v]:
                if w not in dist:
                    dist[w] = dist[v]+1
                    queue.append(w)
        distances[start] = dist
    between = {v: F(0) for v in range(6)}
    pairs = 0
    for start, end in combinations(range(6), 2):
        paths = []
        def visit(path):
            v = path[-1]
            if v == end:
                paths.append(path)
                return
            for w in adjacency[v]:
                if w not in path:
                    visit(path+[w])
        visit([start])
        shortest = min(map(len, paths))
        assert shortest-1 == distances[start][end]
        paths = [p for p in paths if len(p) == shortest]
        for v in range(6):
            if v not in (start, end):
                between[v] += F(sum(v in p[1:-1] for p in paths), len(paths))
        pairs += 1
    degree = [len(adjacency[v]) for v in range(6)]
    sums = [sum(distances[v].values()) for v in range(6)]
    close = [F(5, d) for d in sums]
    bet = list(between.values())
    assert degree == [3, 4, 3, 3, 2, 1]
    assert sums == [7, 6, 8, 7, 9, 11]
    assert bet == [F(4), F(7, 2), F(1, 2), F(1), F(0), F(0)]
    assert degree.index(max(degree)) == close.index(max(close)) == 1
    assert bet.index(max(bet)) == 0
    return {"vertices": 6, "edges": edges, "unordered_pairs": pairs, "degree": degree,
            "distance_sums": sums, "closeness": list(map(str, close)),
            "unnormalized_betweenness": list(map(str, bet)),
            "all_graph_enumeration_or_minimality_claim": False}


def identity():
    # Snapshots record locations; assignments record which individual occupies them.
    assignments = list(permutations(("c", "l", "r")))
    central_original = [a[0] == "c" for a in assignments]
    assert len(assignments) == 6 and sum(central_original) == 2
    stay = [("c", "l", "r")]*3
    return_after_exchange = [("c", "l", "r"), ("l", "c", "r"), ("c", "l", "r")]
    assert stay[0] == return_after_exchange[0] and stay[-1] == return_after_exchange[-1]
    assert all(a[0] == "c" for a in stay)
    assert not all(a[0] == "c" for a in return_after_exchange)
    return {"cross_time_assignments": 6, "original_at_centre_at_second_time": 2,
            "same_endpoints_do_not_determine_continuous_central_occupancy": True}


def closure_and_timing():
    transitions = {"q": {"q", "e"}, "p": {"p", "q", "e"}, "e": {"e"}}
    qualifying = {"q"}
    def closure(edges):
        reaches = set(qualifying)
        while True:
            more = {x for x, ys in edges.items() if ys & reaches}
            if more <= reaches:
                break
            reaches |= more
        return set(edges)-reaches
    closed = closure(transitions)
    assert closed == {"e"}
    assert all(transitions[x] <= closed for x in closed)
    wider = {x: set(ys) for x, ys in transitions.items()}
    wider["e"].add("q")
    assert closure(wider) == set()
    assert not {"p", "e"} <= closed and {"e"} <= closed
    earliest, latest_finish, duration = F(2), F(6), F(3)
    starts = (max(earliest, F(1)), latest_finish-duration)
    assert starts == (2, 3)
    assert max(earliest, F(4))+duration > latest_finish
    return {"closure": sorted(closed), "closure_after_added_replenishment_edge": [],
            "timely_start_interval": list(map(str, starts)),
            "late_information_has_feasible_start": False,
            "reachable_implies_actual_resumption": False}



def policy_transfer_exact():
    """Independent policy enumeration vs the stated singleton/time criterion."""
    n=choices_examined=successful=0
    target_intervals=[(0,1),(1,2),(0,2),(1,0)]
    for source_rule in product((1,2),repeat=2):
        for correspondence in product(range(2),repeat=3):
            desired=tuple(source_rule[i]for i in correspondence)
            for obs in product(range(2),repeat=3):
                labels=sorted(set(obs))
                groups={y:[i for i in range(3)if obs[i]==y]for y in labels}
                for bounds in product(target_intervals,repeat=3):
                    for releases in product(range(3),repeat=len(labels)):
                        ready=dict(zip(labels,releases));brute=False
                        for values in product(range(3),repeat=len(labels)):
                            candidate=dict(zip(labels,values));choices_examined+=1
                            if all(candidate[obs[i]]==desired[i]
                                   and candidate[obs[i]]>=ready[obs[i]]
                                   and bounds[i][0]<=candidate[obs[i]]<=bounds[i][1]
                                   for i in range(3)):
                                brute=True;break
                        criterion=True
                        for y,indices in groups.items():
                            act={desired[i]for i in indices}
                            if len(act)!=1:
                                criterion=False;break
                            s=next(iter(act))
                            lower=max(ready[y],max(bounds[i][0]for i in indices))
                            upper=min(bounds[i][1]for i in indices)
                            if not lower<=s<=upper:
                                criterion=False;break
                        assert brute==criterion
                        n+=1;successful+=brute
    return {"configured_models":n,"candidate_rules_examined":choices_examined,
            "successful_choice_preserving_models":successful,"mismatches":0,
            "source_histories":2,"target_histories":3,"source_choices":[1,2],
            "candidate_target_starts":[0,1,2],"release_times":[0,1,2],
            "target_intervals":[list(i)for i in target_intervals],
            "all_nonempty_observation_classes_only":True,
            "real_time_result_ground":"Analytical proof, not extrapolation from this grid."}


def stronger_bridge():
    n=0;expanded=[(-1,2),(-1,3),(0,2),(0,3)]
    for rule in product((1,2),repeat=2):
        for obs in product(range(2),repeat=2):
            labels=sorted(set(obs))
            for values in product(range(2),repeat=len(labels)):
                psi=dict(zip(labels,values))
                pi=tuple(psi[y]for y in obs)
                for intervals in product(expanded,repeat=2):
                    for releases in product((0,1),repeat=len(labels)):
                        ready=dict(zip(labels,releases))
                        candidate={y:rule[psi[y]]for y in labels}
                        assert all(candidate[obs[i]]==rule[pi[i]]
                                   and candidate[obs[i]]>=ready[obs[i]]
                                   and intervals[i][0]<=candidate[obs[i]]<=intervals[i][1]
                                   for i in range(2))
                        n+=1
    return {"configured_sufficient_bridge_cases":n,"all_successful":True,
            "source_intervals":[[0,2],[0,2]],"source_release":1,
            "target_release_no_later_than_source":True,
            "scope":"Finite witnesses of the sufficient bridge, no general synthesis algorithm."}


def five_cases():
    source=[2,4];base=[(2,4),(4,6)]
    configs=[
        ("A",[0,0],1,base,False,True,[4]),
        ("B",[0,1],1,base,True,True,[2,4]),
        ("C",[0,1],3,base,False,True,[3,4]),
        ("D",[0,1],7,base,False,False,[]),
        ("E",[0,1],1,[(2,3),(4,5)],True,True,[2,4])]
    rows=[]
    for name,obs,r,intervals,want_preserve,want_any,witness in configs:
        labels=sorted(set(obs));preserve=False;any_rule=False
        for values in product(range(8),repeat=len(labels)):
            candidate=dict(zip(labels,values))
            works=all(candidate[obs[i]]>=r and intervals[i][0]<=candidate[obs[i]]<=intervals[i][1]for i in range(2))
            any_rule|=works
            preserve|=works and all(candidate[obs[i]]==source[i]for i in range(2))
        assert preserve==want_preserve and any_rule==want_any
        if witness:
            candidate=dict(zip(labels,witness))
            assert all(r<=candidate[obs[i]]and intervals[i][0]<=candidate[obs[i]]<=intervals[i][1]for i in range(2))
        rows.append({"case":name,"preserves_source_choice":preserve,
                     "some_target_rule_works":any_rule,"witness_by_observation":witness})
    # Interval containment and full source-observation recovery are sufficient,
    # rather than necessary for a particular successful policy.
    assert not(2<=2 and 4<=3)and 2 in range(2,4)
    assert all(lo<=4<=hi for lo,hi in base)
    return {"table_rows":rows,"narrowing_can_preserve_chosen_starts":True,
            "merged_observation_can_preserve_constant_source_action":True}


def main():
    checks={}
    for name,fn in [("factorization",factorization),("kepler",kepler),
                    ("reporting",reports),("remit_and_transmission",remit_and_transmission),
                    ("graph",graph),("identity",identity),("closure_and_timing",closure_and_timing),
                    ("choice_preserving_transfer",policy_transfer_exact),
                    ("sufficient_bridge",stronger_bridge),("five_transfer_cases",five_cases)]:
        checks[name]=fn()
    result={"schema":"zanistarast.a03.models.v2","article_id":"A03","version":"v14-r01",
            "checks":checks,"passed_groups":len(checks),"verified":True,
            "new_empirical_observations":0,"probabilities_assigned":False,
            "independent_peer_review_claimed":False}
    (HERE/'model-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({"passed_groups":len(checks),"transfer_models":checks["choice_preserving_transfer"]["configured_models"],
                      "sufficient_bridge_cases":checks["sufficient_bridge"]["configured_sufficient_bridge_cases"]}))


if __name__=="__main__":
    main()

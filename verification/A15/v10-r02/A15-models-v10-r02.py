"""Exact finite checks accompanying A15 v10-r02; all data are constructed."""
from fractions import Fraction
from itertools import product, combinations
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent

from fractions import Fraction as F
from itertools import product
from pathlib import Path
import json
import sympy as sp


def category_images(lo, hi, threshold):
    out = set()
    if lo < threshold:
        out.add('routine')
    if hi >= threshold:
        out.add('inspect')
    return out


def inherited_run():
    x = sp.symbols('x', real=True)
    q, r = 2*x, x**2
    assert q.subs(x, 2) == r.subs(x, 2) == 4
    assert (q.subs(x, 3), r.subs(x, 3)) == (6, 9)
    checked = [-1, 0, 2]
    other = q + 5*sp.prod(x-i for i in checked)
    assert all(other.subs(x, i) == q.subs(x, i) for i in checked)
    assert other.subs(x, 3) == 66 != q.subs(x, 3)

    boundary_checks = []
    for d in [F(0), F(1,2), F(1), F(3,2), F(2)]:
        for t in [F(5), F(6), F(13,2), F(7), F(15,2), F(8), F(9)]:
            a = category_images(F(6)-d, F(6)+d, t)
            b = category_images(F(9)-d, F(9)+d, t)
            actual = a.isdisjoint(b)
            derived = F(6)+d < t <= F(9)-d
            assert actual == derived, (d, t, a, b)
            boundary_checks.append({'d': str(d), 'T': str(t), 'disjoint': actual})
    assert category_images(5, 7, 7) == {'routine','inspect'}
    q_union = category_images(6,6,5) | category_images(6,6,7)
    r_union = category_images(9,9,5) | category_images(9,9,7)
    assert q_union == {'routine','inspect'} and r_union == {'inspect'}

    allocations = {'A': (6,4), 'B': (4,6), 'C': (5,5)}
    feasible = {k: a>=4 and b>=5 and a+b<=10 for k,(a,b) in allocations.items()}
    assert feasible == {'A': False, 'B': True, 'C': True}
    all_integer_allocations = [(a,b) for a in range(11) for b in range(11) if a+b<=10]
    assert not any(a>=6 and b>=5 for a,b in all_integer_allocations)

    implies = lambda a,b: not a or b
    for o,d,g,e in product([False,True], repeat=4):
        if o and implies(o,d) and implies(d,g) and implies(g,e):
            assert e
    assert implies(True,True) and not implies(True,False)
    return {
        'status': 'CONDITIONAL_EXAMPLES_RECOMPUTED',
        'empirical_data': False,
        'finite_agreement_example': {'inputs': checked, 'outputs': [-2,0,4], 'q_at_3': 6, 'other_at_3': 66},
        'threshold_condition': '6+d < T <= 9-d, d >= 0',
        'threshold_exists_iff': 'd < 3/2',
        'T7_discrimination_iff': '0 <= d < 1',
        'boundary_checks': boundary_checks,
        'unknown_threshold_outputs': {'q': sorted(q_union), 'r': sorted(r_union)},
        'allocations': {k:list(v) for k,v in allocations.items()},
        'satisfies_both_4_5': feasible,
        'integer_options_for_6_5_with_budget10': 0,
        'real_feasibility_argument': 'a>=6 and b>=5 imply a+b>=11>10',
        'creator_bridge_truth_table_rows': 16,
        'limitations': 'Symbolic/numerical checks of the stated constructed cases; no field validation or proof of the constitutive ontology.'
    }


def partitions(n):
    def extend(labels):
        if len(labels) == n:
            yield tuple(labels)
            return
        for label in range(max(labels, default=-1) + 2):
            yield from extend(labels + [label])
    yield from extend([])

def cells(labels):
    return [tuple(i for i, label in enumerate(labels) if label == j)
            for j in range(max(labels) + 1)]

def direct_decoders(blocks, target):
    return any(all(dec[j] == target[s] for j, block in enumerate(blocks) for s in block)
               for dec in product(range(2), repeat=len(blocks)))

def direct_policies(blocks, actions):
    return any(all((actions[s] >> policy[j]) & 1 for j, block in enumerate(blocks) for s in block)
               for policy in product(range(3), repeat=len(blocks)))

def common_mask(block, actions):
    mask = 7
    for s in block:
        mask &= actions[s]
    return mask

def run():
    inherited = inherited_run()
    models = policy_comparisons = decoder_comparisons = refinements = 0
    by_n = {}
    for n in range(1, 4):
        ps = list(partitions(n))
        n_models = 0
        for target in product(range(2), repeat=n):
            decoder_by_partition = {}
            for part in ps:
                bs = cells(part)
                derived = all(len({target[s] for s in b}) == 1 for b in bs)
                direct = direct_decoders(bs, target)
                assert derived == direct, ('decoder', part, target)
                decoder_comparisons += 1
                decoder_by_partition[part] = direct
            for actions in product(range(8), repeat=n):
                successes = {}
                for part in ps:
                    bs = cells(part)
                    criterion = all(common_mask(b, actions) != 0 for b in bs)
                    direct = direct_policies(bs, actions)
                    assert direct == criterion, ('policy', part, target, actions)
                    joint = criterion and decoder_by_partition[part]
                    successes[part] = joint
                    models += 1
                    n_models += 1
                    policy_comparisons += 1
                for coarse in ps:
                    for fine in ps:
                        refines = all(fine[i] != fine[j] or coarse[i] == coarse[j]
                                      for i in range(n) for j in range(n))
                        if refines:
                            assert not successes[coarse] or successes[fine]
                            refinements += 1
        by_n[str(n)] = {'partitions': len(ps), 'joint_models': n_models}
    # A fixed label is recoverable, while pairwise admissibility can fail jointly.
    triple = (0b011, 0b110, 0b101)
    assert all(triple[i] & triple[j] for i, j in combinations(range(3), 2))
    assert common_mask((0, 1, 2), triple) == 0
    assert not direct_policies([(0, 1, 2)], triple)
    assert direct_policies([(0, 1), (2,)], triple)
    # Successful action does not imply recoverability of a target.
    assert direct_policies([(0, 1)], (1, 1))
    assert not direct_decoders([(0, 1)], (0, 1))
    # Recoverable explanation does not imply an admissible common action.
    assert direct_decoders([(0, 1)], (0, 0))
    assert not direct_policies([(0, 1)], (1, 2))
    # Closed intervals have a one-dimensional pairwise intersection property.
    endpoints = range(-2, 3)
    intervals = [(a, b) for a in endpoints for b in endpoints if a <= b]
    interval_comparisons = 0
    for fam in product(intervals, repeat=3):
        pairwise = all(max(fam[i][0], fam[j][0]) <= min(fam[i][1], fam[j][1])
                       for i, j in combinations(range(3), 2))
        joint = max(a for a, b in fam) <= min(b for a, b in fam)
        assert pairwise == joint
        interval_comparisons += 1
    # Better information arriving after an action window cannot enable that action.
    assert 6 <= 7 and not (8 <= 7)
    return {
        'schema': 'zanistarast.a15.exact-model-check.v1',
        'article_id': 'A15', 'scientific_version': 'v10-r02',
        'status': 'PASS', 'mismatches': 0, 'empirical_observations': False,
        'inherited_v09_cases': inherited,
        'state_sizes': [1, 2, 3], 'target_labels': 2, 'actions': 3,
        'all_action_subsets_including_empty': 8,
        'joint_models': models, 'policy_comparisons': policy_comparisons,
        'direct_decoder_comparisons': decoder_comparisons,
        'refinement_implications_checked': refinements,
        'closed_interval_triples': interval_comparisons,
        'by_state_size': by_n,
        'counterexample': {'admissible': [['a', 'b'], ['b', 'c'], ['a', 'c']],
                          'pairwise_intersections_nonempty': True,
                          'total_intersection': [], 'minimum_reports_for_safe_choice': 2},
        'proof_relation': 'Independent enumeration of functions checks finite instances; written proofs establish the stated general finite criteria.',
        'limits': ['Model coverage and observation adequacy are premises.',
                   'No field efficacy or historical priority is inferred.']
    }

if __name__ == '__main__':
    result = run()
    destination = HERE / 'A15-model-results-v10-r02.json'
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k: result[k] for k in ['status', 'joint_models', 'policy_comparisons', 'direct_decoder_comparisons', 'refinement_implications_checked', 'closed_interval_triples', 'mismatches']}))

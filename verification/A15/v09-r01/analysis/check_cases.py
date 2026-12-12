"""Recompute A15's conditional examples; no empirical measurements are used."""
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


def run():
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
        'limitations': 'Symbolic/numerical internal check, not external peer review, field validation, or a proof of the constitutive ontology.'
    }


if __name__ == '__main__':
    destination = Path(__file__).resolve().parent.parent / 'CASE-CHECK.json'
    result = run()
    destination.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(result['status'])

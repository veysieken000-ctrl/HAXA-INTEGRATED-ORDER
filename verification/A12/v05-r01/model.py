"""A12 v05-r01: finite checks of warranted action and informative inquiry.

All inputs are stipulated finite mathematical cases, not participant records.
Run with Python 3. Output is written next to this file. Standard library only.
The general proofs are in manuscript sections 9-10; enumeration checks code.
"""
from collections import defaultdict
from itertools import combinations, product
from pathlib import Path
import json


def cells(observation):
    groups = defaultdict(list)
    for state, value in enumerate(observation):
        groups[value].append(state)
    return tuple(tuple(v) for v in groups.values())


def common_action_mask(block, admissible):
    if not block:
        raise ValueError('An empty compatibility cell is inconsistent, not a verdict.')
    value = admissible[block[0]]
    for state in block[1:]:
        value &= admissible[state]
    return value


def adequate(observation, admissible):
    if not observation or len(observation) != len(admissible):
        raise ValueError('Nonempty aligned states are required.')
    if any(a <= 0 or a > 7 for a in admissible):
        raise ValueError('This checker requires nonempty subsets of three actions.')
    return all(common_action_mask(b, admissible) for b in cells(observation))


def policy_by_enumeration(observation, admissible):
    """Independent check: enumerate actual assignments of three actions to cells."""
    blocks = cells(observation)
    for policy in product(range(3), repeat=len(blocks)):
        if all(all(admissible[s] & (1 << action) for s in block)
               for block, action in zip(blocks, policy)):
            return policy
    return None


def minimal_conflicts(observation, admissible):
    conflicts = []
    for block in cells(observation):
        for length in range(2, len(block) + 1):
            for subset in combinations(block, length):
                if common_action_mask(subset, admissible):
                    continue
                if all(common_action_mask(subset[:i] + subset[i+1:], admissible)
                       for i in range(len(subset))):
                    conflicts.append(subset)
    return tuple(conflicts)


def refine(observation, queries):
    return tuple((old,) + tuple(q[s] for q in queries)
                 for s, old in enumerate(observation))


def splits_every_conflict(conflicts, queries):
    return all(any(len({q[s] for s in conflict}) > 1 for q in queries)
               for conflict in conflicts)


def run():
    mappings = tuple(product((0, 1), repeat=3))
    assignments = tuple(product(range(1, 8), repeat=3))
    baseline_checks = refinement_checks = retained_truth_checks = 0
    hypergraph_checks = strict_action_gains = 0
    for admissible, obs in product(assignments, mappings):
        base_ok = adequate(obs, admissible)
        assert base_ok == (policy_by_enumeration(obs, admissible) is not None)
        baseline_checks += 1
        conflicts = minimal_conflicts(obs, admissible)
        coarse = {s: block for block in cells(obs) for s in block}
        for query in mappings:
            fine_obs = refine(obs, (query,))
            fine_ok = adequate(fine_obs, admissible)
            assert fine_ok == (policy_by_enumeration(fine_obs, admissible) is not None)
            assert fine_ok == splits_every_conflict(conflicts, (query,))
            refinement_checks += 1
            hypergraph_checks += 1
            strict_action_gains += int(fine_ok and not base_ok)
            for block in cells(fine_obs):
                parent = coarse[block[0]]
                old = common_action_mask(parent, admissible)
                new = common_action_mask(block, admissible)
                assert old & new == old
            policy = policy_by_enumeration(fine_obs, admissible)
            if policy is not None:
                selected = {s: a for block, a in zip(cells(fine_obs), policy) for s in block}
                for true_state in range(3):
                    assert admissible[true_state] & (1 << selected[true_state])
                    retained_truth_checks += 1

    # All two-question designs for three states, with positive costs 2 and 3.
    # Minimum cost from conflict splitting is compared with direct policy search.
    optimization_problems = optimization_candidates = infeasible_designs = 0
    for admissible, q1, q2 in product(assignments, mappings, mappings):
        obs = (0, 0, 0)
        conflicts = minimal_conflicts(obs, admissible)
        queries = (q1, q2)
        by_conflict, by_policy = [], []
        for bits in range(4):
            chosen = tuple(queries[i] for i in range(2) if bits & (1 << i))
            cost = sum((2, 3)[i] for i in range(2) if bits & (1 << i))
            split = splits_every_conflict(conflicts, chosen)
            direct = policy_by_enumeration(refine(obs, chosen), admissible) is not None
            assert split == direct
            optimization_candidates += 1
            if split:
                by_conflict.append(cost)
            if direct:
                by_policy.append(cost)
        assert (min(by_conflict) if by_conflict else None) == (min(by_policy) if by_policy else None)
        infeasible_designs += int(not by_policy)
        optimization_problems += 1

    # Pairwise compatibility is insufficient: every pair shares an action,
    # but the three-way intersection is empty. A question resolving a pair
    # of labels is therefore not a general substitute for the full condition.
    triangle = (0b011, 0b110, 0b101)
    assert all(triangle[i] & triangle[j] for i, j in combinations(range(3), 2))
    assert not adequate((0, 0, 0), triangle)
    assert minimal_conflicts((0, 0, 0), triangle) == ((0, 1, 2),)
    assert adequate((0, 0, 1), triangle)
    assert not adequate((0, 0, 0), triangle)

    # Emotion labels can remain distinct while a shared action is warranted.
    labels = ('fear', 'anger', 'surprise')
    shared = (0b011, 0b101, 0b001)
    assert len(set(labels)) == 3 and adequate((0, 0, 0), shared)

    # Failed inclusion invalidates the guarantee: the truth was deleted.
    misspecified = (0b001, 0b010)
    modeled_only = (0,)
    modeled_policy = 0
    assert misspecified[modeled_only[0]] & (1 << modeled_policy)
    assert not (misspecified[1] & (1 << modeled_policy))

    # Observation refinement is not an intervention. If the question changes
    # the situation, admissible sets must be recomputed before any guarantee.
    before, after = (0b001, 0b001), (0b010, 0b010)
    assert adequate((0, 0), before) and adequate((0, 0), after)
    assert not (after[0] & 0b001)

    rejected = []
    for name, obs, acts in [('empty_states', (), ()),
                            ('empty_action_set', (0,), (0,)),
                            ('misaligned', (0, 1), (1,))]:
        try:
            adequate(obs, acts)
        except ValueError:
            rejected.append(name)
        else:
            raise AssertionError(name)
    try:
        common_action_mask((), (1,))
    except ValueError:
        rejected.append('empty_compatibility_cell')
    else:
        raise AssertionError('An empty cell was accepted.')

    return {
        'schema': 'zanistarast.a12.v05-r01.finite-model-results.v1',
        'scope': 'STIPULATED_FINITE_MODELS_NO_PARTICIPANT_DATA',
        'states': 3, 'actions': 3, 'nonempty_action_assignments': len(assignments),
        'binary_maps': len(mappings),
        'baseline_policy_checks': baseline_checks,
        'single_question_policy_checks': refinement_checks,
        'minimal_conflict_equivalence_checks': hypergraph_checks,
        'strict_gains_in_availability_of_common_action': strict_action_gains,
        'true_state_action_membership_checks': retained_truth_checks,
        'two_question_cost_problems': optimization_problems,
        'question_subsets_checked': optimization_candidates,
        'infeasible_two_question_designs': infeasible_designs,
        'all_direct_policy_and_conflict_solutions_agree': True,
        'triangle_counterexample_verified': True,
        'common_action_without_emotion_identification_verified': True,
        'truth_omission_counterexample_verified': True,
        'question_intervention_counterexample_verified': True,
        'invalid_inputs_rejected': rejected,
        'general_proofs_in_manuscript': True,
        'finite_enumeration_is_not_general_proof': True,
        'historical_priority_of_mathematical_results_established': False,
        'empirical_or_clinical_effectiveness_established': False,
        'ontological_truth_established_by_enumeration': False,
    }


if __name__ == '__main__':
    result = run()
    Path(__file__).with_name('MODEL-RESULTS.json').write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(result, ensure_ascii=False, indent=2))

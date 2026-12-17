"""Finite witnesses and independent checks for L2-VARLIK v09-r01.

Run with Python 3; standard library only. These are constructed finite models,
not observations of organisms, interventions, treatment effects or human value.
"""
from functools import lru_cache
from itertools import product
from pathlib import Path
import json


def subsets(values):
    values = tuple(values)
    return [frozenset(values[i] for i in range(len(values)) if mask & (1 << i))
            for mask in range(1, 1 << len(values))]


def winning_layers(states, transitions, observations, goal, horizon):
    """Safe states are explicit; an image outside them is an unsafe operation.

    Domain validation is separate from the recurrence. In applications, safety
    must cover the whole modeled operation, not merely its terminal sample.
    """
    states = frozenset(states)
    beliefs = subsets(states)
    layers = [{b for b in beliefs if b <= goal}]
    for _ in range(horizon):
        layer = set(layers[0])
        for belief in beliefs:
            for action, transition in enumerate(transitions):
                image = {transition[s] for s in belief}
                if not image <= states:
                    continue
                cells = {}
                for state in image:
                    cells.setdefault(observations[action][state], set()).add(state)
                if all(frozenset(cell) in layers[-1] for cell in cells.values()):
                    layer.add(belief)
                    break
        layers.append(layer)
    return layers


@lru_cache(None)
def all_policy_trees(horizon):
    """Independent oracle: enumerate explicit observation-labelled action trees."""
    if horizon == 0:
        return (None,)
    previous = all_policy_trees(horizon - 1)
    return (None,) + tuple((a, left, right) for a in (0, 1)
                          for left in previous for right in previous)


def simulate_tree(tree, state, transitions, observations, goal):
    if tree is None:
        return state in goal
    action, branch0, branch1 = tree
    successor = transitions[action][state]
    if successor not in (0, 1):
        return False
    return simulate_tree((branch0, branch1)[observations[action][successor]],
                         successor, transitions, observations, goal)


def original_order_checks():
    supply = lambda s: (s[0], 1, s[2] * s[0])
    repair = lambda s: (s[2], s[1], s[2])
    preserved_supply = lambda s: (s[0], 1, s[2])
    witness = (0, 0, 1)
    first = supply(repair(witness))
    second = repair(supply(witness))
    assert first == (1, 1, 1) and second == (0, 1, 0)
    checks = 0
    for state in product((0, 1), repeat=3):
        assert preserved_supply(repair(state)) == repair(preserved_supply(state))
        checks += 1
    return {'preserved_supply_commutation_states': checks,
            'witness_repair_then_supply': first, 'witness_supply_then_repair': second}


def identification_checks():
    checked = 0
    for size in range(1, 6):
        for observation in product((0, 1), repeat=size):
            for predicate in product((0, 1), repeat=size):
                constant = all(observation[i] != observation[j] or predicate[i] == predicate[j]
                               for i in range(size) for j in range(size))
                decoder_exists = any(all(decoder[observation[i]] == predicate[i] for i in range(size))
                                     for decoder in product((0, 1), repeat=2))
                assert constant == decoder_exists
                checked += 1
    erased_tests = 0
    erased_witnesses = 0
    for size in range(1, 4):
        for transition in product(range(size), repeat=size):
            for predicate in product((0, 1), repeat=size):
                erased = any(transition[i] == transition[j] and predicate[i] != predicate[j]
                             for i in range(size) for j in range(size))
                for terminal_measurement in product((0, 1), repeat=size):
                    observation = tuple(terminal_measurement[transition[i]] for i in range(size))
                    identifiable = any(all(decoder[observation[i]] == predicate[i] for i in range(size))
                                       for decoder in product((0, 1), repeat=2))
                    if erased:
                        assert not identifiable
                        erased_witnesses += 1
                    erased_tests += 1
    return {'decoder_equivalence_cases': checked, 'erasure_cases': erased_tests,
            'erasure_witnesses': erased_witnesses}


def policy_checks():
    transition_maps = tuple(product((0, 1, 2), repeat=2))
    observation_maps = ((0, 0), (0, 1))
    beliefs = subsets((0, 1))
    goals = beliefs
    models = oracle_checks = 0
    for transitions in product(transition_maps, repeat=2):
        for observations in product(observation_maps, repeat=2):
            for goal in goals:
                layers = winning_layers((0, 1), transitions, observations, goal, 2)
                for horizon in range(3):
                    for belief in beliefs:
                        oracle = any(all(simulate_tree(tree, s, transitions, observations, goal)
                                         for s in belief) for tree in all_policy_trees(horizon))
                        assert oracle == (belief in layers[horizon])
                        oracle_checks += 1
                models += 1
    refinement_checks = 0
    for transitions in product(transition_maps, repeat=2):
        for goal in goals:
            coarse = winning_layers((0, 1), transitions, ((0, 0), (0, 0)), goal, 3)
            fine = winning_layers((0, 1), transitions, ((0, 1), (0, 1)), goal, 3)
            for horizon in range(4):
                for belief in beliefs:
                    assert belief not in coarse[horizon] or belief in fine[horizon]
                    refinement_checks += 1
    return {'distinct_small_models': models, 'explicit_policy_tree_comparisons': oracle_checks,
            'maximum_oracle_depth': 2, 'fixed_cost_refinement_checks': refinement_checks,
            'policy_trees_by_depth': {n: len(all_policy_trees(n)) for n in range(3)}}


def diagnostic_case():
    # 0=L-impaired,1=R-impaired,2=L-restored,3=R-restored,4/5=unsafe.
    transitions = ((2, 5, 2, 3), (4, 3, 2, 3), (0, 1, 2, 3))
    coarse = ((0, 0, 1, 1),) * 3
    diagnostic = (coarse[0], coarse[1], (0, 1, 0, 1))
    states = (0, 1, 2, 3)
    goal = frozenset((2, 3))
    belief = frozenset((0, 1))
    with_test = winning_layers(states, transitions, diagnostic, goal, 2)
    no_discrimination = winning_layers(states, transitions, coarse, goal, 2)
    assert frozenset((0,)) in with_test[1]
    assert frozenset((1,)) in with_test[1]
    assert belief not in with_test[1]
    assert belief in with_test[2]
    assert belief not in no_discrimination[2]
    return {'states': states, 'goal': sorted(goal), 'initial_belief': sorted(belief),
            'transitions': transitions, 'diagnostic_observations': diagnostic,
            'each_known_history_repairable_in_one_step': True,
            'common_policy_in_one_step': False,
            'diagnosis_then_conditional_repair_in_two_steps': True,
            'coarse_diagnosis_common_policy_in_two_steps': False,
            'timely_diagnosis_necessary_in_this_example': True}


def main():
    result = {'article_id': 'L2-VARLIK', 'scientific_version': 'v09-r01',
              'scope': 'Constructed finite models; no biological or clinical efficacy claim.',
              'order': original_order_checks(), 'identification': identification_checks(),
              'policies': policy_checks(), 'diagnostic_case': diagnostic_case(),
              'all_checks_passed': True}
    output = Path(__file__).resolve().with_name('L2-VARLIK-model-results-v09-r01.json')
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    main()

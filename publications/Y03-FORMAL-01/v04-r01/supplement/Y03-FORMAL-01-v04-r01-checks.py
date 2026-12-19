"""Reproduce the finite verification cases for Y03-FORMAL-01 v04-r01.

Uses Python 3.10 or later and its standard library. Prints the report as JSON.
"""

import json
from dataclasses import dataclass
from itertools import combinations, product
from typing import Callable


@dataclass(frozen=True)
class Result:
    tag: str
    value: int | None
    report: tuple[str, ...] = ()


Operation = Callable[[int], Result]
Rule = tuple[frozenset[int], int]
OUTCOMES = (Result("OK", 0), Result("OK", 1), Result("FAIL", None), Result("UNKNOWN", None))
EXPECTED = {
    "associativity_cases": 8192,
    "unit_law_equalities": 64,
    "short_circuit_cases": 2,
    "five_stage_cases": 2048,
    "stage_tag_pairs": 30,
    "stage_tag_legal": 5,
    "stage_tag_mismatch": 25,
    "grounded_rule_configurations": 4096,
    "single_root_removal_configurations": 6144,
    "maximum_saturation_rounds_in_grid": 3,
    "named_grounding_witnesses": 5,
    "archive_reopening_witnesses": 1,
    "hard_gate_score_cases": 6,
    "fuel_cases": 42,
}


def require(condition, context):
    if not condition:
        raise AssertionError(context)


def bind(first: Result, following: Operation) -> Result:
    if first.tag != "OK":
        return first
    if first.value is None:
        raise ValueError("Successful outcome requires a value.")
    result = following(first.value)
    return Result(result.tag, result.value, first.report + result.report)


def tagged_result(code: int, stage: str) -> Result:
    outcome = OUTCOMES[code]
    return Result(outcome.tag, outcome.value, (stage,))


def read_table(table: tuple[int, int], stage: str) -> Operation:
    return lambda state: tagged_result(table[state], stage)


def check_composition():
    tables = tuple(product(range(4), repeat=2))
    associativity = 0
    for first, second, third in product(tables, repeat=3):
        f, g, h = read_table(first, "H"), read_table(second, "Z"), read_table(third, "M")
        for state in (0, 1):
            left = bind(bind(f(state), g), h)
            right = bind(f(state), lambda next_state: bind(g(next_state), h))
            require(left == right, (first, second, third, state))
            associativity += 1

    units = 0
    for table, state in product(tables, (0, 1)):
        f = read_table(table, "H")
        identity = lambda value: Result("OK", value)
        require(bind(f(state), identity) == f(state), ("right unit", table, state))
        require(bind(identity(state), f) == f(state), ("left unit", table, state))
        units += 2

    def forbidden(_):
        raise AssertionError("Stopping result called its suffix.")

    for tag in ("FAIL", "UNKNOWN"):
        stopped = Result(tag, None, ("H",))
        require(bind(stopped, forbidden) == stopped, ("short circuit", tag))

    return {
        "associativity_cases": associativity,
        "unit_law_equalities": units,
        "short_circuit_cases": 2,
    }


def accepts_stage(operator: int, input_tag: int) -> bool:
    return input_tag == operator - 1


def check_stages():
    cases = 0
    stage_names = ("H", "Z", "M", "B", "S")
    for codes in product(range(4), repeat=5):
        for state in (0, 1):
            result = Result("OK", state)
            for name, code in zip(stage_names, codes):
                result = bind(result, lambda _: tagged_result(code, name))
            stop = next((i for i, code in enumerate(codes) if code >= 2), 4)
            require(result == Result(OUTCOMES[codes[stop]].tag, OUTCOMES[codes[stop]].value,
                                     stage_names[:stop + 1]), ("chain", codes, state))
            cases += 1

    permitted = {(1, 0), (2, 1), (3, 2), (4, 3), (5, 4)}
    pairs = tuple(product(range(1, 6), range(6)))
    accepted = {pair for pair in pairs if accepts_stage(*pair)}
    require(permitted == accepted, "stage-tag compatibility table")
    return {
        "five_stage_cases": cases,
        "stage_tag_pairs": len(pairs),
        "stage_tag_legal": len(accepted),
        "stage_tag_mismatch": len(pairs) - len(accepted),
    }


def subsets(items):
    return tuple(frozenset(choice) for size in range(len(items) + 1)
                 for choice in combinations(items, size))


def close(roots: frozenset[int], rules: tuple[Rule, ...]):
    known = roots
    rounds = 0
    while True:
        rounds += 1
        enlarged = known | {head for premises, head in rules if premises <= known}
        if enlarged == known:
            return known, rounds
        known = enlarged


def reference_closure(root_set, rules, all_claim_sets):
    closed = (candidate for candidate in all_claim_sets
              if root_set <= candidate and
              all(head in candidate or not premises <= candidate for premises, head in rules))
    return frozenset.intersection(*closed)


def reachable(changed, rules):
    found = {changed}
    while True:
        expanded = found | {head for premises, head in rules if found & premises}
        if expanded == found:
            return found
        found = expanded


def check_grounding():
    universe = (0, 1, 2)
    rule_inventory = tuple((premises, head) for head in universe
                           for premises in subsets(tuple(claim for claim in universe if claim != head))
                           if premises)
    require(len(rule_inventory) == 9, "positive rule inventory")
    claim_sets = subsets(universe)
    checked = removals = maximum_rounds = 0
    for rule_set in subsets(rule_inventory):
        rules = tuple(rule_set)
        computed = {}
        for roots in claim_sets:
            known, rounds = close(roots, rules)
            require(known == reference_closure(roots, rules, claim_sets), ("closure", roots, rules))
            require(rounds <= len(universe) - len(roots) + 1, ("round bound", roots, rules))
            computed[roots] = known
            checked += 1
            maximum_rounds = max(maximum_rounds, rounds)
        for roots in claim_sets:
            for root in roots:
                before = computed[roots]
                after = computed[roots - {root}]
                require(after <= before and before - after <= reachable(root, rules),
                        ("root removal", roots, root, rules))
                removals += 1

    cycle = ((frozenset({0}), 1), (frozenset({1}), 0))
    self_cycle = ((frozenset({0}), 0),)
    alternatives = ((frozenset({0}), 2), (frozenset({1}), 2))
    named = (
        (frozenset(), cycle, frozenset()),
        (frozenset({0}), cycle, frozenset({0, 1})),
        (frozenset(), self_cycle, frozenset()),
        (frozenset({0, 1}), alternatives, frozenset({0, 1, 2})),
        (frozenset({1}), alternatives, frozenset({1, 2})),
    )
    for roots, rules, expected in named:
        require(close(roots, rules)[0] == expected, ("grounding case", roots, rules))

    return {
        "grounded_rule_configurations": checked,
        "single_root_removal_configurations": removals,
        "maximum_saturation_rounds_in_grid": maximum_rounds,
        "named_grounding_witnesses": len(named),
    }


def fuel_run(transition, initial_state, budget):
    state = initial_state
    for used in range(1, budget + 1):
        done, state = transition(state)
        if done:
            return "OK", used, state
    return "UNKNOWN", budget, state


def check_execution_guards():
    historical = (("c", "e0", "SUPPORTED"),)
    active = historical + (("c", "e1", "OPEN"),)
    require(active[:len(historical)] == historical and active[-1][2] == "OPEN",
            "historical record stays recoverable on reopening")

    gate_cases = ((False, 0.0, False), (False, 0.5, False), (False, 1.0, False),
                  (True, 0.0, False), (True, 0.5, True), (True, 1.0, True))
    for guard, score, expected in gate_cases:
        require((guard and score >= 0.5) == expected, ("hard gate", guard, score))

    fuel_cases = 0
    for budget in range(21):
        stationary = fuel_run(lambda state: (False, state), 0, budget)
        finishing = fuel_run(lambda state: (state == 2, state + 1), 0, budget)
        require(stationary == ("UNKNOWN", budget, 0), ("stationary machine", budget))
        expected = ("OK", 3, 3) if budget >= 3 else ("UNKNOWN", budget, budget)
        require(finishing == expected, ("finishing machine", budget))
        fuel_cases += 2

    return {"archive_reopening_witnesses": 1, "hard_gate_score_cases": len(gate_cases),
            "fuel_cases": fuel_cases}


def main():
    counts = {**check_composition(), **check_stages(), **check_grounding(), **check_execution_guards()}
    require(counts == EXPECTED, ("case counts", counts))
    result = {
        "article_id": "Y03-FORMAL-01",
        "scientific_version": "v04-r01",
        "passed": True,
        "counts": counts,
        "mismatches": 0,
        "case_space": {
            "input_values": [0, 1],
            "outcomes": ["OK(0)", "OK(1)", "FAIL", "UNKNOWN"],
            "claims": [0, 1, 2],
            "positive_rules_with_head_excluded_from_premises": 9,
            "fuel_budgets_inclusive": [0, 20],
        },
        "scope": "Finite computational checks. Results concern the stated carriers and model conditions.",
    }
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()

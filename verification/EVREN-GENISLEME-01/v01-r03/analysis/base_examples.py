"""Reproduce conditional examples in EVREN-GENISLEME-01 v01-r03.

These calculations check declared representations and synthetic examples.
They do not empirically establish the founder's ontology or certify software
elsewhere in the repositories. Only the Python standard library is required.
"""
from itertools import product
from pathlib import Path
import cmath
import json
import math


def run():
    report = {"version": "v01-r03", "date": "2026-12-13", "groups": []}

    def record(name, details):
        report["groups"].append({"name": name, "passed": True, **details})

    scopes = {n: set(range(1, n + 1)) for n in range(1, 7)}
    pairs = [(i, j) for i in scopes for j in scopes if i < j]
    assert all(scopes[i] < scopes[j] for i, j in pairs)
    assert all(len(scopes[n]) == n for n in scopes)
    record("cumulative_inclusion_representation", {
        "adjacent_inclusions": 5, "transitive_inclusions": len(pairs),
        "represented_scope_sizes": [len(scopes[n]) for n in scopes],
        "status": "CHECK_OF_STATED_FORMAL_REPRESENTATION"})

    upper_one, upper_two = {1, 2, 3, 4}, {5, 6}
    assert not upper_one & upper_two
    assert upper_one | upper_two == set(range(1, 7))
    record("upper_stage_grouping", {"first": sorted(upper_one), "second": sorted(upper_two)})

    carbon = {"retained_body_change": 15, "milk": 12, "hair": 1,
              "offspring": 2, "excreta": 30, "respiration": 40, "other": 0}
    assert sum(carbon.values()) == 100
    record("inherited_carbon_account", {"input": 100, "terms": carbon,
        "measured_bovine_proportions": False, "maintenance_counted_twice": False})

    transfers = [(20, 10), (5, 25)]
    assert all(sum(pair) == 30 for pair in transfers)
    assert [pair[0] >= 10 for pair in transfers] == [True, False]
    record("source_and_recipient", {"source_total": 30, "transfers": transfers,
        "recipient_minimum": 10, "continuation_results": [True, False]})

    families = comparisons = 0
    for total, left, right in product(range(13), range(9), range(9)):
        direct = set()
        for allocation in range(total + 1):
            actual = allocation >= left and total - allocation >= right
            interval = left <= allocation <= total - right
            assert actual == interval
            comparisons += 1
            if actual:
                direct.add(allocation)
        assert bool(direct) == (total >= left + right)
        families += 1
    witness = [x for x in range(11) if x >= 3 and 10 - x >= 4]
    assert witness == [3, 4, 5, 6]
    assert 10 - 7 < 4
    record("two_continuations", {"integer_families": families,
        "allocation_comparisons": comparisons, "Q": [0, 12], "L_R": [0, 8],
        "witness": {"Q": 10, "L": 3, "R": 4, "valid_integer_x": witness},
        "real_interval_proof": "Manuscript section 9; enumeration checks only finite integer cases."})

    def close(z, target):
        return abs(z - target) < 1e-12

    quantum_results = []
    for k in range(9):
        theta = k * math.pi / 4
        state = [1 / math.sqrt(2), 0j, 0j,
                 cmath.exp(1j * theta) / math.sqrt(2)]
        norm = sum(abs(z) ** 2 for z in state)
        reduced_a = [[sum(state[2*i+b] * state[2*j+b].conjugate()
                          for b in range(2)) for j in range(2)] for i in range(2)]
        reduced_b = [[sum(state[2*a+i] * state[2*a+j].conjugate()
                          for a in range(2)) for j in range(2)] for i in range(2)]
        xx_state = [state[3], state[2], state[1], state[0]]
        observed = sum(z.conjugate() * zz for z, zz in zip(state, xx_state))
        assert close(norm, 1)
        for reduced in (reduced_a, reduced_b):
            assert all(close(reduced[i][j], 0.5 if i == j else 0)
                       for i in range(2) for j in range(2))
        assert close(observed, math.cos(theta))
        quantum_results.append({"theta_over_pi": k/4, "xx": observed.real})
    record("joint_quantum_relation", {"preparations": 9,
        "states_normalized": True, "both_reduced_states": "I_2 / 2",
        "expectation": "cos(theta)", "results": quantum_results,
        "experimental_measurement": False})

    scale_cases = []
    for rate, elapsed in product((0.1, 0.5, 1.0), (0.25, 0.5, 1.0)):
        separation_one = 3 * math.exp(rate * 1)
        separation_two = 3 * math.exp(rate * (1 + elapsed))
        ratio = separation_two / separation_one
        assert close(ratio, math.exp(rate * elapsed))
        scale_cases.append({"H0": rate, "delta_t": elapsed, "ratio": ratio})
    record("declared_scale_factor", {"cases": scale_cases,
        "a": "exp(H0*t)", "cosmological_parameter_fit": False})
    report["group_count"] = len(report["groups"])
    report["all_passed"] = all(x["passed"] for x in report["groups"])
    report["limits"] = ["No new experiment or observational fit.",
        "No numerical result proves the six-domain ontology.",
        "No moral criterion is derived from resource conservation.",
        "No physical mechanism is inferred from the dimensional labels."]
    return report



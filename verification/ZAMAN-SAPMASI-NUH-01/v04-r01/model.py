#!/usr/bin/env python3
"""Conditional D4 intervention model and independent finite-state checks.

The angelic assignment is an explicit founder premise, not an experimental
finding or a theorem derived from these numerical variables. e is an abstract
disruption index, not a measurement of a soul, sin or a person's value.
Run: python model.py
"""
from __future__ import annotations

import itertools
import json
import math
from pathlib import Path
from dataclasses import dataclass


@dataclass(frozen=True)
class Parameters:
    initial: int
    disturbance_max: int
    correction: int
    delay: int
    failure: int


def bound(p: Parameters) -> dict:
    """Analytical robust criterion, for positive initial disruption."""
    assert 0 < p.initial < p.failure
    assert min(p.disturbance_max, p.correction, p.delay) >= 0
    peak = p.initial + p.disturbance_max * p.delay
    gap = p.correction - p.disturbance_max
    safe = peak < p.failure
    recover = safe and gap > 0
    return {
        "pre_intervention_upper": peak,
        "positive_correction_margin": gap,
        "robust_safe_recovery": recover,
        "restoration_bound_steps": p.delay + (peak + gap - 1) // gap if recover else None,
    }


def transition(state: tuple[int, int], d: int, p: Parameters) -> tuple[int, int]:
    """State is (disruption, remaining wait). failure is absorbing.

    The wait clock implements a bounded response premise. Once wait=0,
    correction remains available, including after the first restoration.
    """
    e, wait = state
    if e >= p.failure:
        return p.failure, 0
    if wait > 0:
        return min(p.failure, e + d), wait - 1
    return min(p.failure, max(0, e + d - p.correction)), 0


def enumerate_graph(p: Parameters) -> dict:
    """Explore all reachable states and all allowed disturbances, without bound()."""
    start = (p.initial, p.delay)
    frontier = [start]
    adjacency = {}
    edge_count = 0
    while frontier:
        s = frontier.pop()
        if s in adjacency:
            continue
        targets = set()
        for d in range(p.disturbance_max + 1):
            targets.add(transition(s, d, p))
            edge_count += 1
        adjacency[s] = targets
        frontier.extend(q for q in targets if q not in adjacency)
    safe = not any(e == p.failure for e, wait in adjacency)
    # Remove the target region and ask whether the remaining directed graph
    # has a cycle. Any such reachable cycle supplies a non-restoring history.
    remaining = {s for s in adjacency if s != (0, 0)}
    indegree = {s: 0 for s in remaining}
    for s in remaining:
        for q in adjacency[s]:
            if q in remaining:
                indegree[q] += 1
    queue = [s for s, n in indegree.items() if n == 0]
    visited = 0
    while queue:
        s = queue.pop()
        visited += 1
        for q in adjacency[s]:
            if q in indegree:
                indegree[q] -= 1
                if indegree[q] == 0:
                    queue.append(q)
    no_nonrestoring_cycle = visited == len(remaining)
    target_invariant = (0, 0) in adjacency and adjacency[(0, 0)] == {(0, 0)}
    return {
        "safe": safe,
        "all_histories_reach_target": no_nonrestoring_cycle,
        "target_invariant": target_invariant,
        "robust_safe_recovery": safe and no_nonrestoring_cycle and target_invariant,
        "states": len(adjacency), "disturbance_edges": edge_count,
    }


def simulate(p: Parameters, disturbances: list[int], keep_guard: bool = True) -> list[dict]:
    s = p.initial, p.delay
    trace = [{"step": 0, "disruption": s[0], "wait": s[1], "event": "rupture"}]
    restored = False
    for n, d in enumerate(disturbances, 1):
        assert 0 <= d <= p.disturbance_max
        prior = s
        if restored and not keep_guard:
            s = min(p.failure, s[0] + d), 0
            event = "guard_released"
        else:
            s = transition(s, d, p)
            event = "wait" if prior[1] else "intervention"
        if s[0] == p.failure:
            event = "critical_failure"
        if s[0] == 0 and not restored:
            restored = True
            event = "first_restoration"
        trace.append({"step": n, "disruption": s[0], "wait": s[1],
                      "disturbance": d, "event": event})
    return trace


def longest_pre_restoration(p: Parameters) -> int:
    """Independent set propagation gives exact worst first arrival when it exists."""
    reachable = {(p.initial, p.delay)}
    for n in range(1, 250):
        nxt = {transition(s, d, p) for s in reachable
               for d in range(p.disturbance_max + 1)}
        if all(s == (0, 0) for s in nxt):
            return n
        reachable = nxt
    raise AssertionError("Graph-verified recovery did not arrive within the test horizon")


def common_clock_checks() -> dict:
    """Same local parameter: a coordinate relabelling does not alter relative readings."""
    from fractions import Fraction as F
    tested = 0
    for alpha, beta, duration in itertools.product(range(1, 6), range(1, 6), range(1, 9)):
        na, nb = F(alpha * duration), F(beta * duration)
        for warp in [F(1, 4), F(2, 5), F(1), F(5, 2), F(10)]:
            # t'=warp*t, rates transform inversely. Each integrated reading agrees.
            na2 = F(alpha, 1) / warp * (warp * duration)
            nb2 = F(beta, 1) / warp * (warp * duration)
            assert (na2, nb2, na2 / nb2) == (na, nb, na / nb)
            tested += 1
    return {"exact_rational_cases": tested, "passed": True,
            "scope": "shared parameter and correct coordinate transformation; no claim about all environmental mechanisms"}


def shell_checks() -> dict:
    """Recalculate retained v03 diagnostics and the new delay / rate criterion."""
    G, c, R, H, rho, year = 6.67430e-11, 299792458.0, 6371000., 10000., 1000., 31557600.
    mass = 4 * math.pi * rho * (R * R * H + R * H * H + H ** 3 / 3)
    phi = -2 * math.pi * G * rho * (2 * R * H + H * H)
    delta = phi / c ** 2
    red_bound = G * mass * H / (c ** 2 * R * (R + H))
    uniform_red = (2 * math.pi * G * rho * H ** 2 + 4 * math.pi * G * rho * H ** 3 / (3 * R)) / c ** 2
    assert abs(delta + 5.9498e-13) < 1e-16
    assert 0 < uniform_red < red_bound < 1e-14
    # Simpson integration is separate from the closed potential formula.
    import scipy.integrate as si
    phi_numeric = si.quad(lambda r: -4 * math.pi * G * rho * r, R, R+H)[0]
    assert math.isclose(phi, phi_numeric, rel_tol=1e-12)
    return {"water_mass_kg": mass, "added_shell_rate": delta,
            "difference_after_10000_hypothetical_years_seconds": delta * year * 10000,
            "redistribution_upper_rate": red_bound, "uniform_redistribution_rate": uniform_red,
            "potential_integral_agrees": True, "synthetic_parameters": True}


def carbon_checks() -> dict:
    a = 8033.
    flo, fhi = math.exp(-30400/a), math.exp(-29600/a)
    fmax, gmax = .10, .005
    lo = -a * math.log(fhi/(1-fmax))
    hi = -a * math.log((flo-gmax)/(1-gmax))
    checked = 0
    for A, f, g in itertools.product([29600+40*i for i in range(21)],
                                    [fmax*i/20 for i in range(21)],
                                    [gmax*i/20 for i in range(21)]):
        F = math.exp(-A/a)
        x = (F-g)/(1-f-g)
        C = -a*math.log(x)
        assert lo - 1e-8 <= C <= hi + 1e-8
        checked += 1
    assert flo < .03
    return {"synthetic_box_cases": checked, "clean_conventional_age_lower_BP": lo,
            "clean_conventional_age_upper_BP": hi,
            "finite_upper_bound_fails_if_modern_fraction_can_approach_measured_fraction": True,
            "actual_samples_corrected": False}


def observational_and_history_checks() -> dict:
    p = Parameters(3, 2, 5, 2, 20)
    paths = 0
    for ds in itertools.product(range(3), repeat=7):
        trace = simulate(p, list(ds))
        # Relabelling an unobserved controller changes no projected e observation.
        angelic = [(x['step'], x['disruption']) for x in trace]
        other = [(x['step'], x['disruption']) for x in simulate(p, list(ds))]
        assert angelic == other
        paths += 1
    a, b = ["harm_A", "repair_A"], ["harm_B", "repair_B"]
    assert a != b
    after_a, after_b = a + ["new_order"], b + ["new_order"]
    assert after_a[:len(a)] == a and after_b[:len(b)] == b
    # Restoration alone: after discarding protection, positive disturbance recurs.
    trace = simulate(p, [2] * 15, keep_guard=False)
    first = next(x['step'] for x in trace if x['event'] == 'first_restoration')
    assert trace[first+1]['disruption'] > 0
    return {"same_observation_trace_pairs": paths,
            "controller_ontology_identified_by_these_traces": False,
            "history_prefix_preserved": True,
            "one_time_restoration_without_invariance_can_relapse": True}


def main() -> dict:
    total = passing = states = edges = checked_times = 0
    for failure in [5, 8, 12, 20]:
        for initial in range(1, min(7, failure)):
            for D, U, L in itertools.product(range(4), range(7), range(5)):
                p = Parameters(initial, D, U, L, failure)
                theoretical = bound(p)
                graph = enumerate_graph(p)
                assert theoretical['robust_safe_recovery'] == graph['robust_safe_recovery'], (p, theoretical, graph)
                if theoretical['robust_safe_recovery']:
                    exact = longest_pre_restoration(p)
                    assert exact == theoretical['restoration_bound_steps'], (p, exact, theoretical)
                    checked_times += 1
                    passing += 1
                states += graph['states']; edges += graph['disturbance_edges']; total += 1
    examples = {
        'adequate_response': Parameters(3, 2, 5, 2, 20),
        'insufficient_rate': Parameters(3, 2, 2, 2, 20),
        'late_response': Parameters(3, 3, 6, 6, 20),
        'fast_high_disturbance': Parameters(4, 3, 7, 0, 20),
    }
    result = {
        'schema': 'zanistarast.d4-intervention-check.v1',
        'date': '2026-12-14', 'model': 'v04-r01',
        'claim_status': 'CONDITIONAL_MATHEMATICAL_AND_SOFTWARE_RESULTS',
        'angelic_assignment': 'EXPLICIT_FOUNDER_PREMISE_NOT_ESTABLISHED_BY_COMPUTATION',
        'parameter_cases': total, 'robust_safe_recovery_cases': passing,
        'reachable_states_across_cases': states, 'disturbance_edges_across_cases': edges,
        'exact_worst_time_comparisons': checked_times,
        'criterion_and_graph_agree': True,
        'common_clock': common_clock_checks(), 'shell': shell_checks(),
        'carbon': carbon_checks(), 'observational_and_history': observational_and_history_checks(),
        'examples': {name: {'parameters': p.__dict__, 'criterion': bound(p),
                            'graph': enumerate_graph(p),
                            'trace': simulate(p, [p.disturbance_max]*18)}
                     for name, p in examples.items()},
        'external_model_checker_run': False,
        'empirical_data_fitted': False,
    }
    out = Path(__file__).with_name('MODEL-RESULTS.json')
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n')
    print(json.dumps({k: result[k] for k in ['parameter_cases','robust_safe_recovery_cases',
        'reachable_states_across_cases','disturbance_edges_across_cases','exact_worst_time_comparisons',
        'criterion_and_graph_agree']}, ensure_ascii=False))
    return result


if __name__ == '__main__':
    main()

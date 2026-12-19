#!/usr/bin/env python3
"""Compute illustrative paired-state bounds with no fitted or observed data.

Time is in days, the selected indicator is dimensionless, and a bound on
the indicator driving-rate mismatch has units per day. Python 3.10+ suffices.
Run `python relaxation_model.py > model_results.json` to reproduce the JSON.
"""

from itertools import product
import json
from math import exp, expm1, isclose, sqrt


def measured_gap_ceiling(initial_gap, elapsed, max_time_constant, error, mismatch_rate=0.0):
    """Bound a measured absolute gap given the same relaxation law for both arms.

    Assumes a common relaxation time in (0, max_time_constant], additive
    error of at most `error` in each reading, and a difference in additive
    driving rates of magnitude at most `mismatch_rate` at every instant.
    """
    decay = exp(-elapsed / max_time_constant)
    relaxation = (initial_gap + 2 * error) * decay
    mismatch = mismatch_rate * max_time_constant * -expm1(-elapsed / max_time_constant)
    return relaxation + mismatch + 2 * error


def verdict(observed_gap, ceiling, error):
    if observed_gap > ceiling:
        return "exceeds_bounded_relaxation_ceiling"
    if observed_gap <= 2 * error:
        return "positive_true_gap_unresolved_at_measurement_floor"
    return "compatible_with_bounded_relaxation"


def bistable_gap(elapsed, rate, initial_magnitude):
    """Gap between solutions of x' = rate*x*(1-x^2) starting at ±magnitude."""
    return 2 / sqrt(1 + (initial_magnitude**-2 - 1) * exp(-2 * rate * elapsed))


def numerical_checks(initial_gap, max_time_constant, error):
    """Check endpoint errors, time constants and constant driving mismatches."""
    count = 0
    error_pairs = tuple(product((-error, 0.0, error), repeat=2))
    for elapsed, time_constant, mismatch_rate, initial_errors, final_errors in product(
        (0.0, 5.0, 10.0, 20.0),
        (0.25, 1.0, max_time_constant),
        (-0.01, 0.0, 0.01),
        error_pairs,
        error_pairs,
    ):
        true_initial = initial_gap - (initial_errors[0] - initial_errors[1])
        decay = exp(-elapsed / time_constant)
        true_final = true_initial * decay + mismatch_rate * time_constant * (1 - decay)
        measured_final = abs(true_final + final_errors[0] - final_errors[1])
        ceiling = measured_gap_ceiling(initial_gap, elapsed, max_time_constant, error, abs(mismatch_rate))
        assert measured_final <= ceiling or isclose(measured_final, ceiling, abs_tol=1e-12)
        count += 1
    assert isclose(bistable_gap(0.0, 0.2, 0.2), initial_gap, abs_tol=1e-12)
    assert bistable_gap(20.0, 0.2, 0.2) > bistable_gap(10.0, 0.2, 0.2) > initial_gap
    return count


def calculate():
    initial_gap = 0.40
    error = 0.02
    max_time_constant = 5.0
    cases = [
        ("compatible", 10.0, 0.08, 0.0),
        ("conditional_rejection", 10.0, 0.16, 0.0),
        ("true_gap_unresolved", 20.0, 0.038, 0.0),
        ("optional_mismatch_sensitivity", 10.0, 0.12, 0.01),
    ]
    results = []
    for name, elapsed, observed_gap, mismatch_rate in cases:
        ceiling = measured_gap_ceiling(initial_gap, elapsed, max_time_constant, error, mismatch_rate)
        results.append({
            "scenario": name,
            "elapsed_days": elapsed,
            "illustrative_measured_gap": observed_gap,
            "max_driving_rate_mismatch_per_day": mismatch_rate,
            "measured_gap_ceiling": ceiling,
            "comparison": verdict(observed_gap, ceiling, error),
        })
    return {
        "inputs_are_illustrative": True,
        "indicator_unit": "dimensionless",
        "initial_measured_gap": initial_gap,
        "error_bound_per_reading": error,
        "max_restoration_time_constant_days": max_time_constant,
        "positive_true_gap_resolution_floor": 2 * error,
        "comparisons": results,
        "optional_mismatch_addition_at_day_10": (
            measured_gap_ceiling(initial_gap, 10.0, max_time_constant, error, 0.01)
            - measured_gap_ceiling(initial_gap, 10.0, max_time_constant, error)
        ),
        "bistable_comparison": {
            "state_domain": [-1.0, 1.0],
            "rate_per_day": 0.2,
            "initial_states": [-0.2, 0.2],
            "gaps": {str(day): bistable_gap(day, 0.2, 0.2) for day in (0, 5, 10, 20)},
        },
        "endpoint_perturbation_checks_passed": numerical_checks(initial_gap, max_time_constant, error),
    }


if __name__ == "__main__":
    print(json.dumps(calculate(), indent=2))

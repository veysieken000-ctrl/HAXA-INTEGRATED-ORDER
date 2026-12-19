#!/usr/bin/env python3
"""Reproduce the dimensionless linear-model checks in H05 §§6.3–6.4."""

import json
from fractions import Fraction as F
from itertools import product


TIMES = range(21)
COORDINATES = tuple(F(i, 2) for i in range(-2, 3))
DIAGONALS = (F(1, 2), F(3, 5), F(11, 10))
COUPLINGS = (F(0), F(1, 10), F(1, 5))
POSITIVE_MODE = (F(1), F(1))
NEGATIVE_MODE = (F(1), F(-1))
DISTINGUISHING_INPUT = (F(1), F(0))
STABLE_M = (F(1, 2), F(1, 10))
UNSTABLE_M = (F(11, 10), F(1, 10))
ARTICLE_N = (F(3, 5), F(0))


def require(condition, message):
    if not condition:
        raise ArithmeticError(message)


def step(parameters, state):
    diagonal, coupling = parameters
    p, c = state
    return diagonal * p + coupling * c, coupling * p + diagonal * c


def scale(factor, state):
    return tuple(factor * value for value in state)


def closed_state(parameters, initial, t):
    diagonal, coupling = parameters
    p, c = initial
    symmetric = (p + c) * (diagonal + coupling) ** t / 2
    antisymmetric = (p - c) * (diagonal - coupling) ** t / 2
    return symmetric + antisymmetric, symmetric - antisymmetric


def show(values):
    return [str(value) for value in values]


def eigenpairs(parameters, expected):
    diagonal, coupling = parameters
    eigenvalues = (diagonal + coupling, diagonal - coupling)
    require(eigenvalues == expected, "Unexpected manuscript eigenvalue")
    pairs = zip((POSITIVE_MODE, NEGATIVE_MODE), eigenvalues)
    result = []
    for vector, value in pairs:
        require(step(parameters, vector) == scale(value, vector), "Eigenvector mismatch")
        result.append({"vector": show(vector), "eigenvalue": str(value)})
    return result


def grid_checks(matrices):
    inputs = tuple(product(COORDINATES, repeat=2))
    same_full_state = 0
    distinct_full_state = 0
    for matrix in matrices:
        diagonal, coupling = matrix
        common_eigenvalue = diagonal + coupling
        uncoupled = (common_eigenvalue, F(0))
        for initial in inputs:
            m_state = n_state = initial
            for t in TIMES:
                expected_sum = common_eigenvalue ** t * sum(initial)
                require(m_state == closed_state(matrix, initial, t), "Modal form mismatch")
                require(sum(m_state) == expected_sum == sum(n_state), "Aggregate mismatch")
                equal_expected = t == 0 or initial[0] == initial[1] or coupling == 0
                require((m_state == n_state) == equal_expected, "Full-state comparison mismatch")
                same_full_state += equal_expected
                distinct_full_state += not equal_expected
                m_state = step(matrix, m_state)
                n_state = step(uncoupled, n_state)
    return {
        "coefficient_pairs": len(matrices),
        "initial_states_per_pair": len(inputs),
        "time_samples_per_state": len(TIMES),
        "tuples_checked": len(matrices) * len(inputs) * len(TIMES),
        "full_states_equal": same_full_state,
        "full_states_distinct": distinct_full_state,
        "exact_aggregate_equality_for_all_tuples": True,
        "exact_modal_equality_for_all_tuples": True,
    }


def results():
    stable_pairs = eigenpairs(STABLE_M, (F(3, 5), F(2, 5)))
    unstable_pairs = eigenpairs(UNSTABLE_M, (F(6, 5), F(1)))
    state = DISTINGUISHING_INPUT
    for t in TIMES:
        positive, negative = F(3, 5) ** t, F(2, 5) ** t
        formula = ((positive + negative) / 2, (positive - negative) / 2)
        require(state == formula, "Manuscript formula (2) mismatch")
        state = step(STABLE_M, state)
    first_m = step(STABLE_M, DISTINGUISHING_INPUT)
    second_m = step(STABLE_M, first_m)
    first_n = step(ARTICLE_N, DISTINGUISHING_INPUT)
    require(first_m == (F(1, 2), F(1, 10)), "Unexpected stable first step")
    require(second_m == (F(13, 50), F(1, 10)), "Unexpected stable second step")
    require(first_n == (F(3, 5), F(0)), "Unexpected uncoupled first step")
    require(first_m[1] != first_n[1], "Second coordinate should distinguish the two predictions")
    return {
        "article_id": "H05",
        "scientific_version": "v09-r01",
        "manuscript_sections": ["6.3", "6.4"],
        "scope": "Exact checks of a dimensionless, symmetric discrete linear model with synthetic rational inputs.",
        "arithmetic": "fractions.Fraction",
        "computed_without_external_inputs": True,
        "empirical_validation": False,
        "proof_basis": "Use the two modal eigenvectors for full-state evolution and the common left eigenvector (1,1) for aggregate evolution. The finite grid checks the implementation.",
        "time_step_range_inclusive": [TIMES.start, TIMES.stop - 1],
        "initial_coordinate_grid": show(COORDINATES),
        "article_matrices": {
            "M": [show(STABLE_M), show(reversed(STABLE_M))],
            "N": [show(ARTICLE_N), show(reversed(ARTICLE_N))],
            "unstable_example": [show(UNSTABLE_M), show(reversed(UNSTABLE_M))],
        },
        "stable_M_eigenpairs": stable_pairs,
        "unstable_example_eigenpairs": unstable_pairs,
        "formula_2_exact_time_samples": len(TIMES),
        "M_and_N_article_grid": grid_checks((STABLE_M,)),
        "symmetric_matrix_grid": {
            "diagonal_grid": show(DIAGONALS),
            "cross_coefficient_grid": show(COUPLINGS),
            "M_form": "[[a,b],[b,a]]",
            "N_form": "(a+b) I_2",
            **grid_checks(tuple(product(DIAGONALS, COUPLINGS))),
        },
        "distinguishing_prediction_example": {
            "initial_state": show(DISTINGUISHING_INPUT),
            "M_first_state": show(first_m),
            "M_second_state": show(second_m),
            "N_first_state": show(first_n),
            "first_aggregate_under_both": str(sum(first_m)),
            "second_coordinate_distinguishes_at_first_step": True,
        },
    }


if __name__ == "__main__":
    print(json.dumps(results(), ensure_ascii=False, indent=2))

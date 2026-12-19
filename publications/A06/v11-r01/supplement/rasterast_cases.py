#!/usr/bin/env python3
"""Verify A06's constructed arithmetic cases with exact fractions."""
from fractions import Fraction as Q
from itertools import product
import json


def posterior(prior, likelihood_error, likelihood_no_error):
    probability = prior * likelihood_error + (1 - prior) * likelihood_no_error
    if probability == 0:
        return None
    return prior * likelihood_error / probability


def check_binary_outcomes():
    prior = Q(1, 5)
    clear = [
        posterior(prior, 1 - detection, 1 - false_alarm)
        for detection, false_alarm in (
            (Q(4, 5), Q(1, 10)), (Q(1, 10), Q(1, 10)), (Q(0), Q(1, 10))
        )
    ]
    flagged = posterior(prior, Q(4, 5), Q(1, 10))
    assert clear == [Q(1, 19), Q(1, 5), Q(5, 23)]
    assert flagged == Q(2, 3)

    priors = [Q(i, 10) for i in range(1, 10)]
    rates = [Q(i, 10) for i in range(11)]
    defined = impossible = 0
    for prior, detection, false_alarm in product(priors, rates, rates):
        actual = posterior(prior, 1 - detection, 1 - false_alarm)
        if actual is None:
            assert detection == false_alarm == 1
            impossible += 1
            continue
        probability = prior * (1 - detection) + (1 - prior) * (1 - false_alarm)
        assert actual - prior == prior * (1 - prior) * (false_alarm - detection) / probability
        assert (actual < prior) == (detection > false_alarm)
        assert (actual == prior) == (detection == false_alarm)
        assert (actual > prior) == (detection < false_alarm)
        defined += 1
    assert (defined, impossible) == (1080, 9)
    return {
        "no_flag_fixtures": [str(value) for value in clear],
        "flagged_fixture": str(flagged),
        "defined_prior_rate_combinations": defined,
        "impossible_no_flag_combinations": impossible,
    }


def outcome_likelihoods(completion, flag_given_completion):
    if completion == 0:
        return {"flag": Q(0), "completed_clear": Q(0), "unexamined": Q(1)}
    return {
        "flag": completion * flag_given_completion,
        "completed_clear": completion * (1 - flag_given_completion),
        "unexamined": 1 - completion,
    }


def check_completion_outcomes():
    prior = Q(1, 5)
    fixtures = {}
    cases = (
        ("section_3_4", Q(1, 4), Q(1), Q(4, 5), Q(2, 5), (Q(1, 17), Q(1, 49), Q(1, 4))),
        ("section_3_5", Q(1), Q(1, 10), Q(4, 5), Q(1, 10), (Q(5, 7), Q(5, 14), Q(5, 104))),
    )
    for name, r1, r0, d, f, expected in cases:
        error = outcome_likelihoods(r1, d)
        no_error = outcome_likelihoods(r0, f)
        completed = posterior(prior, r1, r0)
        clear = posterior(prior, error["completed_clear"], no_error["completed_clear"])
        merged = posterior(prior, 1 - error["flag"], 1 - no_error["flag"])
        assert (completed, clear, merged) == expected
        fixtures[name] = {
            "posterior_completed": str(completed),
            "posterior_completed_clear": str(clear),
            "posterior_merged_no_flag": str(merged),
        }

    assert outcome_likelihoods(Q(0), None) == {
        "flag": Q(0), "completed_clear": Q(0), "unexamined": Q(1)
    }
    rates = [Q(i, 4) for i in range(5)]
    groups = list(product(rates[1:], rates))
    groups.append((Q(0), None))
    defined = impossible = normalized = 0
    for (r1, d), (r0, f) in product(groups, repeat=2):
        error = outcome_likelihoods(r1, d)
        no_error = outcome_likelihoods(r0, f)
        for likelihoods in (error, no_error):
            assert all(value >= 0 for value in likelihoods.values())
            assert sum(likelihoods.values()) == 1
        normalized += 1
        for i in range(1, 10):
            prior = Q(i, 10)
            outcome_total = 0
            weighted_posterior = 0
            for outcome in error:
                l1, l0 = error[outcome], no_error[outcome]
                probability = prior * l1 + (1 - prior) * l0
                actual = posterior(prior, l1, l0)
                if actual is None:
                    assert probability == l1 == l0 == 0
                    impossible += 1
                    continue
                assert actual - prior == prior * (1 - prior) * (l1 - l0) / probability
                assert (actual > prior) == (l1 > l0)
                assert (actual == prior) == (l1 == l0)
                assert (actual < prior) == (l1 < l0)
                if outcome == "unexamined":
                    assert (actual > prior) == (r1 < r0)
                    assert (actual == prior) == (r1 == r0)
                    assert (actual < prior) == (r1 > r0)
                outcome_total += probability
                weighted_posterior += probability * actual
                defined += 1
            assert outcome_total == 1
            assert weighted_posterior == prior
    assert (normalized, defined, impossible) == (441, 11232, 675)
    return {
        "normalized_likelihood_pairs": normalized,
        "defined_outcome_updates": defined,
        "impossible_outcomes": impossible,
        "zero_completion_boundary_checked": True,
        "fixtures": fixtures,
    }


def check_dependent_outcomes():
    # Both clear, first only, second only, neither.
    error = (Q(1, 3), Q(1, 6), Q(1, 6), Q(1, 3))
    no_error = (Q(1, 2), Q(1, 4), Q(1, 4), Q(0))
    for likelihoods in (error, no_error):
        assert sum(likelihoods) == 1 and all(value >= 0 for value in likelihoods)
        assert likelihoods[1] > 0 and likelihoods[2] > 0
    prior = Q(1, 5)
    marginals = [(error[0] + error[i], no_error[0] + no_error[i]) for i in (1, 2)]
    assert marginals == [(Q(1, 2), Q(3, 4))] * 2
    e1, n1 = marginals[0]
    e2, n2 = marginals[1]
    conditional = (error[0] / e1, no_error[0] / n1)
    assert conditional == (Q(2, 3), Q(2, 3))
    marginal_posteriors = [posterior(prior, *likelihoods) for likelihoods in marginals]
    joint = posterior(prior, error[0], no_error[0])
    independence = posterior(prior, e1 * e2, n1 * n2)
    assert marginal_posteriors == [Q(1, 7)] * 2
    assert joint == Q(1, 7)
    assert independence == Q(1, 10)
    return {
        "joint_likelihoods_error": [str(value) for value in error],
        "joint_likelihoods_no_error": [str(value) for value in no_error],
        "second_clear_after_first_likelihoods": [str(value) for value in conditional],
        "posterior_either_clear": str(marginal_posteriors[0]),
        "posterior_both_clear": str(joint),
        "spurious_independence_posterior": str(independence),
    }


def main():
    if not __debug__:
        raise SystemExit("Run without Python optimization so assertions are evaluated.")
    assert 12 * 10 == 120 and 1200 == 10 * 120
    model_values = {str(x): {"q": 2 * x, "r": x * x} for x in (2, 3)}
    assert model_values == {"2": {"q": 4, "r": 4}, "3": {"q": 6, "r": 9}}
    assert all(value >= 5 for value in model_values["3"].values())
    result = {
        "article_id": "A06",
        "status": "PASS",
        "data_kind": "CONSTRUCTED_EXACT_ARITHMETIC_CASES",
        "empirical_studies": 0,
        "measured_completion_or_detection_rates": False,
        "conversion_mm": 120,
        "constructed_model_outputs": model_values,
        "binary_outcomes": check_binary_outcomes(),
        "completion_outcomes": check_completion_outcomes(),
        "dependent_outcomes": check_dependent_outcomes(),
    }
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()

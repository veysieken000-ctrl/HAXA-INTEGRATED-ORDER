"""Exact, finite witnesses for the responsible-assent model. No human data."""

from fractions import Fraction
from itertools import product
import json


F = Fraction
PRIORS = (F(1, 10), F(1, 4), F(1, 2), F(3, 4), F(9, 10))
EARLIER_THRESHOLDS = (F(1, 2), F(3, 4), F(4, 5), F(9, 10), F(19, 20))
LOWER_THRESHOLDS = (F(1, 10), F(1, 4), F(2, 5))
UPPER_THRESHOLDS = (F(3, 5), F(3, 4), F(9, 10))
POSITIVE_WEIGHTS = (1, 2, 3)
BAYES_FACTORS = (F(1, 64), F(1, 16), F(1, 4), F(1, 2), F(1), F(2), F(4), F(16), F(64))
TIMES = range(13)


def require(condition, description):
    if not condition:
        raise AssertionError(description)


def update(probability, factor):
    weighted_support = probability * factor
    return weighted_support / (1 - probability + weighted_support)


def odds(probability):
    return probability / (1 - probability)


def classify(probability, lower, upper):
    if probability >= upper:
        return "accept"
    if probability <= lower:
        return "reject"
    return "open"


def earlier_acceptance_grid():
    individual_count = 0
    for prior, threshold, rate in product(
        (F(n, 10) for n in range(1, 10)), EARLIER_THRESHOLDS, range(4)
    ):
        current = prior
        for time in TIMES:
            total_factor = F(2) ** (rate * time)
            expected = odds(prior) * total_factor >= odds(threshold)
            require((current >= threshold) == expected, "Earlier individual threshold")
            require(current == update(prior, total_factor), "Repeated update and closed odds")
            current = update(current, F(2) ** rate)
            individual_count += 1

    # Each threshold has two independently obtained evaluations: recursive
    # posterior classification and the closed odds test on the same horizon.
    agents = tuple(product(PRIORS, EARLIER_THRESHOLDS, POSITIVE_WEIGHTS))
    trajectories = []
    first_crossings = []
    for prior, threshold, rate in agents:
        current = prior
        accepted = []
        for time in TIMES:
            accepted.append(current >= threshold)
            current = update(current, F(2) ** rate)
        trajectories.append(accepted)
        first_crossings.append(next(
            time for time in TIMES
            if odds(prior) * F(2) ** (rate * time) >= odds(threshold)
        ))

    pair_count = 0
    for left, right in product(range(len(agents)), repeat=2):
        joint_crossing = max(first_crossings[left], first_crossings[right])
        for time in TIMES:
            posterior_accept = trajectories[left][time] and trajectories[right][time]
            boundary_accept = time >= joint_crossing
            require(posterior_accept == boundary_accept, "Earlier joint threshold")
            pair_count += 1

    require((individual_count, pair_count) == (2340, 73125), "Earlier grid sizes")
    return {
        "single_state_comparisons": individual_count,
        "ordered_two_person_comparisons": pair_count,
        "times_inclusive": [0, 12],
        "mismatches": 0,
    }


def signed_evidence_grid():
    agents = tuple(product(PRIORS, LOWER_THRESHOLDS, UPPER_THRESHOLDS, POSITIVE_WEIGHTS))
    # The common factor is positive. Its sixth power preserves order and
    # removes the fractional powers introduced by weights 1, 2 and 3.
    bounds = [
        ((odds(lower) / odds(prior)) ** (6 // weight),
         (odds(upper) / odds(prior)) ** (6 // weight))
        for prior, lower, upper, weight in agents
    ]
    individual_count = 0
    pair_count = 0
    equality_counts = {"individual_upper": 0, "individual_lower": 0,
                       "group_upper": 0, "group_lower": 0}
    for factor in BAYES_FACTORS:
        lifted = factor ** 6
        states = []
        for (prior, lower, upper, weight), (low_bound, high_bound) in zip(agents, bounds):
            decision = classify(update(prior, factor ** weight), lower, upper)
            require((decision == "accept") == (lifted >= high_bound), "Individual upper boundary")
            require((decision == "reject") == (lifted <= low_bound), "Individual lower boundary")
            require((decision == "open") == (low_bound < lifted < high_bound), "Individual interior")
            equality_counts["individual_upper"] += lifted == high_bound
            equality_counts["individual_lower"] += lifted == low_bound
            states.append(decision)
            individual_count += 1

        for left, right in product(range(len(agents)), repeat=2):
            low_bound = min(bounds[left][0], bounds[right][0])
            high_bound = max(bounds[left][1], bounds[right][1])
            require(low_bound < high_bound, "Ordered group boundaries")
            both_accept = states[left] == states[right] == "accept"
            both_reject = states[left] == states[right] == "reject"
            require(both_accept == (lifted >= high_bound), "Group upper boundary")
            require(both_reject == (lifted <= low_bound), "Group lower boundary")
            require((not (both_accept or both_reject)) == (low_bound < lifted < high_bound),
                    "Group without either unanimous verdict")
            equality_counts["group_upper"] += lifted == high_bound
            equality_counts["group_lower"] += lifted == low_bound
            pair_count += 1

    require(len(agents) == 135 and len(BAYES_FACTORS) == 9, "Declared parameter grid")
    require((individual_count, pair_count) == (1215, 164025), "Declared coverage counts")
    require(all(equality_counts.values()), "Both boundaries exercised at equality")
    return {
        "agent_parameter_settings": len(agents),
        "bayes_factors": list(map(str, BAYES_FACTORS)),
        "single_state_comparisons": individual_count,
        "ordered_two_person_comparisons": pair_count,
        "ordered_pairs_include_equal_settings": True,
        "equality_cases": equality_counts,
        "mismatches": 0,
    }


def explicit_witnesses():
    current = F(1, 2)
    signed_path = []
    signed_stances = []
    for factor in (F(4), F(4), F(1, 16), F(1, 16)):
        current = update(current, factor)
        signed_path.append(str(current))
        signed_stances.append(classify(current, F(1, 10), F(9, 10)))
    require(signed_path == ["4/5", "16/17", "1/2", "1/17"], "Signed path fractions")
    require(signed_stances == ["open", "accept", "open", "reject"], "Signed path stances")

    one_report = update(F(1, 2), F(4))
    duplicate = update(one_report, F(1))
    naive = update(one_report, F(4))
    require((one_report, duplicate, naive) == (F(4, 5), F(4, 5), F(16, 17)),
            "Deterministic-copy dependence")

    # Two equally weighted agents with different priors. The middle range
    # rules out unanimity even when neither individual is undecided.
    group = (F(1, 4), F(3, 4))
    group_lower = F(1, 6)
    group_upper = F(6)
    decisions = []
    for factor, expected in (
        (group_lower, ["reject", "reject"]),
        (F(1), ["reject", "accept"]),
        (group_upper, ["accept", "accept"]),
    ):
        actual = [classify(update(prior, factor), F(1, 3), F(2, 3)) for prior in group]
        require(actual == expected, "Equality or mixed interior witness")
        decisions.append({"common_factor": str(factor), "stances": actual})

    first_joint_step = next(
        time for time in TIMES
        if all(update(prior, factor ** time) >= F(9, 10)
               for prior, factor in zip((F(1, 5), F(1, 2), F(4, 5)), (F(4), F(2), F(4))))
    )
    require(first_joint_step == 4, "First simultaneous acceptance in the three-person example")
    same_evidence = [update(prior, F(9)) for prior in (F(1, 10), F(9, 10))]
    contrary_interpretation = [update(F(1, 2), factor) for factor in (F(4), F(1, 4))]
    require(same_evidence == [F(1, 2), F(81, 82)], "Same evidence, different priors")
    require(contrary_interpretation == [F(4, 5), F(1, 5)], "Different evidence interpretations")
    require(update(F(0), F(4) ** 12) == 0 and update(F(1, 5), F(1)) == F(1, 5),
            "Boundary-prior and zero-weight illustrations")
    for time in TIMES:
        person = time + 1
        require(update(F(1, 1 + 2 ** person), F(2) ** time) == F(1, 3),
                "Finite evaluation of the no-uniform-time family")

    with_common_credence = [F(19, 20) * 10 - cost for cost in (6, 12)]
    with_same_observed_action = [F(4, 5) * 10 - 3, F(1, 5) * 10 - 3 + 2]
    require(with_common_credence == [F(7, 2), F(-5, 2)], "Common credence, distinct choices")
    require(with_same_observed_action == [5, 1], "Same action across the assent threshold")

    paths = {
        "claim_h": (("source_a",),),
        "claim_k": (("source_b",),),
        "decision_d": (("claim_h", "norm_n", "mandate_m"),),
    }
    candidates = {"source_a"}
    while True:
        reachable = candidates | {
            target for target, routes in paths.items()
            if any(candidates.intersection(route) for route in routes)
        }
        if reachable == candidates:
            break
        candidates = reachable
    require(candidates == {"source_a", "claim_h", "decision_d"}, "Dependent review candidates")
    return {
        "signed_path": signed_path,
        "signed_stances": signed_stances,
        "deterministic_copy": {"one_report": str(one_report), "conditional_copy": str(duplicate),
                               "incorrect_independence": str(naive)},
        "boundary_and_mixed_group": decisions,
        "first_joint_acceptance_step": first_joint_step,
        "same_evidence_distinct_priors": list(map(str, same_evidence)),
        "contrary_interpretations": list(map(str, contrary_interpretation)),
        "same_credence_choice_differences": list(map(str, with_common_credence)),
        "same_action_choice_differences": list(map(str, with_same_observed_action)),
        "uniform_time_counterexample_probes": len(TIMES),
        "dependency_review_candidates": sorted(candidates),
    }


def main():
    result = {
        "schema": "zanistarast.kanit-kabul.exact-witnesses.v2",
        "article_id": "Y03-KANIT-KABUL-01",
        "scientific_version": "v04-r01",
        "all_checks_passed": True,
        "human_data": False,
        "independent_review": False,
        "earlier_acceptance_grid": earlier_acceptance_grid(),
        "signed_evidence_grid": signed_evidence_grid(),
        "witnesses": explicit_witnesses(),
        "scope": "Declared finite parameter grids and explicit witnesses only. No empirical convergence claim.",
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

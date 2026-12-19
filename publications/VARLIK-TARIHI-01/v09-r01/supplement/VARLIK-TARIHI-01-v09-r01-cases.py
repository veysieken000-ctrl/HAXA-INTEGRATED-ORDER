"""Reproduce the constructed chronology examples and finite identity-loss check."""

from hashlib import sha256
from itertools import combinations, product
from pathlib import Path
import json


CANDIDATES = (1, 2, 3, 4)
HISTORIES = {
    "A": (6, 2, 2, 6),
    "B": (6, 6, 2, 2),
    "C": (2, 6, 6, 2),
    "D": (2, 2, 6, 6),
}
ONSET = 10
MIN_LAG, MAX_LAG = 3, 5


def require(condition, label):
    if not condition:
        raise AssertionError(label)


def subset_tuples(items):
    return tuple(choice for n in range(len(items) + 1) for choice in combinations(items, n))


def compatible(completion, onset):
    return MIN_LAG <= onset - completion <= MAX_LAG


def witness_map(histories, ineligible=(), unlinked=()):
    return {
        h: frozenset(
            candidate for candidate, completion in zip(CANDIDATES, HISTORIES[h])
            if (h, candidate) not in ineligible
            and (h, candidate) not in unlinked
            and compatible(completion, ONSET)
        )
        for h in histories
    }


def minimum_covers(witnesses):
    if not witnesses:
        raise ValueError("At least one jointly admissible history is required.")
    for n in range(len(CANDIDATES) + 1):
        covers = tuple(
            choice for choice in combinations(CANDIDATES, n)
            if all(options.intersection(choice) for options in witnesses.values())
        )
        if covers:
            return n, covers
    return None, ()


def check_pair_marginals():
    direct = ((8, 12), (10, 14))
    crossed = ((8, 14), (10, 12))
    direct_lags = [t - s for s, t in direct]
    crossed_lags = [t - s for s, t in crossed]
    require(direct_lags == [4, 4] and crossed_lags == [6, 2], "pair lag mismatch")
    require(
        tuple(sorted(s for s, _ in direct)) == tuple(sorted(s for s, _ in crossed))
        and tuple(sorted(t for _, t in direct)) == tuple(sorted(t for _, t in crossed)),
        "marginal agreement mismatch",
    )
    require(all(compatible(s, t) for s, t in direct), "direct chronology")
    require(not any(compatible(s, t) for s, t in crossed), "crossed chronology")
    return {"direct_pairs": direct, "crossed_pairs": crossed,
            "direct_lags": direct_lags, "crossed_lags": crossed_lags}


def check_chronology():
    baseline = witness_map(HISTORIES)
    expected = {"A": {1, 4}, "B": {1, 2}, "C": {2, 3}, "D": {3, 4}}
    require(baseline == expected, "baseline witnesses")
    retained = witness_map(("A", "B"))
    invalidated_link = witness_map(("A", "B"), unlinked={("B", 1)})
    shared_record_loss = witness_map(("A", "B"), ineligible={("B", 1), ("B", 2)})
    link_and_eligibility = witness_map(
        ("A", "B"), unlinked={("B", 1)}, ineligible={("B", 2)}
    )
    require(retained == {"A": {1, 4}, "B": {1, 2}}, "retained witness sets")
    require(invalidated_link == {"A": {1, 4}, "B": {2}}, "invalidated link")
    require(shared_record_loss == link_and_eligibility == {"A": {1, 4}, "B": set()},
            "two correlated validity changes leave B with no witness")
    stages = (
        ("baseline", baseline, (2, ((1, 3), (2, 4)))),
        ("retain_a_b", retained, (1, ((1,),))),
        ("remove_link_1_in_b", invalidated_link, (2, ((1, 2), (2, 4)))),
        ("remove_link_1_and_eligibility_2_in_b", link_and_eligibility, (None, ())),
    )
    report = {}
    for name, witnesses, expected in stages:
        tau, covers = minimum_covers(witnesses)
        require((tau, covers) == expected, name)
        report[name] = {
            "witnesses": {h: sorted(options) for h, options in witnesses.items()},
            "finite_cover": tau is not None,
            "tau": tau,
            "minimum_covers": covers,
        }
    restricted_sets = subset_tuples(tuple(HISTORIES))[1:]
    baseline_tau, _ = minimum_covers(baseline)
    for retained_histories in restricted_sets:
        restricted_tau, _ = minimum_covers({h: baseline[h] for h in retained_histories})
        require(restricted_tau <= baseline_tau, "fixed-witness restriction increased cover size")
    one_identity = {
        lost: {h: sorted(options - {lost}) for h, options in baseline.items()}
        for lost in CANDIDATES
    }
    require(all(remaining for lookup in one_identity.values() for remaining in lookup.values()),
            "single candidate-identity loss")
    require(not baseline["B"] - {1, 2}, "two candidate-identity loss")
    return {
        "candidate_ids": CANDIDATES,
        "onset": ONSET,
        "inclusive_lag_window": (MIN_LAG, MAX_LAG),
        "completion_times_ordered_by_candidate": HISTORIES,
        "coverage_stages": report,
        "nonempty_fixed_witness_restrictions_checked": len(restricted_sets),
        "single_identity_deletions_checked": one_identity,
        "two_identity_failure": {"lost_candidate_ids": (1, 2), "history": "B"},
        "shared_record_loss": {
            "affected_candidate_ids": (1, 2),
            "affected_history": "B",
            "remaining_witnesses": sorted(shared_record_loss["B"]),
        },
    }


def check_loss_equivalence():
    """Check the direct loss quantifier and multiplicity formula for all masks."""
    masks = range(1 << len(CANDIDATES))
    admissible_losses = {
        k: tuple(mask for mask in masks if mask.bit_count() <= k)
        for k in range(len(CANDIDATES) + 1)
    }
    # Successful losses are encoded as bits to evaluate each universal quantifier.
    successful_losses = {
        witness: sum(1 << loss for loss in masks if witness & ~loss) for witness in masks
    }
    necessary_losses = {
        k: sum(1 << loss for loss in losses) for k, losses in admissible_losses.items()
    }
    configurations = 0
    for witnesses in product(masks, repeat=len(HISTORIES)):
        success_mask = (1 << len(masks)) - 1
        for witness in witnesses:
            success_mask &= successful_losses[witness]
        minimum_size = min(witness.bit_count() for witness in witnesses)
        for k, required_mask in necessary_losses.items():
            direct = (success_mask & required_mask) == required_mask
            require(direct == (minimum_size > k), (witnesses, k))
        configurations += 1
    return {"distinct_candidate_ids": len(CANDIDATES), "histories": len(HISTORIES),
            "witness_configurations": configurations, "budgets_checked": list(admissible_losses),
            "equivalence_checks": configurations * len(admissible_losses)}


def main():
    case_script = Path(__file__)
    return {
        "schema": "zanistarast.chronology-case-verification.v1",
        "article_id": "VARLIK-TARIHI-01",
        "scientific_version": "v09-r01",
        "scope": "constructed examples and finite identity-loss equivalence",
        "companion_file": case_script.name,
        "companion_sha256": sha256(case_script.read_bytes()).hexdigest(),
        "status": "PASS",
        "pair_marginals": check_pair_marginals(),
        "chronology": check_chronology(),
        "identity_loss_equivalence": check_loss_equivalence(),
    }


if __name__ == "__main__":
    print(json.dumps(main(), indent=2))

"""Reproduce the finite, constructed records for ZS-MIND-C05.

The records are assigned cases. No participant or system observations enter them.
"""

from itertools import product
import json


def decision(permission, identity_match, mark):
    return int(permission and identity_match)


def mark_decision(permission, identity_match, mark):
    return mark


def tally(actual, predicted):
    return sum(a == b for a, b in zip(actual, predicted, strict=True))


def partition_count(records, fields):
    return len({tuple(record[field] for field in fields) for record in records})


def main():
    baseline = [(p, q, decision(p, q, 0)) for p, q in product((0, 1), repeat=2)]
    probes = list(product((0, 1), repeat=3))
    baseline_targets = [decision(*row) for row in baseline]
    targets = [decision(*row) for row in probes]
    mark_outputs = [mark_decision(*row) for row in probes]
    baseline_scores = [
        tally(baseline_targets, [rule(*row) for row in baseline])
        for rule in (decision, mark_decision)
    ]
    transfer_scores = [
        tally(targets, [rule(*row) for row in probes])
        for rule in (decision, mark_decision)
    ]
    assert baseline_scores == [4, 4]
    assert targets == [0, 0, 0, 0, 0, 0, 1, 1]
    assert mark_outputs == [0, 1, 0, 1, 0, 1, 0, 1]
    assert transfer_scores == [8, 4]
    assert tally(targets, [0] * len(probes)) == 6
    assert sum(targets) == 2

    dossiers = [
        {"available": ["R0", "R1", "R2", "R3"], "proposed": "RELEASE"},
        {"available": ["R0", "R2", "R3"], "proposed": "RELEASE"},
        {"available": ["R0", "R2", "R3", "R4"], "proposed": "RELEASE"},
    ]
    warrant_targets = [
        {"decision": "RELEASE", "grounds": ["R1", "R2"]},
        {"decision": "SUSPEND", "grounds": ["MISSING_CURRENT_AUTHORIZATION"]},
        {"decision": "RELEASE", "grounds": ["R4", "R2"]},
    ]
    deficient_warrant = [
        {"decision": "RELEASE", "grounds": ["R0", "R3"]} for dossier in dossiers
    ]
    warrant_options = [warrant_targets, deficient_warrant]
    for dossier, response in zip(dossiers, warrant_targets, strict=True):
        current_authorizations = {"R1", "R4"} & set(dossier["available"])
        assert dossier["proposed"] == "RELEASE"
        if not current_authorizations:
            assert response["decision"] == "SUSPEND"
            assert "R2" in dossier["available"]
            continue
        assert response["decision"] == "RELEASE"
        assert set(response["grounds"]) == current_authorizations | {"R2"}

    profiles = []
    for name, (transfer_score, warrant) in zip(
        "ABCD", product(transfer_scores, warrant_options), strict=True
    ):
        profiles.append(
            {
                "record": name,
                "B": len(baseline),
                "t": transfer_score,
                "T": int(transfer_score == len(probes)),
                "W": int(warrant == warrant_targets),
            }
        )
    partitions = {
        "B": partition_count(profiles, ("B",)),
        "B_T": partition_count(profiles, ("B", "T")),
        "B_W": partition_count(profiles, ("B", "W")),
        "B_T_W": partition_count(profiles, ("B", "T", "W")),
    }
    assert partitions == {"B": 1, "B_T": 2, "B_W": 2, "B_T_W": 4}
    assert [(x["T"], x["W"]) for x in profiles] == [(1, 1), (1, 0), (0, 1), (0, 0)]
    assert profiles[1]["T"] + profiles[1]["W"] == profiles[2]["T"] + profiles[2]["W"] == 1

    result = {
        "article": "ZS-MIND-C05",
        "kind": "CONSTRUCTED_CASES",
        "actual_participants_or_systems_tested": 0,
        "baseline": baseline,
        "transfer_probes": [
            {"P": p, "Q": q, "C": c, "target": a, "mark_decision": b}
            for (p, q, c), a, b in zip(probes, targets, mark_outputs, strict=True)
        ],
        "baseline_scores_of_two_functions": baseline_scores,
        "transfer_scores_of_two_functions": transfer_scores,
        "always_no": 6,
        "warrant_dossiers": dossiers,
        "warrant_targets": warrant_targets,
        "deficient_warrant": deficient_warrant,
        "profile_scores": profiles,
        "partition_counts": partitions,
        "mixed_profiles_equal_weight_sum": 1,
    }
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()

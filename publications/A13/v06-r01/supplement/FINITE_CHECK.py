"""Reproduce the finite logical checks for A13.

Run with Python 3. The report is written to standard output.
"""

from itertools import combinations, product
import json


def assess_direct(target, compatible_indices):
    """Assess a two-valued target over nonempty, compatible situations."""
    if not compatible_indices:
        raise ValueError("empty compatibility set")
    values = {target[index] for index in compatible_indices}
    if values == {1}:
        return 1
    if values == {0}:
        return -1
    return 0


def assess_mask(target_mask, compatible_mask):
    """Evaluate the same assessment with bit-set operations."""
    if compatible_mask == 0:
        raise ValueError("empty compatibility set")
    present_positives = target_mask & compatible_mask
    if present_positives == compatible_mask:
        return 1
    if present_positives == 0:
        return -1
    return 0


def make_mask(indices):
    return sum(1 << index for index in indices)


def verify_enumeration():
    situations = range(4)
    subsets = [
        frozenset(indices)
        for size in range(1, len(situations) + 1)
        for indices in combinations(situations, size)
    ]
    targets = list(product((0, 1), repeat=len(situations)))
    subset_masks = {subset: make_mask(subset) for subset in subsets}
    inclusions = [
        (small, large) for large in subsets for small in subsets if small <= large
    ]
    oracle_comparisons = 0
    preservation_comparisons = 0
    determined_antecedents = 0
    open_transitions = set()

    for target in targets:
        target_mask = make_mask(index for index, value in enumerate(target) if value)
        for subset, compatible_mask in subset_masks.items():
            assert assess_direct(target, subset) == assess_mask(target_mask, compatible_mask)
            oracle_comparisons += 1
        for small, large in inclusions:
            before = assess_mask(target_mask, subset_masks[large])
            after = assess_mask(target_mask, subset_masks[small])
            preservation_comparisons += 1
            if before:
                assert after == before
                determined_antecedents += 1
            else:
                open_transitions.add(after)

    assert len(targets) == 16 and len(subsets) == 15 and len(inclusions) == 65
    assert oracle_comparisons == 240 and preservation_comparisons == 1040
    assert determined_antecedents == 350 and open_transitions == {-1, 0, 1}
    return {
        "situation_count": len(situations),
        "binary_target_count": len(targets),
        "nonempty_compatibility_set_count": len(subsets),
        "assessment_comparisons": oracle_comparisons,
        "ordered_nonempty_inclusion_pairs_including_equality": len(inclusions),
        "preservation_comparisons": preservation_comparisons,
        "determinate_larger_set_antecedents": determined_antecedents,
        "possible_open_assessments_after_restriction": sorted(open_transitions),
    }


def verify_example():
    premise_labels = ("k", "c", "i", "n")
    situations = [
        (1, 1, 1, 1),
        (0, 1, 0, 1),
        (1, 0, 0, 1),
        (1, 1, 1, 0),
    ]
    target = [int(all(situation)) for situation in situations]
    assert target == [1, 0, 0, 0]

    def assess_evidence(evidence):
        compatible = [
            index for index, situation in enumerate(situations)
            if all(situation[premise_labels.index(label)] == value
                   for label, value in evidence.items())
        ]
        return {
            "evidence": evidence,
            "compatible_situations": [f"w{index + 1}" for index in compatible],
            "assessment": assess_direct(target, compatible),
        }

    trace = {
        "visible_only": assess_evidence({}),
        "knowledge_established": assess_evidence({"k": 1}),
        "all_four_premises": assess_evidence({"k": 1, "c": 1, "i": 1, "n": 1}),
        "warning_control_disproved": assess_evidence({"c": 0}),
        "control_evidence_retracted_intention_retained": assess_evidence({
            "k": 1, "i": 1, "n": 1
        }),
        "control_and_intention_evidence_retracted": assess_evidence({"k": 1, "n": 1}),
    }
    assert [step["assessment"] for step in trace.values()] == [0, 0, 1, -1, 1, 0]
    assert trace["control_evidence_retracted_intention_retained"]["compatible_situations"] == [
        "w1"
    ]
    assert trace["control_and_intention_evidence_retracted"]["compatible_situations"] == [
        "w1", "w3"
    ]

    empty_checks = [
        (assess_direct, (target, [])),
        (assess_mask, (1, 0)),
        (assess_evidence, ({"c": 0, "i": 1},)),
    ]
    for assessment, arguments in empty_checks:
        try:
            assessment(*arguments)
        except ValueError as error:
            assert str(error) == "empty compatibility set"
        else:
            raise AssertionError("An empty compatibility set must not produce an assessment.")

    return {
        "premise_order": list(premise_labels),
        "worlds_k_c_i_n": situations,
        "q": target,
        "trace": trace,
        "empty_compatibility_set": "ValueError; no assessment",
        "empty_set_paths_checked": len(empty_checks),
    }


def verify_countermodels():
    cases = [
        ("I and E do not entail T", ("I", "E"), "T",
         {"I": 1, "E": 1, "T": 0, "P": 0}),
        ("I and T do not entail E", ("I", "T"), "E",
         {"I": 1, "E": 0, "T": 1, "P": 0}),
        ("I, E and T do not entail P", ("I", "E", "T"), "P",
         {"I": 1, "E": 1, "T": 1, "P": 0}),
    ]
    witnesses = []
    for proposition, premises, conclusion, assignment in cases:
        assert all(assignment[premise] == 1 for premise in premises)
        assert assignment[conclusion] == 0
        witnesses.append({"nonentailment": proposition, "assignment": assignment})
    return witnesses


def main():
    report = {
        "article_id": "A13",
        "version": "v06-r01",
        "kind": "finite logical implementation check",
        **verify_enumeration(),
        **verify_example(),
        "countermodels": verify_countermodels(),
        "empirical_validation": False,
        "independent_peer_review": False,
        "result": "PASS",
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

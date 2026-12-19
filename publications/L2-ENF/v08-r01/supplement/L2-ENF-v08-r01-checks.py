"""Reproduce the synthetic finite model and write the results as JSON to stdout."""

from collections import defaultdict
from fractions import Fraction
from itertools import combinations, product
import json


BITS = (0, 1)


def require(condition, witness):
    if not condition:
        raise AssertionError(witness)


def grouped(rows, fields):
    groups = defaultdict(list)
    for row in rows:
        groups[tuple(row[field] for field in fields)].append(row)
    return groups


def histories():
    rows = []
    for x, source_error, channel_error, decoding_error in product(BITS, repeat=4):
        sent = x ^ source_error
        received = sent ^ channel_error
        asserted = received ^ decoding_error
        row = dict(
            X=x, s=source_error, c=channel_error, d=decoding_error,
            R=sent, Y=received, P=asserted, M=sent ^ received,
        )
        require(sent == (x + source_error) % 2, row)
        require(received == (x + source_error + channel_error) % 2, row)
        require(asserted == (x + source_error + channel_error + decoding_error) % 2, row)
        require((asserted == x) == ((source_error + channel_error + decoding_error) % 2 == 0), row)
        require((sent ^ x, sent ^ received, received ^ asserted) ==
                (source_error, channel_error, decoding_error), row)
        rows.append(row)
    return rows


def check_partial_paths(rows):
    specifications = (
        (("X", "P"), 4, None),
        (("X", "P", "R"), 2, None),
        (("X", "P", "Y"), 2, None),
        (("X", "P", "R", "Y"), 1, "M"),
        (("X", "P", "M"), 2, "M"),
    )
    result = []
    for fields, size, comparison in specifications:
        groups = grouped(rows, fields)
        for observation, compatible in groups.items():
            require(len(compatible) == size, (fields, observation))
            possible_channels = {row["c"] for row in compatible}
            expected = {compatible[0][comparison]} if comparison else set(BITS)
            require(possible_channels == expected, (fields, observation, expected))
        result.append(dict(fields=list(fields), groups=len(groups), histories_per_group=size,
                           channel_identified=comparison is not None))
    return result


def check_attempts(rows):
    faithful = [row for row in rows if row["c"] == 0]
    require(all(row["R"] == row["Y"] for row in faithful), "faithful pairs")
    pairs = [(sent, received) for group in grouped(faithful, ("X", "P")).values()
             for sent, received in product(group, repeat=2) if sent is not received]
    require(len(pairs) == 8, "distinct faithful pairs within one endpoint fiber")
    require(all(sent["R"] != received["Y"] for sent, received in pairs),
            "spurious inversion after cross-attempt pairing")
    return dict(same_attempt_faithful_pairs=len(faithful),
                distinct_same_endpoint_faithful_pairs=len(pairs),
                cross_attempt_false_inversion_examples=len(pairs))


def check_recording(rows):
    error_pairs = tuple(product(BITS, repeat=2))
    captured = []
    for row in rows:
        for a, b in error_pairs:
            sent = row["R"] ^ a
            received = row["Y"] ^ b
            discrepancy = sent ^ received
            require(discrepancy == row["c"] ^ a ^ b == (row["c"] + a + b) % 2, (row, a, b))
            captured.append(dict(row, a=a, b=b, sent_record=sent, received_record=received,
                                 delta=discrepancy))
    profiles = [frozenset(subset) for n in range(1, 5)
                for subset in combinations(error_pairs, n)]
    tested_groups = 0
    for allowed in profiles:
        parities = {a ^ b for a, b in allowed}
        consistent = (row for row in captured if (row["a"], row["b"]) in allowed)
        groups = grouped(consistent, ("X", "P", "sent_record", "received_record"))
        for observation, compatible in groups.items():
            delta = observation[2] ^ observation[3]
            possible_channels = {row["c"] for row in compatible}
            require(possible_channels == {delta ^ parity for parity in parities}, (allowed, observation))
            require((len(possible_channels) == 1) == (len(parities) == 1), (allowed, observation))
        tested_groups += len(groups)
    return dict(capture_histories=len(captured), admissible_nonempty_recording_profiles=len(profiles),
                fixed_endpoint_recording_fibers=tested_groups)


def check_direct_and_reference(rows):
    direct = [dict(c=channel, error=error, comparison=channel ^ error)
              for channel, error in product(BITS, repeat=2)]
    for comparison, compatible in grouped(direct, ("comparison",)).items():
        require({row["c"] for row in compatible} == set(BITS), comparison)
    reference = []
    for row in rows:
        for error in BITS:
            xhat = row["X"] ^ error
            require(row["R"] ^ xhat == row["s"] ^ error, (row, xhat))
            require(row["P"] ^ xhat == row["s"] ^ row["c"] ^ row["d"] ^ error, (row, xhat))
            reference.append(dict(row, Xhat=xhat))
    for observation, compatible in grouped(reference, ("Xhat", "R", "Y", "P")).items():
        require({row["c"] for row in compatible} == {observation[1] ^ observation[2]}, observation)
        require({row["s"] for row in compatible} == set(BITS), observation)
    return dict(direct_witness_histories=len(direct), reference_histories=len(reference))


def completion_rates(defects, found, unknown_flagged, unknown_unflagged):
    require(defects > 0, "defined reference-confirmed positive denominator")
    return [Fraction(found + extra_flagged, defects + extra_flagged + extra_unflagged)
            for extra_flagged in range(unknown_flagged + 1)
            for extra_unflagged in range(unknown_unflagged + 1)]


def check_bounds():
    cases = completions = 0
    for defects in range(1, 7):
        for found in range(defects + 1):
            for unknown_flagged, unknown_unflagged in product(range(6), repeat=2):
                rates = completion_rates(defects, found, unknown_flagged, unknown_unflagged)
                lower = Fraction(found, defects + unknown_unflagged)
                upper = Fraction(found + unknown_flagged, defects + unknown_flagged)
                case = (defects, found, unknown_flagged, unknown_unflagged)
                require(min(rates) == lower and max(rates) == upper, case)
                cases += 1
                completions += len(rates)
    require((cases, completions) == (972, 11907), (cases, completions))
    rates = sorted(set(completion_rates(4, 3, 2, 4)))
    require((rates[0], rates[-1]) == (Fraction(3, 8), Fraction(5, 6)), rates)
    return dict(
        missing_reference_parameter_cases=cases,
        compatible_defect_count_completions=completions,
        pilot=dict(D=4, T=3, U1=2, U0=4, assessed_subset="3/4",
                   lower="3/8", upper="5/6", distinct_attainable_rates=[str(x) for x in rates]),
        scope="D > 0 with flags observed for every eligible case and unknown component labels unrestricted",
    )


def main():
    rows = histories()
    correct = [row for row in rows if row["P"] == row["X"]]
    clean = sum(row["s"] + row["c"] + row["d"] == 0 for row in correct)
    cancelled = sum(row["s"] + row["c"] + row["d"] == 2 for row in correct)
    require((len(rows), len(correct), clean, cancelled) == (16, 8, 2, 6), "endpoint counts")
    result = {
        "schema": "zanistarast.l2-enf.finite-checks.v1",
        "article_id": "L2-ENF",
        "scientific_version": "v08-r01",
        "evidence_type": "synthetic finite enumeration and exact rational calculation",
        "all_checks_passed": True,
        "empirical_probabilities_assigned": False,
        "independent_peer_review": False,
        "counts": dict(assignments=len(rows), correct_endpoints=len(correct),
                       fully_conforming=clean, correct_with_two_deviations=cancelled),
        "partial_record_fibers": check_partial_paths(rows),
        "attempt_pairing": check_attempts(rows),
        "boundary_recording": check_recording(rows),
        "witness_and_reference": check_direct_and_reference(rows),
        "missing_reference_bounds": check_bounds(),
    }
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()

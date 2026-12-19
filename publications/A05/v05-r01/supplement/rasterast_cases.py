"""Finite, fictional checks for A05 v05-r01's claims about evidence and harm.

The decision example reviews A05 §4 and its distinction between a recorded
act and an inferred motive. The plant example reviews A05's use of an
organism's own prospects, with Taylor (1981), DOI 10.5840/enviroethics19813321,
as the environmental-ethics comparison. The inputs are stipulated premises.
The checks exercise the inferences and supply no observations about people,
plants or ecosystems.

Run with Python 3.10 or later: python3 rasterast_cases.py -v
"""

from dataclasses import dataclass
import unittest


@dataclass(frozen=True)
class DecisionWorld:
    motive: str
    public_aid: bool
    private_aid: bool


DECISION_WORLDS = (
    DecisionWorld("priority to duty", public_aid=True, private_aid=True),
    DecisionWorld("public reputation", public_aid=True, private_aid=False),
    DecisionWorld("duty and personal interest", public_aid=True, private_aid=True),
    DecisionWorld("own task first", public_aid=False, private_aid=False),
)


def compatible_motives(public_aid: bool, private_aid: bool | None = None) -> set[str]:
    """Return motives consistent with the acts recorded in this example."""
    return {
        world.motive
        for world in DECISION_WORLDS
        if world.public_aid == public_aid
        and (private_aid is None or world.private_aid == private_aid)
    }


class RasterastCases(unittest.TestCase):
    def test_same_public_act_allows_different_motives(self):
        self.assertEqual(
            compatible_motives(public_aid=True),
            {"priority to duty", "public reputation", "duty and personal interest"},
        )

    def test_new_observation_can_narrow_without_identifying_motive(self):
        public_record = compatible_motives(public_aid=True)
        longer_record = compatible_motives(public_aid=True, private_aid=True)
        self.assertEqual(longer_record, {"priority to duty", "duty and personal interest"})
        self.assertLess(longer_record, public_record)

    def test_unobserved_act_differs_from_recorded_non_action(self):
        self.assertEqual(
            compatible_motives(public_aid=True, private_aid=False),
            {"public reputation"},
        )
        self.assertNotEqual(
            compatible_motives(public_aid=True),
            compatible_motives(public_aid=True, private_aid=False),
        )

    def test_branch_loss_is_local_to_the_specified_possibilities(self):
        # Same healthy branch. In the second stipulated outcome it dries irreversibly.
        intact_branch = {"continue growth", "produce a new shoot", "bear fruit"}
        dried_branch = set()
        self.assertLess(dried_branch, intact_branch)

        # A possible effect elsewhere falls outside the branch's own prospects.
        intact_effects = intact_branch | {"nutrient uptake by the plant"}
        broken_effects = dried_branch | {"nutrient release during decomposition"}
        self.assertFalse(broken_effects <= intact_effects)
        self.assertFalse(intact_effects <= broken_effects)


if __name__ == "__main__":
    unittest.main()

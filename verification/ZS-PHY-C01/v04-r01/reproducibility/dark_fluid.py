"""Conditional GR/FLRW fluid identities; no observation or new physical model."""
from pathlib import Path
import json
import sympy as s

rho_m, rho_r = s.symbols("rho_m rho_r", nonnegative=True)
H, Q = s.symbols("H Q", real=True)
p_r = rho_r / 3
rho_total, p_total = rho_m + rho_r, p_r
bracket = s.simplify(rho_total + 3 * p_total)
dm_dt = -3 * H * rho_m - Q
dr_dt = -4 * H * rho_r + Q
continuity_residual = s.simplify(dm_dt + dr_dt + 3 * H * (rho_total + p_total))

K, V = s.symbols("K V", positive=True)
w_phi = (K - V) / (K + V)
threshold_expression = 2 * (2 * K - V) / (3 * (K + V))
checks = {
    "dust_w_zero_bracket_rho": s.simplify(rho_m + 3 * 0 - rho_m) == 0,
    "radiation_bracket_two_rho": s.simplify(rho_r + 3 * p_r - 2 * rho_r) == 0,
    "mixture_bracket_rho_m_plus_two_rho_r": bracket == rho_m + 2 * rho_r,
    "mixture_bracket_nonnegative": bracket.is_nonnegative is True,
    "Q_exchange_conserves_total_energy": continuity_residual == 0,
    "canonical_scalar_threshold_identity": s.simplify(w_phi + s.Rational(1,3) - threshold_expression) == 0,
    "canonical_scalar_K_to_zero_limit": s.limit(w_phi, K, 0, dir="+") == -1,
    "canonical_example_V_three_K_gives_w_minus_half": s.simplify(w_phi.subs(V, 3*K)) == -s.Rational(1,2),
}
result = {
    "as_of": "2026-12-13",
    "kind": "CONDITIONAL_SYMBOLIC_CHECK",
    "units": "c=1; rho is energy density and p pressure",
    "fluid_assumptions": [
        "GR and homogeneous/isotropic FLRW background",
        "Pressureless nonrelativistic matter and isotropic free massless/ultrarelativistic radiation",
        "Nonnegative energy densities",
        "Internal Q transfer, with no additional vacuum component, field stress or modified gravity",
    ],
    "mixture_acceleration_bracket": str(bracket),
    "continuity_residual": str(continuity_residual),
    "conclusion": "These two components alone do not produce accelerated expansion under the stated assumptions.",
    "canonical_scalar": {
        "assumptions": "Homogeneous minimally coupled canonical scalar; K>=0, V>=0, K+V>0; K>0 used symbolically and K=0 checked as a limit.",
        "w": str(w_phi),
        "w_plus_one_third": str(s.factor(w_phi+s.Rational(1,3))),
        "component_w_below_minus_one_third": "V>2K",
        "actual_cosmic_acceleration_requires_total_condition": True,
        "not_the_Scherrer_k_essence_model": True,
    },
    "checks": checks,
    "all_checks_passed": all(checks.values()),
    "new_experiment": False,
    "data_fit": False,
    "new_cosmological_model": False,
    "independent_peer_review": False,
    "limits": [
        "No general exclusion of interacting dark sectors.",
        "Visibility alone does not determine pressure or equation of state.",
        "The scalar example does not establish a physical identity for ruh, esir or the founder's dark process.",
    ],
}
output = Path(__file__).with_name("DARK-FLUID-CHECK.json")
output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"checks": checks, "all_checks_passed": result["all_checks_passed"]}))
if not result["all_checks_passed"]:
    raise SystemExit("A conditional mathematical identity failed")

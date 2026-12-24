"""Exact instructional checks for the article; no device or observational data."""
from pathlib import Path
import json
import sympy as s

half = s.Rational(1, 2)
root2 = s.sqrt(2)
zero, one = s.Matrix([1, 0]), s.Matrix([0, 1])
plus, minus = (zero + one) / root2, (zero - one) / root2
states = {"rho_plus": plus * plus.T, "rho_mix": s.eye(2) / 2}
measurements = {
    "Z": [zero * zero.T, one * one.T],
    "X": [plus * plus.T, minus * minus.T],
}
probabilities = {
    name: {
        basis: [s.simplify(s.trace(effect * rho)) for effect in effects]
        for basis, effects in measurements.items()
    }
    for name, rho in states.items()
}
checks = {
    "states_normalized": all(s.trace(rho) == 1 for rho in states.values()),
    "states_positive": all(
        all(value >= 0 for value in rho.eigenvals()) for rho in states.values()
    ),
    "effects_complete": all(
        sum(effects, s.zeros(2)) == s.eye(2)
        for effects in measurements.values()
    ),
    "Z_distributions_equal": probabilities["rho_plus"]["Z"]
    == probabilities["rho_mix"]["Z"],
    "X_distributions_differ": probabilities["rho_plus"]["X"]
    != probabilities["rho_mix"]["X"],
}

# Coulomb bound-state model, r > 0, k = e²/(4π ε0).
r, a, hbar, mu, k = s.symbols("r a hbar mu k", positive=True)
psi = s.exp(-r / a)
radial_laplacian = s.diff(r**2 * s.diff(psi, r), r) / r**2
energy_ratio = s.simplify(
    (-hbar**2 * radial_laplacian / (2 * mu) - k * psi / r) / psi
)
bohr_radius = hbar**2 / (mu * k)
energy = s.simplify(energy_ratio.subs(a, bohr_radius))
expected_energy = -mu * k**2 / (2 * hbar**2)
residual = s.simplify(energy - expected_energy)
checks["Coulomb_ground_state_energy_residual_zero"] = residual == 0
checks["Coulomb_ground_state_energy_negative"] = bool(energy.is_negative)

# Photon conversion with SI defining constants (BIPM), not a measured spectrum.
h_si = s.Rational("6.62607015e-34")  # J s, exact
c_si = s.Integer(299792458)  # m/s, exact
joule_per_ev = s.Rational("1.602176634e-19")  # J/eV, exact
wavelength_m = s.Rational(500, 10**9)  # hypothetical vacuum wavelength
frequency_hz = c_si / wavelength_m
photon_joule = h_si * frequency_hz
photon_ev = photon_joule / joule_per_ev
checks["photon_joule_ev_conversion_residual_zero"] = (
    s.simplify(photon_ev * joule_per_ev - photon_joule) == 0
)
checks["photon_hnu_equals_hc_over_lambda"] = (
    s.simplify(photon_joule - h_si * c_si / wavelength_m) == 0
)
checks["photon_energy_positive"] = bool(photon_joule.is_positive)

result = {
    "as_of": "2026-12-13",
    "version": "v01-r03",
    "kind": "EXACT_SYMBOLIC_INSTRUCTIONAL_CHECK",
    "data_source": "Explicit ideal states and Coulomb-model assumptions",
    "quantum_device_executed": False,
    "new_experiment": False,
    "new_physics_or_theorem_claimed": False,
    "probabilities": {
        name: {basis: [str(v) for v in values] for basis, values in cases.items()}
        for name, cases in probabilities.items()
    },
    "mixed_state_n_successive_plus": "2**(-n), IID ideal preparations only",
    "hydrogen_model": {
        "assumptions": [
            "Nonrelativistic electron-proton Coulomb model",
            "Centre-of-mass separated",
            "Spin, relativistic and QED corrections excluded",
            "r > 0; unnormalized radial trial eigenfunction exp(-r/a)",
        ],
        "a": str(bohr_radius),
        "energy": str(energy),
        "eigenvalue_residual": str(residual),
        "NIST_measurement_reproduced_or_fitted": False,
    },
    "photon_example": {
        "kind": "HYPOTHETICAL_VACUUM_WAVELENGTH_NOT_OBSERVATION",
        "constants_source": "https://www.bipm.org/en/measurement-units/si-defining-constants",
        "wavelength_nm": 500,
        "wavelength_m_exact": str(wavelength_m),
        "frequency_hz_exact": str(frequency_hz),
        "h_joule_second_exact": str(h_si),
        "c_m_per_second_exact": str(c_si),
        "joule_per_ev_exact": str(joule_per_ev),
        "energy_joule_exact": str(photon_joule),
        "energy_joule_decimal": str(s.N(photon_joule, 16)),
        "energy_ev_exact": str(photon_ev),
        "energy_ev_decimal": str(s.N(photon_ev, 16)),
        "source_identity_inferred": False,
    },
    "checks": checks,
    "all_checks_passed": all(checks.values()),
    "limits": [
        "A calculation checks the stated model, not the ontological premises.",
        "Finite outcomes do not guarantee state discrimination.",
        "Bound-state existence does not compute cosmological capture/formation.",
        "Photon energy alone does not identify the source or its ontological ground.",
    ],
}
output = Path(__file__).with_name("QUANTUM-LIGHT-CHECK.json")
output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"output": str(output), "checks": checks}, ensure_ascii=False))
if not result["all_checks_passed"]:
    raise SystemExit("A stated mathematical check failed.")

"""Reproducible conditional examples for r03; no empirical validation or data fit."""
from pathlib import Path
import json
import runpy
import math
import numpy as np
import scipy
from scipy.integrate import solve_ivp
import sympy as s
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10, "svg.hashsalt": "ZS-PHY-C01-r03"})
for name in ("quantum_light.py", "dark_fluid.py"):
    runpy.run_path(str(ROOT / name), run_name="__main__")
qbase = json.loads((ROOT / "QUANTUM-LIGHT-CHECK.json").read_text())
dbase = json.loads((ROOT / "DARK-FLUID-CHECK.json").read_text())
checks = {"quantum_light:" + k: v for k,v in qbase["checks"].items()}
checks.update({"dark_fluid:" + k: v for k,v in dbase["checks"].items()})

# x = ln(a), Q = gamma H rho_m. These are chosen synthetic parameters.
a, g, m0, r0 = s.symbols("a gamma m0 r0", positive=True)
ms = m0*a**(-3-g)
rs = r0*a**-4 + g*m0/(1-g)*(a**(-3-g)-a**-4)
r1 = a**-4*(r0 + m0*s.log(a))
checks["exchange_exact_matter_ODE"] = s.simplify(a*s.diff(ms,a)+(3+g)*ms) == 0
checks["exchange_exact_radiation_ODE_gamma_not_1"] = s.simplify(a*s.diff(rs,a)+4*rs-g*ms) == 0
checks["exchange_gamma1_limit"] = s.simplify(s.limit(rs,g,1)-r1) == 0
checks["exchange_gamma1_ODE"] = s.simplify(a*s.diff(r1,a)+4*r1-m0*a**-4) == 0
checks["exchange_initial_conditions"] = s.simplify(ms.subs(a,1)-m0)==0 and s.simplify(rs.subs(a,1)-r0)==0

grid = np.geomspace(1.0, 20.0, 241)
def exact(aa, gamma):
    mm = .8*aa**(-3-gamma)
    if gamma == 1:
        rr = aa**-4*(.2+.8*np.log(aa))
    else:
        rr = .2*aa**-4 + gamma*.8/(1-gamma)*(aa**(-3-gamma)-aa**-4)
    return np.vstack([mm,rr])

runs = []
fig, axes = plt.subplots(1,2, figsize=(11,4.6), constrained_layout=True)
for gamma in (0., .2, 1., 2.):
    def rhs(x,y):
        return [-(3+gamma)*y[0], -4*y[1]+gamma*y[0]]
    sol = solve_ivp(rhs,(0.,float(np.log(20.))),[.8,.2],
                    t_eval=np.log(grid),method="DOP853",rtol=1e-11,atol=1e-15)
    target=exact(grid,gamma)
    relative=float(np.max(np.abs(sol.y-target)/np.maximum(np.abs(target),1e-13)))
    mm,rr=target
    qdecel=(mm+2*rr)/(2*(mm+rr))  # chosen spatially flat GR example, no Lambda
    checks[f"ODE_gamma_{gamma:g}_agrees_with_exact"] = bool(sol.success and relative<2e-7)
    checks[f"ODE_gamma_{gamma:g}_positive_and_no_acceleration"] = bool(np.min(target)>=0 and np.min(qdecel)>=.5-1e-12 and np.max(qdecel)<=1+1e-12)
    runs.append({"gamma":gamma,"solver_success":bool(sol.success),"max_relative_error":relative,
                 "minimum_density":float(np.min(target)),"q_min":float(qdecel.min()),"q_max":float(qdecel.max())})
    axes[1].semilogx(grid,qdecel,label=f"gamma={gamma:g}")
    if gamma == .2:
        axes[0].loglog(grid,mm,label="rho_m, gamma=0.2",color="#1d6b7c")
        axes[0].loglog(grid,rr,label="rho_r, gamma=0.2",color="#b0672d")
        lam=.7
        qlambda=(mm+2*rr-2*lam)/(2*(mm+rr+lam))
        checks["extra_Lambda_like_term_can_accelerate_example"] = bool(np.any(qlambda<0))
        axes[1].semilogx(grid,qlambda,"--",color="#8f3770",label="gamma=0.2; extra constant rho=0.7")
        illustrative_lambda={"density":lam,"q_min":float(qlambda.min()),"q_max":float(qlambda.max())}
axes[0].set(xlabel="Scale factor a (arbitrary normalization)",ylabel="Dimensionless energy density",title="Internal transfer: chosen initial densities 0.8 and 0.2")
axes[1].axhline(0,color="black",lw=.8)
axes[1].set(xlabel="Scale factor a",ylabel="Deceleration parameter q",title="Acceleration requires q < 0")
for ax in axes:
    ax.grid(alpha=.22);ax.legend(fontsize=8)
fig.suptitle("Conditional GR/FLRW calculation - synthetic example, not observations",fontsize=12)
fig.savefig(ROOT/"conditional-transfer.svg",metadata={"Date":None})
plt.close(fig)

# IAU 2015 B3 nominal conversion quantities, not perfectly known true solar properties.
c=299792458.
mu_sun=1.3271244e20
R_sun=6.957e8
def ratio(mass_ratio):
    return R_sun*mass_ratio**(1/3)/(2*mu_sun*mass_ratio/c**2)
points=[{"M_over_nominal_solar_mass":x,"r_t_over_r_s_newtonian":ratio(x),
         "scope":"ILLUSTRATIVE_EXTRAPOLATION_NEAR_HORIZON_NOT_RELIABLE_THRESHOLD" if x>=1e7 else "ORDER_OF_MAGNITUDE_NEWTONIAN"}
        for x in (1e4,1e6,1e7,1e8,1e9)]
xcrit=(R_sun*c*c/(2*mu_sun))**1.5
checks["tidal_M_minus_two_thirds_scaling"] = math.isclose(ratio(1e6)/ratio(1e4),100**(-2/3),rel_tol=1e-12)
checks["tidal_nominal_equality_algebra"] = math.isclose(ratio(xcrit),1.,rel_tol=1e-12)
checks["tidal_1e6_rounding_23_56"] = round(ratio(1e6),2)==23.56
checks["tidal_1e8_rounding_1_09"] = round(ratio(1e8),2)==1.09
xx=np.geomspace(1e4,1e9,300)
fig,ax=plt.subplots(figsize=(8.4,4.7),constrained_layout=True)
ax.loglog(xx,[ratio(x) for x in xx],color="#1d6b7c",lw=2)
ax.axhline(1,color="#a84442",ls="--",label="Formal equality r_t/r_s=1")
ax.axvspan(1e7,1e9,color="#e7bb7f",alpha=.28,label="Near-horizon extrapolation: GR/spin/capture required")
ax.set(xlabel="Black-hole mass / nominal solar mass",ylabel="Newtonian r_t / Schwarzschild r_s",
       title="Solar-star tidal scale: approximation, not a quantum-interior model")
ax.grid(alpha=.22);ax.legend(fontsize=8)
fig.savefig(ROOT/"tidal-scales.svg",metadata={"Date":None})
plt.close(fig)

result={
 "schema":"zanistarast.conditional-calculation.r03",
 "as_of":"2026-12-13","timezone":"Europe/Istanbul","version":"v01-r03",
 "kind":"SYMBOLIC_AND_NUMERICAL_CONDITIONAL_CALCULATIONS",
 "packages":{"numpy":np.__version__,"scipy":scipy.__version__,"sympy":s.__version__,"matplotlib":matplotlib.__version__},
 "quantum_light":"QUANTUM-LIGHT-CHECK.json","fluid_identities":"DARK-FLUID-CHECK.json",
 "exchange":{"assumptions":["GR; spatially flat homogeneous/isotropic FLRW for q from Friedmann",
  "Pressureless matter; free isotropic relativistic radiation; c=1",
  "Q=gamma*H*rho_m; gamma>=0; a>=1; chosen dimensionless initial densities",
  "No negative pressure or modified gravity in no-Lambda calculation"],
  "m0":.8,"r0":.2,"a_range":[1,20],"points":len(grid),"runs":runs,
  "solver":"solve_ivp/DOP853, rtol=1e-11, atol=1e-15",
  "independent_comparison":"Analytic solution versus numerical integration of differential equations",
  "illustrative_extra_constant_density":illustrative_lambda,
  "not_Scherrer_k_essence":True,"data_fit":False},
 "tidal":{"assumptions":["Nonspinning Schwarzschild radius","Solar-like star using IAU nominal conversion values",
  "Newtonian tidal order-of-magnitude relation; not reliable near event horizon",
  "No detailed hydrodynamics, orbit distribution, spin or relativistic capture calculation"],
  "R_nominal_m":R_sun,"GM_nominal_m3_s2":mu_sun,"c_m_s":c,"points":points,
  "formal_equality_mass_ratio":xcrit,"formal_equality_is_reliable_Hills_mass":False,
  "constants_source":"https://arxiv.org/pdf/1605.09788",
  "approximation_source":"https://arxiv.org/pdf/1109.6329"},
 "checks":checks,"all_checks_passed":all(checks.values()),"check_count":len(checks),
 "new_experiment":False,"astronomical_raw_data_reanalysis":False,"ontological_validation_claimed":False,
 "limits":["Checks examine stated assumptions and algebra/implementation, not the truth of all physical premises.",
 "No cow metabolic budget, black-hole interior simulation or cosmological fit was performed.",
 "The two-component result is not a no-go theorem for all interacting dark-sector models.",
 "Near-horizon tidal extrapolation is displayed with its limitation, not used as an observed threshold."]
}
(ROOT/"CALCULATION-CHECK.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"checks":len(checks),"all_passed":result["all_checks_passed"],"ODE":runs,"tidal":points},ensure_ascii=False))
if not result["all_checks_passed"]:
    raise SystemExit("Conditional calculation failed")

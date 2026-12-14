"""Conditional two-function orientation model; no sex-specific fitted parameters.

Variables represent errors in two declared practical targets, never essence,
human worth, male/female biological capacity, or a validated intelligence score.
Exact rational inequalities are checked against a separate eigenvalue test.
"""
from fractions import Fraction as F
from itertools import product
from pathlib import Path
import json
import math


def stable_exact(a, b, c, d):
    if not (0 <= a < 1 and 0 <= d < 1 and b >= 0 and c >= 0):
        raise ValueError('Stated nonnegative matrix domain required.')
    return b*c < (1-a)*(1-d)


def eigenvalues(a, b, c, d):
    disc = math.sqrt(float((a-d)**2 + 4*b*c))
    return ((float(a+d)+disc)/2, (float(a+d)-disc)/2)


def step(m, x, u):
    a,b,c,d=m
    return (a*x[0]+b*x[1]+u[0], c*x[0]+d*x[1]+u[1])


def run():
    grid=tuple(F(k,10) for k in range(10))
    couplings=tuple(F(k,10) for k in range(11))
    cases=stable=unstable=boundary=0
    for a,d,b,c in product(grid,grid,couplings,couplings):
        exact=stable_exact(a,b,c,d)
        spectral=eigenvalues(a,b,c,d)
        radius=max(abs(z) for z in spectral)
        gap=(1-a)*(1-d)-b*c
        if gap:
            assert exact==(radius<1)
        else:
            assert abs(radius-1)<1e-12
            boundary+=1
        stable+=int(exact);unstable+=int(gap<0);cases+=1
    m=(F(2,5),F(1,5),F(1,5),F(2,5))
    assert stable_exact(*m)
    x=(F(1),F(-1))
    for n in range(1,31):
        x=step(m,x,(F(0),F(0)))
        assert x==(F(1,5)**n,-F(1,5)**n)
    # Stable feedback can perpetuate an external bias instead of removing it.
    bias=(F(1,10),F(1,10)); fixed=(F(1,4),F(1,4))
    assert step(m,fixed,bias)==fixed
    assert fixed!=(F(0),F(0))
    # In the domain a,d<1 the boundary bc=(1-a)(1-d) has eigenvalue one.
    border=(F(1,2),F(1,2),F(1,2),F(1,2))
    assert step(border,(F(1),F(1)),(F(0),F(0)))==(F(1),F(1))
    # Strong mutual amplification can prevent convergence.
    bad=(F(3,5),F(1,2),F(1,2),F(3,5))
    assert not stable_exact(*bad)
    assert step(bad,(F(1),F(1)),(F(0),F(0)))==(F(11,10),F(11,10))
    # Biological sex labels are absent from the equations: relabeling cannot
    # identify sex-specific coefficients or a sex-specific causal origin.
    trajectories=[]
    for sex_label in ('male','female','unspecified'):
        x=(F(1),F(2)); trail=[]
        for _ in range(12):
            x=step(m,x,bias);trail.append(tuple(str(v) for v in x))
        trajectories.append(trail)
    assert trajectories[0]==trajectories[1]==trajectories[2]
    return {
      'schema':'zanistarast.a12.orientation-model.v1',
      'scope':'AUXILIARY_TWO_FUNCTION_ERROR_MODEL_NOT_PSYCHOLOGICAL_MEASUREMENT',
      'parameter_cases':cases,'strictly_stable':stable,'unstable':unstable,
      'boundary_cases':boundary,'exact_and_spectral_conditions_agree':True,
      'rational_trajectory_steps_checked':30,
      'stable_example_matrix':[['2/5','1/5'],['1/5','2/5']],
      'stable_example_eigenvalues':['3/5','1/5'],
      'constant_bias':['1/10','1/10'],'nonzero_fixed_point':['1/4','1/4'],
      'constant_bias_counterexample_verified':True,
      'strong_coupling_counterexample_verified':True,
      'boundary_counterexample_verified':True,
      'sex_relabelings_with_identical_trajectories':3,
      'sex_specific_coefficients_identified':False,
      'innate_or_social_causes_identified':False,
      'model_quantifies_essence_or_moral_worth':False,
      'general_proof_in_manuscript':True,
      'human_experiment_performed':False
    }


if __name__=='__main__':
    result=run()
    Path(__file__).with_name('ORIENTATION-RESULTS.json').write_text(
       json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(result,ensure_ascii=False,indent=2))

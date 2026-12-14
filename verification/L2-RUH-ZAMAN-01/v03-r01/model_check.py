"""Conditional model calculations for article 19; no observational data input."""
from pathlib import Path
from decimal import Decimal, localcontext
import json, math
from functools import lru_cache
import numpy as np
import sympy as sp
from scipy.optimize import brentq

OUT = Path(__file__).with_name('MODEL-CHECK.json')
y, K, beta, xs, r = sp.symbols('y K beta xs r', positive=True)
p = K*(y*y-beta)
rho = K*(beta+4*y+3*y*y)
px = sp.diff(p,y)/xs
rhox = sp.diff(rho,y)/xs
dy = -6*y*(1+y)/(2+3*y)
symbolic = {
 'density': sp.simplify(2*xs*(1+y)*px-p-rho)==0,
 'sound_speed': sp.simplify(px/rhox-y/(2+3*y))==0,
 'continuity': sp.simplify(sp.diff(rho,y)*dy+3*(rho+p))==0,
 'early_coefficient_cube': sp.simplify(27*y**4*(1+y)**2/((4*y+3*y*y)/r)**3-27*r**3*y*(1+y)**2/(4+3*y)**3)==0,
 'early_log_derivative': sp.simplify(sp.diff(sp.log(3*r*y**sp.Rational(1,3)*(1+y)**sp.Rational(2,3)/(4+3*y)),y)-(4+6*y)/(3*y*(1+y)*(4+3*y)))==0,
 'acceleration_reduction': sp.simplify((rho+3*p)/(K*beta)-(-2+(4*y+6*y*y)/beta))==0,
}
assert all(symbolic.values())

def early(y0, ratio):
 return math.exp(math.log(3*ratio)+math.log(y0)/3+2*math.log1p(y0)/3-math.log(4+3*y0))

@lru_cache(maxsize=None)
def early_upper(ratio, budget):
 if budget>=ratio: return None
 root=brentq(lambda z: math.log(early(math.exp(z),ratio))-math.log(budget),-740,700)
 return math.exp(root)

count=0; outcomes={'pass_all':0,'fail_acceleration':0,'fail_sound':0,'fail_early':0}
with localcontext() as ctx:
 ctx.prec=90
 for ys in [str(10.0**z) for z in np.linspace(-20,4,33)]:
  v=Decimal(ys)
  for rs in ['0.1','0.5','1','1.5','3']:
   rr=Decimal(rs); bbeta=(4*v+3*v*v)/rr
   for bs in ['0','0.1','1','2.5']:
    b=Decimal(bs); A=2-b
    raw_accel=4*v+6*v*v+(b-2)*bbeta<0
    if A<=rr: interval_accel=False
    elif A>=2*rr: interval_accel=True
    else: interval_accel=v<4*(A-rr)/(3*(2*rr-A))
    assert raw_accel==interval_accel,(ys,rs,bs)
    for ds in ['0.000001','0.01','0.32']:
     d=Decimal(ds)
     raw_sound=v/(2+3*v)<=d
     interval_sound=v<=2*d/(1-3*d)
     assert raw_sound==interval_sound
     for es in ['0.00000001','0.01','5']:
      e=Decimal(es)
      raw_early=27*v**4*(1+v)**2/bbeta**3<=e**3
      interval_early=27*rr**3*v*(1+v)**2<=e**3*(4+3*v)**3
      assert raw_early==interval_early
      root_upper=early_upper(float(rr),float(e))
      assert raw_early==(root_upper is None or float(v)<=root_upper)
      count+=1
      outcomes['pass_all']+=int(raw_accel and raw_sound and raw_early)
      outcomes['fail_acceleration']+=int(not raw_accel)
      outcomes['fail_sound']+=int(not raw_sound)
      outcomes['fail_early']+=int(not raw_early)

ratio=.25/.69991; eta=.00009/.69991; other=(.05+2*.00009)/.69991
budget=.01*eta; delta=1e-6
upper=early_upper(ratio,budget)
examples=[]
for v in [1e-18,1e-16,1e-8]:
 examples.append({'y0':v,'cs2':v/(2+3*v),'early_to_reference_radiation':early(v,ratio)/eta,
 'normalized_total_active_density':-2+ratio*(4+6*v)/(4+3*v)+other,
 'pass_three_named_constraints': bool(early(v,ratio)<=budget and v/(2+3*v)<=delta and -2+ratio*(4+6*v)/(4+3*v)+other<0)})
assert examples[0]['pass_three_named_constraints'] and not examples[2]['pass_three_named_constraints']
assert abs(upper/1.10592e-16-1)<1e-10

sz=np.diag([1.,-1.]); eye=np.eye(2)
H=.5*(np.kron(sz,eye)+np.kron(eye,sz)); plus=np.array([1,1])/np.sqrt(2)
errors=[]; clock_count=0; max_comm=0.; max_marginal=0.
for nu in [0.,.25,.5,.75,1.]:
 R=np.zeros((4,4),dtype=complex);R[1,1]=R[2,2]=.5;R[1,2]=R[2,1]=nu/2
 assert np.linalg.eigvalsh(R).min()>-1e-14
 max_comm=max(max_comm,float(np.max(np.abs(H@R-R@H))))
 marg=np.trace(R.reshape(2,2,2,2),axis1=0,axis2=2)
 max_marginal=max(max_marginal,float(np.max(np.abs(marg-eye/2))))
 for phase in np.linspace(0,2*np.pi,17):
  clock=np.array([np.exp(-.5j*phase),np.exp(.5j*phase)])/np.sqrt(2)
  L=np.kron(clock.conj().reshape(1,2),eye)
  cond=L@R@L.conj().T;prob=float(np.trace(cond).real);cond/=prob
  q=float((plus.conj()@cond@plus).real)
  errors.append(abs(q-(1+nu*math.cos(phase))/2));clock_count+=1
  assert abs(prob-.5)<1e-14
invalid=np.array([.5+1.1/2,.5-1.1/2])
assert min(invalid)<0 and max(errors)<1e-13

result={
 'schema':'zanistarast.article19.conditional-model-check.v1','date':'2026-12-14',
 'article_id':'L2-RUH-ZAMAN-01','version':'v03-r01','all_checks_passed':True,
 'symbolic_identities':symbolic,'symbolic_identity_count':len(symbolic),
 'joint_constraint_grid':{'cases':count,'y_values':33,'r_values':5,'b_values':4,'delta_values':3,'e_values':3,'outcomes':outcomes,'failure_counts_can_overlap':True},
 'illustrative_normalizations':{'Omega_b':.05,'Omega_variable_scalar':.25,'Omega_reference_radiation':.00009,'Omega_constant':.69991,'r':ratio,'eta':eta,'b':other,'delta':delta,'extra_radiation_fraction':.01,'e':budget,'early_y_upper':upper,'sound_y_upper':2*delta/(1-3*delta),'example_cases':examples,'observationally_fitted':False},
 'quantum_clock':{'phases':17,'coherences':5,'comparisons':clock_count,'maximum_probability_error':max(errors),'maximum_stationarity_error':max_comm,'maximum_marginal_error':max_marginal,'invalid_nu_1_1_detected':True,'device_experiment':False},
 'scope':'Algebraic identities, finite declared cases and matrix calculations. No astronomical likelihood, quantum hardware, proof of ruh from physical data, or novelty/priority verification.',
 'inherited_v02_seven_scenario_integrations_rerun':False,
 'limitations':['The global quadratic law is an assumption; early-limit bounds do not apply to an unspecified completion.','Three named constraints are not full cosmological viability.','The finite clock is periodic and requires an external cycle record for unwrapped chronology.']}
OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False,indent=2))

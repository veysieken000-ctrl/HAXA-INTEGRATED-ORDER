"""Stipulated pulsed two-channel relaxation; exact algebra and separate CTMC oracle."""
from pathlib import Path
from fractions import Fraction as F
from collections import defaultdict
import math,json
import sympy as s
import numpy as np
from scipy.linalg import expm
B=Path(__file__).resolve().parent
r,d,eta,n,t=s.symbols('r d eta n t',positive=True)
lam=r+d;b=eta*r
N=n*s.exp(-lam*t);I=eta*r*N
checks={
 'population_ODE':s.simplify(s.diff(N,t)+(r+d)*N)==0,
 'emitted_rate_before_detection':s.simplify(I/eta-r*N)==0,
 'normalization_infinite_record_law':s.simplify(b/lam+(1-b/lam))==1,
 'calibration_r_identity':s.simplify((I.subs(t,0)/n)/eta-r)==0,
 'calibration_d_identity':s.simplify(lam-(I.subs(t,0)/n)/eta-d)==0,
}
c=s.symbols('c',positive=True)
checks['scaled_family_lambda_invariant']=s.simplify(c*r+(lam-c*r)-lam)==0
checks['scaled_family_b_invariant']=s.simplify((eta/c)*(c*r)-b)==0
# Separate state-space oracle: E -> detected, nonradiative, missed radiative.
def oracle(rr,dd,ee,time):
 q=np.zeros((4,4));q[0,0]=-(rr+dd);q[1,0]=ee*rr;q[2,0]=dd;q[3,0]=(1-ee)*rr
 return expm(q*time)[:,0]
models=[];classes=defaultdict(list);maxerr=0.;comparisons=0
for ir in range(1,11):
 for id_ in range(11):
  for ie in range(1,11):
   rr,dd,ee=F(ir,10),F(id_,10),F(ie,10);ll=rr+dd;bb=ee*rr
   assert 0<bb<=rr<=ll
   for candidate in [bb,ll,(bb+ll)/2]:
    ec=bb/candidate;dc=ll-candidate
    assert 0<ec<=1 and dc>=0 and ec*candidate==bb
   recovered=(bb/ee,ll-bb/ee);assert recovered==(rr,dd)
   for time in [.25,1.,3.]:
    o=oracle(float(rr),float(dd),float(ee),time)
    theory=float(bb/ll)*(1-math.exp(-float(ll)*time))
    maxerr=max(maxerr,abs(float(o[1])-theory));comparisons+=1
    assert min(o)>-1e-12 and abs(sum(o)-1)<1e-12
   row=(rr,dd,ee);models.append(row);classes[(ll,bb)].append(row)
assert maxerr<1e-12
ambiguous=[(key,rows)for key,rows in classes.items() if len(rows)>1]
# Same ideal click law but different true yields; independently computed oracle agrees.
pair=[(F(2,5),F(3,5),F(1)),(F(4,5),F(1,5),F(1,2))]
for time in [.1,.5,1.,2.,8.]:
 p=[oracle(*map(float,row),time) for row in pair]
 assert abs(p[0][1]-p[1][1])<1e-12
 assert abs(p[0][0]-p[1][0])<1e-12
 assert p[0][2]>p[1][2]
checks.update(grid_inverse_and_interval_constraints=True,ctmc_agrees_with_click_law=maxerr<1e-12,
 two_models_same_detected_law=True,two_models_different_emitted_yield=True,
 finite_window_zero_click_probability_positive=all(1-float(e*r/(r+d))*(1-math.exp(-float(r+d)))>0 for r,d,e in models))
# Equality of per-preparation outcome/time laws yields equality of every IID product law.
# Check finite outcome products as an illustration, not as the proof for arbitrary sequences.
from itertools import product
r0,d0,e0=map(float,pair[0]);r1,d1,e1=map(float,pair[1])
def bins(rr,dd,ee):
 p0=oracle(rr,dd,ee,.5)[1];p1=oracle(rr,dd,ee,1.)[1]-p0;return [p0,p1,1-p0-p1]
pa,pb=bins(r0,d0,e0),bins(r1,d1,e1);sequences=0
for length in range(1,7):
 for seq in product(range(3),repeat=length):
  assert math.isclose(math.prod(pa[j]for j in seq),math.prod(pb[j]for j in seq),rel_tol=1e-11,abs_tol=1e-14);sequences+=1
checks['IID_binned_record_product_checks']=True
out={'article_id':'ZS-PHY-C01','scientific_version':'v02-r01','scope':'Stipulated two competing constant-rate relaxation channels with calibrated known initial excitation count; detector efficiency may be unknown. No coherent dynamics, real detector data, dark-matter identity or independent external review.',
 'standard_prior':'So and Dong2002, fluorescence lifetime/yield; Eisaman et al2011, detector efficiency. Exact parameter-family application, not a new fluorescence law.',
 'observation':'Ideal full detection time/no-detection law, not the truth inferred with certainty from a finite sample.',
 'symbolic_checks':checks,'grid_models':len(models),'grid_observation_classes':len(classes),'grid_ambiguous_classes':len(ambiguous),
 'CTMC_comparisons':comparisons,'CTMC_max_absolute_error':maxerr,'IID_binned_sequences':sequences,
 'compatible_family':'0<b<=lambda; Gamma_r in[b,lambda], Gamma_d=lambda-Gamma_r, eta=b/Gamma_r',
 'two_models':[{'Gamma_r':float(rr),'Gamma_d':float(dd),'eta':float(ee),'lambda':float(rr+dd),'b':float(ee*rr),'true_radiative_yield':float(rr/(rr+dd)),'detected_yield':float(ee*rr/(rr+dd))}for rr,dd,ee in pair],
 'all_checks_passed':all(checks.values()),'independent_external_verification':False}
p=B/'TRACE-MODEL-CHECK.json';p.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps(out,ensure_ascii=False))
assert out['all_checks_passed']

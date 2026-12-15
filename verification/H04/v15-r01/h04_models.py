"""Independent finite oracles for the explicitly stated H04 models.

The real-time arguments are in §§3.5 and 3.7. Finite enumeration is supplementary.
No empirical frequency, theological verification or human acceptance is inferred.
"""
from pathlib import Path
from itertools import product,combinations
from fractions import Fraction
from collections import Counter
import json,re,hashlib

P=Path(__file__).resolve().parent
checks=[]
def check(name,truth,detail=None):
 checks.append({'id':name,'passed':bool(truth),'detail':detail})
 if not truth:raise AssertionError(name)
def starts(h):
 a,b,k,D,d=h
 return {s for s in range(11) if s>=a and s>=k and s+d<=b and s+d<=D}
def interval(h):
 a,b,k,D,d=h;return max(a,k),min(b,D)-d

n=eq=0
for a in range(4):
 for b in range(a,9):
  for k,D,d in product(range(9),range(9),range(1,4)):
   h=(a,b,k,D,d);lo,hi=interval(h)
   assert starts(h)==set(range(lo,hi+1));n+=1;eq+=bool(lo==hi and starts(h))
check('inherited_four_constraints_vs_interval',True,{'histories':n,'endpoint_equality':eq,'grid':'a=0..3,b=a..8,k,D=0..8,d=1..3','mismatches':0})
catalogue=[(3,b,k,9,2)for k in range(10)for b in range(3,10)]
n=each_without_common=some_without_each=0
for h1,h2 in combinations(catalogue,2):
 sets=[starts(h1),starts(h2)];bounds=[interval(h1),interval(h2)]
 some=any(sets);each=all(sets);common=bool(sets[0]&sets[1])
 assert common==(max(x[0]for x in bounds)<=min(x[1]for x in bounds))
 assert (not common or each)and(not each or some)
 each_without_common+=bool(each and not common);some_without_each+=bool(some and not each);n+=1
check('inherited_quantifier_conditions',each_without_common>0 and some_without_each>0,{'history_pairs':n,'each_without_common':each_without_common,'some_without_each':some_without_each,'mismatches':0})
records={'I':[(3,7,4,9,2),(3,9,6,9,2)],'II':[(3,9,4,9,2),(3,7,6,9,2)]}
check('record_I_intervals',[starts(h)for h in records['I']]==[{4,5},{6,7}])
check('record_II_intervals',[starts(h)for h in records['II']]==[{4,5,6,7},set()])
check('no_timed_response_when_control_ends_7',starts((3,7,6,9,2))==set())
check('timed_response_when_control_ends_9',starts((3,9,6,9,2))=={6,7})
check('positive_duration_instant_access',starts((3,3,3,9,1))==set())
check('completion_at_deadline',starts((3,9,7,9,2))=={7})

# Brute-force every start assignment on a finite candidate set; this oracle
# evaluates the original four constraints and release, not the bound formula.
small=[(0,2,0,5,1),(0,3,1,5,1),(0,4,3,5,1),(0,2,3,5,1),(1,4,2,5,2),(1,5,4,5,1)]
models=rules=success=0
for hs in combinations(small,3):
 for obs in product(range(2),repeat=3):
  labels=sorted(set(obs));cells={E:[i for i,o in enumerate(obs)if o==E]for E in labels}
  for times in product(range(6),repeat=len(labels)):
   release=dict(zip(labels,times)); brute=False
   for choices in product(range(6),repeat=len(labels)):
    policy=dict(zip(labels,choices));rules+=1
    if all(policy[obs[i]]>=release[obs[i]] and policy[obs[i]] in starts(h)for i,h in enumerate(hs)):
     brute=True;break
   formula=all(max(release[E],max(interval(hs[i])[0]for i in ids))<=min(interval(hs[i])[1]for i in ids)for E,ids in cells.items())
   assert brute==formula;models+=1;success+=brute
check('proposition_1_vs_independent_policy_enumeration',True,{'models':models,'candidate_rules_examined':rules,'successful_models':success,'histories_per_model':3,'observation_labels':2,'release_times':'0..5','candidate_starts':'0..5','mismatches':0})
check('settled_T_does_not_supply_common_start',all(starts(h)for h in records['I'])and not set.intersection(*(starts(h)for h in records['I'])))
check('early_distinguishing_observation_enables_record_I',4 in starts(records['I'][0])and 6 in starts(records['I'][1]))

# Exhaustive set-based check of refinement, including every potentially
# successful start and every refinement map on each constructed triple.
refinements=0
for hs in combinations(small,3):
 for obs in product(range(2),repeat=3):
  labels=sorted(set(obs));cells={E:[i for i,o in enumerate(obs)if o==E]for E in labels}
  for r0 in range(6):
   common={E:set.intersection(*(starts(hs[i])for i in ids)) & set(range(r0,6))for E,ids in cells.items()}
   if not all(common.values()):continue
   for extra in product(range(2),repeat=3):
    refined={(obs[i],extra[i])for i in range(3)}
    for r1 in range(r0+1):
     for E,z in refined:
      ids=[i for i in range(3)if(obs[i],extra[i])==(E,z)]
      assert common[E] <= (set.intersection(*(starts(hs[i])for i in ids))&set(range(r1,6)))
     refinements+=1
check('proposition_2_refinement_no_later_release',True,{'refinements_and_release_comparisons':refinements,'mismatches':0})
h=(3,9,6,9,2)
check('delayed_information_counterexample',bool(starts(h)&set(range(6,11)))and not(starts(h)&set(range(8,11))))

alloc=[(x,10-x)for x in range(11)]
check('resource_protection_unit_efficiency',max(x for x,y in alloc if y>=4)==6)
check('resource_protection_half_efficiency',max(x for x,y in alloc if Fraction(1,2)*y>=4)==2)
check('equal_delivery_unequal_usable_support',(5,Fraction(1,2)*5)==(5,Fraction(5,2)))
check('redundant_shared_contributions',all(((A or B)and Rr)==1 for A,B,Rr in [(1,1,1),(0,1,1),(1,0,1)])and((1 or 1)and 0)==0)
report={"schema":"zanistarast.h04.public-model-results.v1","article_id":"H04","version":"v15-r01","model_checks":checks,"checks_passed":len(checks),"status":"DECLARED_CONSTRUCTED_CHECKS_PASSED","real_time_proofs":"Manuscript sections 3.5 and 3.7","empirical_observations":0,"probabilities_assigned":False}
(P/"model-results.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps({"model_checks_passed":len(checks)}))

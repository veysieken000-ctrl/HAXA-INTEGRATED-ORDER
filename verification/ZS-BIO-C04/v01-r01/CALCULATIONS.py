"""Elementary conditional examples, not biological experimental validation."""
from fractions import Fraction
from pathlib import Path
import json

def division_tree(n):
    leaves={'root':Fraction(1)};all_units=set(leaves);events=0
    for _ in range(n):
        next_leaves={}
        for key,mass in leaves.items():
            events+=1
            for bit in '01':next_leaves[key+bit]=mass/2
        leaves=next_leaves;all_units.update(leaves)
    return leaves,all_units,events

checks=[]
def check(name,ok,meaning):
    assert ok,name
    checks.append({'name':name,'passed':True,'scope':meaning})

tree_results=[division_tree(n) for n in range(9)]
check('tracked_mass_conserved',all(sum(x[0].values())==1 for x in tree_results),'Exactly rational material redistribution under the stipulated no-uptake/no-loss limit.')
check('terminal_counts_and_unit_masses',all(len(x[0])==2**n and set(x[0].values())=={Fraction(1,2**n)} for n,x in enumerate(tree_results)),'Equal binary-division construction; not a growth-rate law.')
check('history_counts',all(len(x[1])==2**(n+1)-1 and x[2]==2**n-1 for n,x in enumerate(tree_results)),'Explicitly generated histories match event and occurrence formulae.')
a,b=tree_results[0],tree_results[4]
check('same_mass_different_histories',sum(a[0].values())==sum(b[0].values()) and len(a[0])!=len(b[0]) and a[2]!=b[2],'One aggregate observation cannot distinguish these constructed histories.')
check('initial_unit_vs_descendants',('root' in a[0]) and ('root' not in b[0]) and ('root' in b[1]),'Uses the explicitly stated individual-history convention; does not measure essence.')
allocation={'body_change':15,'milk':12,'hair':1,'offspring':2,'excreta':30,'respiration':40,'other':0}
check('carbon_ledger_balanced',sum(allocation.values())==100 and all(v>=0 for v in allocation.values()) and allocation['excreta']!=100,'Illustrative, disjoint tracked-carbon outputs; no measured cow proportions.')
check('recipient_conditions',30*0==0 and 30*1==30 and 30*Fraction(1,2)==15,'Alternative accessibility conditions, not simultaneous allocations.')
report={'article':'ZS-BIO-C04','version':'v01-r01','date':'2026-12-13','kind':'ELEMENTARY_CONDITIONAL_ACCOUNTING_AND_HISTORY_CHECKS','passed':len(checks),'checks':checks,'n4':{'terminal_units':len(b[0]),'events':b[2],'all_unit_occurrences':len(b[1]),'total_tracked_mass':str(sum(b[0].values()))},'illustrative_carbon_allocation':allocation,'empirical_validation':False,'new_experiment':False,'independent_contribution_verified':False}
Path(__file__).with_name('CALCULATION-CHECK.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':len(checks),'empirical_validation':False}))

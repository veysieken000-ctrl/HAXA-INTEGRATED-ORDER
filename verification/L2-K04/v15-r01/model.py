"""Reproduce conditional results for L2-K04 v15-r01; no empirical data."""
from pathlib import Path
from itertools import product
import json, math

ROOT = Path(__file__).resolve().parent

def dose_required(mass, error, tolerance):
    assert mass > 0 and tolerance > 0 and error >= 0
    return 0.0 if error <= tolerance else mass * math.log(error / tolerance)

def feasible(mass, error, tolerance, budget, qmin, qmax, hold, horizon):
    assert 0 < qmin <= qmax and hold > 0 and budget >= 0 and horizon >= 0
    dose = dose_required(mass, error, tolerance)
    return dose + qmin*hold <= budget and dose/qmax + hold <= horizon

def physical_checks():
    cp, hot, cold, q = 1000.0, 330.0, 290.0, 0.2
    star = (hot+cold)/2
    max_energy = max_entropy = 0.0
    count = 0
    for mass, initial, t in product([10.,20.], [280.,290.,310.,330.], [0.,1.,10.,25.,50.,100.,200.,500.,1000.]):
        temp = star+(initial-star)*math.exp(-q*t/mass)
        dt = q*(star-temp)/mass
        storage = mass*cp*dt/temp
        flux = cp*q/2*(math.log(hot/temp)+math.log(cold/temp))
        generation = cp*q/2*sum(x/temp-1-math.log(x/temp) for x in [hot,cold])
        energy_residual = mass*cp*dt - cp*q*(star-temp)
        max_energy=max(max_energy,abs(energy_residual))
        max_entropy=max(max_entropy,abs(storage-flux-generation))
        assert generation >= -1e-10
        assert abs(storage-flux-generation) < 1e-10
        count += 1
    stationary = cp*q/2*math.log(star**2/(hot*cold))
    return dict(states=count, max_energy_residual_W=max_energy,
                max_entropy_residual_W_per_K=max_entropy,
                stationary_generation_W_per_K=stationary)

def exact_control_grid():
    """Independent enumeration in throughput units, no exp/log or feasibility call."""
    schedules = 0
    comparisons = 0
    feasible_count = 0
    for horizon in range(7):
        paths = list(product([0,1,2], repeat=horizon))
        schedules += len(paths)
        for threshold, hold in product(range(9),range(1,4)):
            min_cost = None
            for path in paths:
                before=run=best=0
                for flow in path:
                    if before >= threshold and flow >= 1:
                        run+=1
                    else:
                        run=0
                    best=max(best,run)
                    before+=flow
                if best>=hold:
                    cost=sum(path)
                    min_cost=cost if min_cost is None else min(min_cost,cost)
            for budget in range(19):
                found = min_cost is not None and min_cost<=budget
                predicted = threshold+hold<=budget and threshold+2*hold<=2*horizon
                assert found==predicted, (horizon,threshold,hold,budget,min_cost)
                comparisons+=1
                feasible_count+=int(found)
    return dict(unique_discrete_schedules=schedules, parameter_comparisons=comparisons,
                feasible=feasible_count, infeasible=comparisons-feasible_count,
                scope="Exact unit-slot surrogate with integral dose thresholds; the continuous proof is in the manuscript.")

def constructive_continuous_checks():
    cases=0
    for mass, error, tolerance, qmin, qmax, hold in product([5.,10.,20.], [0.,0.5,20.], [1.,2.], [0.1,0.2], [0.2,0.4], [10.,30.]):
        dose=dose_required(mass,error,tolerance)
        for budget_factor,horizon_factor in product([0.9,1.,1.1],repeat=2):
            budget=(dose+qmin*hold)*budget_factor
            horizon=(dose/qmax+hold)*horizon_factor
            yes=feasible(mass,error,tolerance,budget,qmin,qmax,hold,horizon)
            expected=budget_factor>=1 and horizon_factor>=1
            assert yes==expected
            if yes:
                reached=error*math.exp(-dose/mass)
                final=error*math.exp(-(dose+qmin*hold)/mass)
                assert reached <= tolerance+1e-12 and final<=tolerance+1e-12
            cases+=1
    return dict(cases=cases, assumption="No heat loss, fixed feed fractions, instantaneous controls, all stock immediately accessible.")

def schedule_counterexample(generation):
    a=[(0.,60.),(100.,160.)]
    b=[(0.,40.),(60.,100.),(120.,160.)]
    def stats(parts):
        active=sum(end-start for start,end in parts)
        longest=max(end-start for start,end in parts)
        return dict(intervals_s=parts, active_seconds=active, longest_seconds=longest,
                    throughput_kg=0.2*active, total_generation_J_per_K=generation*active,
                    final_old_material_fraction=math.exp(-0.2*active/10.))
    aa,bb=stats(a),stats(b)
    for key in ["active_seconds","throughput_kg","total_generation_J_per_K","final_old_material_fraction"]:
        assert aa[key]==bb[key]
    assert aa['longest_seconds']>=50 and bb['longest_seconds']<50
    return dict(A=aa,B=bb, horizon_s=160, requested_uninterrupted_service_s=50,
                initial_and_all_time_temperature_K=310., A_qualifies=True,B_qualifies=False)

def numerical_cases():
    params=dict(mass=10.,error=20.,tolerance=1.,qmin=0.1,qmax=0.2,hold=30.)
    dose=dose_required(params['mass'],params['error'],params['tolerance'])
    rows=[]
    for label,budget,horizon in [('A',40.,200.),('B',32.,200.),('C',40.,170.)]:
        rows.append(dict(case=label,budget_kg=budget,horizon_s=horizon,
                         thermal_target_reachable=True,
                         supported_service=feasible(**params,budget=budget,horizon=horizon)))
    assert [x['supported_service'] for x in rows]==[True,False,False]
    return dict(parameters=params,required_preparation_dose_kg=dose,
                required_total_dose_kg=dose+params['qmin']*params['hold'],
                earliest_completion_s=dose/params['qmax']+params['hold'],cases=rows)

def robust_checks():
    # Sufficient guarantee for independently bounded M and initial deviation.
    max_mass,max_error,tolerance=10.5,21.,1.
    dose=dose_required(max_mass,max_error,tolerance)
    checked=0
    for mass,error in product([9.5,10.,10.5],[19.,20.,21.]):
        assert error*math.exp(-dose/mass)<=tolerance+1e-12
        checked+=1
    return dict(parameter_corners_and_midpoints=checked, preparation_dose_upper_kg=dose,
                sufficient_total_budget_kg=dose+3., earliest_guaranteed_completion_s=dose/0.2+30.,
                claim="Sufficiency only for the declared bounds; not a fitted confidence interval.")

def exergy_checks():
    bound_checks=0
    for budget,pmin,active in product(range(1,16),range(1,6),range(16)):
        admitted=pmin*active<=budget
        assert admitted==(active<=budget/pmin)
        bound_checks+=1
    # E(t)=E0 exp(-t/tau)>0 and p(t)=E0/tau exp(-t/tau)>0
    # have finite integrated consumption E0 with no finite zero of E.
    e0,tau=12_000.,100.
    examples=[dict(t_s=t,reserve_J=e0*math.exp(-t/tau),loss_W=e0/tau*math.exp(-t/tau))
              for t in [0.,100.,500.,1000.]]
    return dict(budget_floor_comparisons=bound_checks, examples=examples,
                uniform_floor_example=dict(budget_J=12000.,minimum_loss_W=120.,maximum_active_s=100.),
                no_floor_counterexample="Positive exponential loss is integrable; reserve stays positive at every finite time.",
                proof_status="General conclusions use the written integration argument, not the finite grid.")

def make_figure(generation):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    import numpy as np
    parts=[[(0,60),(100,160)],[(0,40),(60,100),(120,160)]]
    colors=['#175a89','#b35b2f']
    fig,(ax1,ax2)=plt.subplots(2,1,figsize=(7.,4.3),sharex=True,gridspec_kw={'height_ratios':[1,1.4]})
    for j,(intervals,color) in enumerate(zip(parts,colors)):
        for start,end in intervals:ax1.broken_barh([(start,end-start)],(1-j-0.23,0.46),facecolors=color)
        t=np.linspace(0,160,801)
        active=np.array([sum(max(0,min(v,end)-start) for start,end in intervals) for v in t])
        ax2.plot(t,generation*active,label='A' if j==0 else 'B',color=color,lw=2)
    ax1.set_yticks([1,0],['A: longest 60 s','B: longest 40 s'])
    ax1.set_ylim(-0.6,1.6);ax1.grid(axis='x',alpha=.2)
    ax2.set_xlabel('Elapsed time (s)');ax2.set_ylabel('Generated entropy (J/K)')
    ax2.grid(alpha=.2);ax2.legend(frameon=False);ax2.set_xlim(0,160)
    fig.tight_layout()
    out=ROOT/'figures';out.mkdir(exist_ok=True)
    fig.savefig(out/'service-histories.png',dpi=220,bbox_inches='tight')
    fig.savefig(out/'service-histories.svg',bbox_inches='tight')
    plt.close(fig)

def main():
    physical=physical_checks()
    result=dict(schema='zanistarast.l2-k04.model-check.v1',version='v15-r01',date='2026-12-14',
                empirical_data_used=False,physical=physical,exact_control_grid=exact_control_grid(),
                continuous=constructive_continuous_checks(),
                schedule_counterexample=schedule_counterexample(physical['stationary_generation_W_per_K']),
                illustrative_cases=numerical_cases(),robust=robust_checks(),exergy=exergy_checks(),
                no_independent_peer_review=True,no_empirical_superiority_claim=True)
    make_figure(physical['stationary_generation_W_per_K'])
    (ROOT/'MODEL-CHECK.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:result[k] for k in ['physical','exact_control_grid','continuous','illustrative_cases','robust','exergy']},ensure_ascii=False,indent=2))

if __name__=='__main__':main()

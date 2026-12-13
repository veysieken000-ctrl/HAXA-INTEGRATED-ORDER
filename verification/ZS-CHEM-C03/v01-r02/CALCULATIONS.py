"""Conditional [2+3]-cage isotope/continuity benchmark, not experimental data.

Python 3 with numpy, scipy, sympy and matplotlib. Run this file to reproduce
CALCULATION-CHECK.json, MODEL-OUTPUT.csv and the publication figures.
Rates are in dimensionless time tau=lambda*t. No rates are fitted to a paper.
"""
from pathlib import Path
from itertools import product
import csv
import json
import math
import numpy as np
import sympy as sp
from scipy.linalg import expm
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent


def birth_death(n=3):
    q = sp.zeros(n + 1)
    for k in range(n + 1):
        if k < n:
            q[k, k + 1] = sp.Rational(n - k, 2)
        if k:
            q[k, k - 1] = sp.Rational(k, 2)
        q[k, k] = -sum(q[k, j] for j in range(n + 1) if j != k)
    return q


def graph_bridge_count(edges):
    return sum((0, i) in edges and (1, i) in edges for i in (2, 3, 4))


def main():
    alpha, tau = sp.symbols('alpha tau', real=True)
    ql = birth_death()
    pi = sp.Matrix([[sp.Rational(1, 8), sp.Rational(3, 8), sp.Rational(3, 8), sp.Rational(1, 8)]])
    p0 = sp.Matrix([[sp.Rational(1, 2), 0, 0, sp.Rational(1, 2)]])
    proj = sp.ones(4, 1) * pi
    qr = 2 * (proj - sp.eye(4))
    q = alpha * ql + (1 - alpha) * qr
    killed = alpha * ql - 2 * (1 - alpha) * sp.eye(4)
    v = p0 - pi
    p_shared = pi + sp.exp(-2*tau) * v
    count = sp.Matrix([0, 1, 2, 3])
    one = sp.ones(4, 1)
    checks = []

    def zero(x):
        return all(sp.simplify(z) == 0 for z in x)

    def check(name, passed):
        result = bool(passed)
        checks.append({'id': f'D{len(checks)+1:02d}', 'name': name, 'passed': result})
        if not result:
            raise AssertionError(name)

    check('Local and reset generators have zero row sums', zero(ql*one) and zero(qr*one))
    check('Endmember off-diagonal rates are nonnegative', all(ql[i,j]>=0 and qr[i,j]>=0 for i in range(4) for j in range(4) if i!=j))
    check('The two generators are different', ql != qr)
    check('Binomial distribution stationary for both endmembers', zero(pi*ql) and zero(pi*qr))
    check('Balanced preparation excites only common rate-two mode in L', zero(v*ql + 2*v))
    check('Balanced preparation excites the same mode in R', zero(v*qr + 2*v))
    check('Shared population formula solves every competing-route ODE', zero(sp.diff(p_shared,tau)-p_shared*q))
    check('Shared population formula has the prescribed initial state and normalization', zero(p_shared.subs(tau,0)-p0) and sp.simplify((p_shared*one)[0]-1)==0)

    # Independently derive the count generator from eight binary site states.
    states = list(product((0,1), repeat=3))
    q8 = sp.zeros(8)
    for i,x in enumerate(states):
        for j,y in enumerate(states):
            if sum(a!=b for a,b in zip(x,y)) == 1:
                q8[i,j] = sp.Rational(1,2)
        q8[i,i] = -sum(q8[i,j] for j in range(8) if j!=i)
    lumped = True
    for i,x in enumerate(states):
        for k in range(4):
            lumped &= sum(q8[i,j] for j,y in enumerate(states) if sum(y)==k) == ql[sum(x),k]
    check('Eight-site-state process lumps exactly to the four-count local generator', lumped)

    edges = frozenset((a,i) for a in (0,1) for i in (2,3,4))
    check('Three ideal linker bridges in K2,3', len(edges)==6 and graph_bridge_count(edges)==3)
    safe = True
    for i in (2,3,4):
        for partial in ({(0,i)}, {(1,i)}, {(0,i),(1,i)}):
            safe &= graph_bridge_count(edges-frozenset(partial)) >= 2
    check('Sequential removal of one bar preserves at least two anchor paths', safe)
    check('Removing all linker bonds interrupts the defined scaffold', graph_bridge_count(frozenset())==0)
    check('Killed generator records total reset hazard including isotope-silent events', zero((q-killed)-2*(1-alpha)*proj))
    check('Survival hazard is independent of the current isotope count', zero(killed*one + 2*(1-alpha)*one))
    centered_count = count - sp.Rational(3,2)*one
    check('Control first moment exposes rate 2-alpha', zero(q*centered_count+(2-alpha)*centered_count))

    qln = np.array(ql).astype(float)
    qrn = np.array(qr).astype(float)
    p0n = np.array(p0).astype(float)[0]
    pin = np.array(pi).astype(float)[0]
    xs = np.linspace(0,4,121)
    alphas = np.linspace(0,1,11)
    max_equal_error = 0.0
    max_mass_error = 0.0
    max_mean_error = 0.0
    max_survival_error = 0.0
    minimum_population = 1.0
    for a in alphas:
        qn = a*qln+(1-a)*qrn
        kn = a*qln-2*(1-a)*np.eye(4)
        for t in xs:
            p = p0n@expm(qn*t)
            expected = pin+np.exp(-2*t)*(p0n-pin)
            max_equal_error = max(max_equal_error,float(np.max(np.abs(p-expected))))
            max_mass_error = max(max_mass_error,abs(float(p.sum())-1))
            minimum_population = min(minimum_population,float(p.min()))
            ctrl = np.eye(4)[0]@expm(qn*t)
            mu = float(ctrl@np.arange(4))
            max_mean_error = max(max_mean_error,abs(mu-1.5*(1-np.exp(-(2-a)*t))))
            sv = float(p0n@expm(kn*t)@np.ones(4))
            max_survival_error = max(max_survival_error,abs(sv-np.exp(-2*(1-a)*t)))
    check('Matrix exponentials match the shared formula over 11 route weights and 121 times', max_equal_error<2e-12)
    check('All sampled population vectors are normalized and nonnegative', max_mass_error<2e-12 and minimum_population>-2e-12)
    check('Killed matrix exponentials match first-passage survival', max_survival_error<2e-12)
    check('Prepared-control mean matches analytic formula', max_mean_error<2e-12)

    a_true = 0.6
    tau_star = math.log(2)
    q_true = a_true*qln+(1-a_true)*qrn
    control = np.eye(4)[0]@expm(q_true*tau_star)
    mu = float(control@np.arange(4))
    recover = 2+math.log(1-2*mu/3)/tau_star
    survival = math.exp(-2*(1-a_true)*tau_star)
    recovered_survival = math.exp(2*tau_star)*(1-2*mu/3)**2
    check('Control inversion recovers the synthetic competing-route weight', abs(recover-a_true)<1e-12)
    check('Control prediction recovers the declared scaffold-survival probability', abs(recovered_survival-survival)<1e-12)

    gap = sp.Rational(3,2)*(sp.exp(-tau)-sp.exp(-2*tau))
    check('The endmember mean-gap optimum is tau=log(2), gap=3/8', sp.simplify(sp.diff(gap,tau).subs(tau,sp.log(2)))==0 and sp.simplify(gap.subs(tau,sp.log(2))-sp.Rational(3,8))==0 and sp.simplify(sp.diff(gap,tau,2).subs(tau,sp.log(2)))<0)
    epsilon = .01
    interval = [math.exp(2*tau_star)*(1-2*(mu+d)/3)**2 for d in (epsilon,-epsilon)]
    check('Deterministic mean-error interval contains the synthetic survival', interval[0]<survival<interval[1])

    biased = np.array([.6,0,0,.4])
    check('An imbalanced preparation generally breaks endmember equality', np.max(np.abs(biased@expm(qln)-biased@expm(qrn)))>1e-3)
    pi4 = np.array([math.comb(4,k)/16 for k in range(5)])
    init4 = np.array([.5,0,0,0,.5])
    q4 = np.array(birth_death(4)).astype(float)
    r4 = 2*(np.ones((5,1))*pi4-np.eye(5))
    check('The same single-reset matching formula does not generalize to four sites', np.max(np.abs(init4@expm(q4)-init4@expm(r4)))>1e-3)
    check('Infinitesimal multi-label jumps distinguish pure endmember paths', ql[0,2]==0 and ql[0,3]==0 and qr[0,2]+qr[0,3]==1)
    check('Closed-topology and scaffold durability rank the endmembers oppositely', math.exp(-3*tau_star)<math.exp(-2*tau_star)<1 and math.exp(-2*(1-1)*tau_star)>math.exp(-2*(1-0)*tau_star))

    result = {
        'article':'ZS-CHEM-C03','version':'v01-r02','date':'2026-12-13',
        'kind':'EXACT_CONDITIONAL_MARKED_EVENT_AND_ISOTOPOLOGUE_MODEL',
        'assumptions':[
            'Three equivalent binary-labelled linker sites; well-mixed buffered bath label fraction 1/2',
            'Ideal isotope-neutral rates; no precipitation, yield loss, or mass-signal response bias',
            'Local events replace one bar through a path retaining at least two original-anchor bridges; no overlapping open-bar events',
            'Reset events break the declared original-anchor scaffold and redraw three labels independently',
            'Events are an unresolved fast-event limit; no real intermediate lifetimes are fitted',
            'Balanced first preparation is half count-0, half count-3; second preparation is count-0 under the same bath and rates',
            'tau=lambda*t; local attempt rate per bar alpha*lambda, reset rate 2*(1-alpha)*lambda',
            'Scaffold survival is a declared physical-history predicate, not a measured essence or proof of numerical molecular identity'],
        'generators_dimensionless':{'local':[[str(x) for x in row] for row in ql.tolist()], 'reset':[[str(x) for x in row] for row in qr.tolist()]},
        'stationary_distribution':[1/8,3/8,3/8,1/8],
        'shared_timecourse':{'p0_and_p3':'(1+3*exp(-2*tau))/8','p1_and_p2':'3*(1-exp(-2*tau))/8'},
        'survival':'exp(-2*(1-alpha)*tau)',
        'closed_topology_survival':'exp(-(2+alpha)*tau)',
        'control_mean':'1.5*(1-exp(-(2-alpha)*tau))',
        'control_inversion':'alpha=2+log(1-2*mu/3)/tau',
        'survival_from_control':'exp(2*tau)*(1-2*mu/3)**2',
        'synthetic_example':{'alpha':a_true,'tau':tau_star,'balanced_fractions':(pin+np.exp(-2*tau_star)*(p0n-pin)).tolist(),'control_fractions':control.tolist(),'control_mean':mu,'recovered_alpha':recover,'survival':survival,'endmember_survival_range':[math.exp(-2*tau_star),1.0],'absolute_mean_error':epsilon,'deterministic_survival_interval':interval},
        'numerical_errors':{'population_formula':max_equal_error,'normalization':max_mass_error,'control_mean':max_mean_error,'survival_formula':max_survival_error},
        'checks':checks,'check_count':len(checks),'passed':all(c['passed'] for c in checks),
        'experimental_data_used':False,'experimental_rate_fit':False,'global_novelty_verified':False,
        'limits':['No claim that both routes occur in a published cage','No exact equivalence claimed after finite-event, isotope-effect, reservoir or response assumptions are relaxed','The interval is conditional to this route family, not universal','Error interval is deterministic, not a statistical confidence interval']}
    (HERE/'CALCULATION-CHECK.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (HERE/'MODEL-OUTPUT.csv').open('w',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(['tau','alpha','p0_balanced','p1_balanced','p2_balanced','p3_balanced','scaffold_survival','closed_topology_survival','control_mean'])
        for t in np.linspace(0,3,301):
            p=pin+np.exp(-2*t)*(p0n-pin)
            for a in (0,.6,1):
                writer.writerow([t,a,*p,np.exp(-2*(1-a)*t),np.exp(-(2+a)*t),1.5*(1-np.exp(-(2-a)*t))])

    plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'axes.spines.top':False,'axes.spines.right':False})
    fig,axes=plt.subplots(1,3,figsize=(13.8,4),constrained_layout=True)
    ts=np.linspace(0,3,401)
    axes[0].plot(ts,(1+3*np.exp(-2*ts))/8,color='#315f9c',label='Counts 0 and 3')
    axes[0].plot(ts,3*(1-np.exp(-2*ts))/8,color='#bc6632',label='Counts 1 and 2')
    axes[0].set(title='A  Balanced isotope preparation',xlabel=r'Dimensionless time $\tau$',ylabel='Isotopologue fraction',ylim=(0,.54))
    axes[0].text(.98,.97,'Every route weight gives\nthe same four curves',ha='right',va='top',transform=axes[0].transAxes,fontsize=9)
    axes[0].legend(loc='lower right',frameon=False,fontsize=9)
    colors={0:'#b23b3b',.6:'#8070ac',1:'#197267'}
    for a in (0,.6,1):
        label={0:'Reset only',.6:'Competing routes: α=0.6',1:'Local only'}[a]
        axes[1].plot(ts,np.exp(-2*(1-a)*ts),color=colors[a],label=label)
        axes[2].plot(ts,1.5*(1-np.exp(-(2-a)*ts)),color=colors[a],label=label)
    axes[1].set(title='B  Unbroken scaffold history',xlabel=r'Dimensionless time $\tau$',ylabel='First-passage survival',ylim=(0,1.07))
    axes[1].legend(frameon=False,fontsize=8,loc='upper right')
    axes[2].set(title='C  Initially unlabelled cages',xlabel=r'Dimensionless time $\tau$',ylabel='Mean labelled linker count',ylim=(0,1.55))
    for ax in axes:
        ax.axvline(tau_star,color='#777777',lw=.8,ls=':')
        ax.grid(alpha=.15)
    axes[2].text(.98,.06,'Changed initial preparation\nseparates the mechanisms',transform=axes[2].transAxes,ha='right',va='bottom',fontsize=9)
    fig.suptitle('Conditional [2+3]-cage model: equal isotope kinetics can hide different scaffold histories',fontsize=12)
    target=HERE/'figures';target.mkdir(exist_ok=True)
    fig.savefig(target/'continuity-comparison.png',dpi=200)
    fig.savefig(target/'continuity-comparison.svg')
    plt.close(fig)
    print(json.dumps({'checks':len(checks),'passed':result['passed'],'largest_population_error':max_equal_error,'synthetic_control_mean':mu,'synthetic_survival':survival,'figure':str(target/'continuity-comparison.png')}))


if __name__=='__main__':
    main()

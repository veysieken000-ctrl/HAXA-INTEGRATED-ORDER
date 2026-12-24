"""Conditional scale and algebra checks; no astrophysical data fitting or field simulation."""
from pathlib import Path
import json,math
import sympy as s
c=299792458.0;h=6.62607015e-34;hbar=h/(2*math.pi);kb=1.380649e-23;ev=1.602176634e-19
gm_sun=1.3271244e20
au=149597870700.0;mpc=1e6*(648000/math.pi)*au
H0=70.0*1000/mpc
alpha=0.1;spin=0.9;azimuthal_m=1
rows=[]
for solar_masses in [10.0,1e8]:
 gm=solar_masses*gm_sun
 temp=hbar*c**3/(8*math.pi*kb*gm)
 energy=alpha*hbar*c**3/(gm*ev)
 omega_mass=energy*ev/hbar
 omega_h=spin*c**3/(2*gm*(1+math.sqrt(1-spin**2)))
 # n=2 hydrogenic leading real frequency, a weak-coupling illustrative mode.
 omega_bound=omega_mass*(1-alpha**2/8)
 lifetime=1.159e67*solar_masses**3
 rows.append({'solar_masses':solar_masses,'hawking_temperature_K':temp,'page_photon_graviton_lifetime_years':lifetime,'boson_rest_energy_eV_at_alpha_0p1':energy,'hbar_H0_eV':hbar*H0/ev,'mass_frequency_over_H0':omega_mass/H0,'omega_mass_per_s':omega_mass,'omega_bound_per_s':omega_bound,'Omega_H_per_s':omega_h,'mode_satisfies_0_lt_omega_lt_mOmega':0<omega_bound<azimuthal_m*omega_h,'bound_omega_below_rest_frequency':omega_bound<omega_mass,'chosen_CMB_benchmark_K':2.725,'colder_than_CMB_benchmark':temp<2.725,'empty_space_mass_fraction_over_1e10_years_linear':1e10/(3*lifetime)})
B,C,b,R,K,V=s.symbols('rho_B rho_chi rho_b rho_r K V',nonnegative=True)
rho=B+C+b+R+K+V;p=R/3+K-V
acc=s.expand(rho+3*p)
acc_expected=B+C+b+2*R+4*K-2*V
I,Qc,Qp,Qr,H=s.symbols('I Q_chi Q_phi Q_r H')
rates=[-3*H*B+I-Qc-Qp-Qr,-3*H*C+Qc,-3*H*b-I,-4*H*R+Qr,-3*H*(2*K)+Qp]
exchange_residual=s.expand(sum(rates)+3*H*(rho+p))
v,ddot,Vprime,J=s.symbols('v ddot Vprime J')
scalar_balance=s.expand(v*(ddot+Vprime)+3*H*v**2)
source_residual=s.expand(scalar_balance.subs(ddot,J-3*H*v-Vprime)-J*v)
A,mu,theta=s.symbols('A mu theta',positive=True)
harmonic_difference=s.integrate(A**2*mu**2*(s.sin(theta)**2-s.cos(theta)**2)/2,(theta,0,2*s.pi))/(2*s.pi)
checks={'acceleration_identity':s.simplify(acc-acc_expected)==0,'total_continuity_exchange_cancels':exchange_residual==0,'regular_scalar_source_Q_equals_J_dotphi':source_residual==0,'finite_source_Q_zero_at_rest':(J*v).subs(v,0)==0,'zero_V_nonnegative_components_do_not_accelerate':s.expand(acc.subs(V,0))==B+C+b+2*R+4*K,'all_example_superradiant_inequalities':all(x['mode_satisfies_0_lt_omega_lt_mOmega'] and x['bound_omega_below_rest_frequency'] for x in rows),'harmonic_cycle_kinetic_equals_quadratic_potential':s.simplify(harmonic_difference)==0,'all_example_holes_colder_than_CMB_benchmark':all(x['colder_than_CMB_benchmark'] for x in rows)}
report={'scope':'Conditional identities and illustrative scale substitutions, not a dynamical black-hole solution or empirical validation','inputs':{'nominal_solar_GM_m3_s2':gm_sun,'H0_km_s_Mpc':70,'H0_role':'chosen late-time comparison scale; no parameter estimation','alpha':alpha,'spin':spin,'azimuthal_integer':azimuthal_m,'hydrogenic_principal_n':2,'particle_rest_energy_is_energy_not_a_deduction_from_ontology':True,'temperature_scope':'Schwarzschild a=0 comparison; the superradiance column separately assumes spin=0.9, not the same rotating temperature', 'page_lifetime_scope':'Isolated neutral nonrotating hole, essentially photon and graviton emission; not a universal all-species lifetime','superradiance_scope':'Necessary mode/binding inequalities with leading weak-coupling frequency; no growth-time, saturation, self-interaction or population calculation'},'rows':rows,'algebra':{'rho_plus_3p':str(acc),'total_continuity_residual':str(exchange_residual),'scalar_source_residual':str(source_residual),'harmonic_average_K_minus_Vquadratic':str(harmonic_difference)},'checks':checks,'all_checks_passed':all(checks.values()),'unresolved':['Existence, mass, stability and interactions of candidate dark boson','Accretion spin-up history and cloud growth/saturation/escape','Cosmological abundance and structure formation','A local covariant source generating potential-dominated dark energy from the proposed cycle','Interior conversion and material return in the stronger founder hypothesis']}
assert report['all_checks_passed'],report
Path(__file__).with_name('RETURN-CHANNEL-CHECKS.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'rows':rows,'checks':checks},ensure_ascii=False,indent=2))

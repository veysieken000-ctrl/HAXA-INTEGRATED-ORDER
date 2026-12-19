# Ecological Thresholds and Recovery: Distinguishing Slow Recovery from Regime Change in Shallow Lakes

**Veysi yê MALA SAF**  
[ORCID 0009-0000-8560-6826](https://orcid.org/0009-0000-8560-6826)

## Abstract

A shallow lake can remain turbid after a reduction in its external phosphorus load because ecological recovery takes time or because feedback maintains a different regime. I derive a test for one bounded single-equilibrium model using two recovery histories under common stationary forcing. A predeclared evaluation horizon, an independently supported upper bound on the relaxation time and a bound on measurement error determine how far apart the two histories may remain. An observed separation above that ceiling rejects the specified model under its stated conditions. The test calls for separate evidence to distinguish state-dependent feedback from unmatched forcing, spatial differences and unmeasured slow processes.

**Keywords** shallow lakes, eutrophication, phosphorus, ecological recovery, hysteresis, alternative stable states

## 1. Research question and method

After nutrient inputs fall, when does a persistent difference between recovery histories exceed what a slow return to a common equilibrium can explain? I formulate this question for the water column, active sediment and aquatic biota of a shallow lake. The study concerns a measurable lake response under matched environmental conditions. Its contribution is a bound on the difference between paired histories and the conditions under which that bound can be interpreted.

Hebûn defines the system boundary and the relations within it. External inputs cross the lake boundary, while phosphorus release from the active sediment transfers material between components of the lake. Zanabûn connects proposed mechanisms to observations at appropriate temporal and spatial scales. Rasterast compares the predictions of competing explanations with measurements and specifies what evidence would invalidate an inference.

## 2. Lake processes and competing explanations

External phosphorus loading is the mass of phosphorus entering the lake per unit time from sources such as inflows, runoff and wastewater. Internal loading is a flux from lake sediment to the overlying water. Sediment accumulated under past conditions can continue to supply phosphorus after external inputs decline. A lake can therefore retain elevated in-lake phosphorus and turbidity for years while approaching one long-run state. Seasonal changes in water exchange, lake level and benthic release can alter the apparent rate of recovery (Jeppesen et al., 2005).

Feedback offers a separate explanation. Turbidity reduces the light available to submerged vegetation, while vegetation may stabilize sediment and help maintain clearer water. Resuspension by wind and bottom-feeding fish can maintain poor light conditions even after phytoplankton declines. Under suitable conditions, reinforcing feedback can permit persistence in two distinct regimes under comparable external forcing. Genuine alternative stable states imply sustained responses with local stability under the same forcing. Distinct initial conditions alone also produce different transient trajectories. A time lag between the decline and recovery of vegetation at the same observed phosphorus concentration is therefore ambiguous unless the relevant environmental and biological conditions are examined (Ibelings et al., 2007; Hilt et al., 2018).

Finite-rate forcing can produce a loop in a single-stable-state model (Goldsztein et al., 1997). Long-lived transients are also plausible in shallow floodplain lakes (van Geest et al., 2007). Exponential convergence between trajectories is a standard method for analyzing contracting systems (Lohmiller & Slotine, 1998).

## 3. Separation bound for a common equilibrium

Let $x_A(t)$ and $x_B(t)$ be the true values of the same scalar indicator for two comparable recovery histories. The histories have different starting states and share stationary forcing over the interval $[0,T]$. The working hypothesis assumes that both obey the same first-order relaxation law, with a common equilibrium $x_*$, a common effective relaxation time $\tau$, and $0<\tau\leq\tau_{\max}$:

$$
\frac{dx_i}{dt}=-\frac{x_i-x_*}{\tau}, \qquad i\in\{A,B\}.
$$

Subtracting the two equations cancels $x_*$. Thus the separation contracts exponentially:

$$
|x_A(T)-x_B(T)|=|x_A(0)-x_B(0)|e^{-T/\tau}
\leq |x_A(0)-x_B(0)|e^{-T/\tau_{\max}}.
$$

Write $y_i(t)=x_i(t)+\eta_i(t)$ for each measured value and assume $|\eta_i(t)|\leq \varepsilon$, with $\varepsilon$ expressed in the units of $x_i$. Define $D_0=|y_A(0)-y_B(0)|$ and $D_T=|y_A(T)-y_B(T)|$. At time zero, the true gap is at most $D_0+2\varepsilon$. At time $T$, the measured gap is at most the true gap plus $2\varepsilon$. The result is

$$
D_T\leq (D_0+2\varepsilon)e^{-T/\tau_{\max}}+2\varepsilon.
$$

The ceiling assumes common scalar dynamics. Applying the same upper limit to two different relaxation times does not give this bound because their distances to equilibrium may shrink at different rates. An unobserved state can also make the measured gap grow temporarily despite convergence to a single equilibrium. For example, take $x'=-x+y$ and $y'=-y$, with initial differences $\Delta x(0)=0$ and $\Delta y(0)=1$. The observed difference is $\Delta x(t)=te^{-t}$. The two trajectories converge to $(0,0)$ even though the measured gap initially grows. In a lake, equal initial turbidity can conceal different sediment phosphorus stocks or macrophyte cover.

The upper limit $\tau_{\max}$ requires independent support in comparable conditions. Estimating it from the same endpoint used to test the ceiling discards that independence. A hard error bound yields a deterministic statement. If errors are described probabilistically, the substitutions for $\varepsilon$ and $\tau_{\max}$ must use uncertainty bounds suited to the joint decision. The ceiling $2\varepsilon$ remains even for a long horizon, so the design must resolve differences on the scale of interest.

For the sensitivity model $d'=-d/\tau+u(t)$ with independently bounded $|u(t)|\leq\kappa$, the ceiling gains the term $\kappa\tau_{\max}(1-e^{-T/\tau_{\max}})$. The forcing contribution is bounded by $\kappa\int_0^T e^{-(T-s)/\tau_{\max}}\,ds$ because the exponential kernel increases with $\tau$.

## 4. Worked example and empirical baselines

Use a dimensionless indicator with $D_0=0.40$, per-reading error bound $\varepsilon=0.02$ and independent $\tau_{\max}=5$ days. At day 10 the ceiling is 0.09955. A gap of 0.08 is compatible and 0.16 exceeds it. At day 20 the ceiling is 0.04806. A measured gap of 0.038 is below the 0.04 error floor. In a sensitivity calculation, a known additive driving-rate mismatch bounded at 0.01 per day adds 0.04323 at day 10 and raises the ceiling to 0.14278. The addition follows by integrating the exponentially discounted mismatch.

The comparison model $x'=0.2x(1-x^2)$ has dimensionless stable states $-1$ and $1$, with time in days. Starting at $-0.2$ and $0.2$ under identical conditions yields a gap of 1.66691 at day 10. These examples illustrate model behavior without fitted lake parameters.

Jeppesen et al. (2005) analyzed 35 long-term case studies covering shallow and deep lakes. They reported that internal loading delayed the response and that in-lake total phosphorus approached a new equilibrium after about 10–15 years in most cases. That final adjustment interval depends on the indicator and the criterion used by the study. It cannot be inserted directly as a universal upper limit for an exponential relaxation time.

Ibelings et al. (2007) reported that macrophytes disappeared from Lake Veluwe at in-lake total phosphorus above 0.20 mg/L and returned below 0.10 mg/L. They attributed much of the hysteresis during recovery to non-algal light attenuation associated with sediment resuspension. The field record supports this mechanism as an explanation but leaves the causal comparison constrained by the history of the lake. Hilt et al. (2018) examined 49 restored north-temperate shallow lakes and found that spring clarity and summer turbidity could coexist during recovery under reduced external nutrient loading. The seasonal pattern makes fixed sampling windows essential when comparing histories.

For a descriptive comparison, I transcribed monthly mean Secchi depths in Appendix A of Cruikshank (1988) for the two basins of Canadian Lake 226. During fertilization, the northeast received carbon, nitrogen and phosphorus, while the southwest received carbon and nitrogen (Havens et al., 2014). I paired July–September means by year and calendar month with equal weight. The mean absolute gap was 1.36 m across 21 pairs from 1974–1980 and 0.40 m across 9 pairs from 1981, 1982 and 1984. The signed northeast-minus-southwest mean changed from −1.32 m to −0.29 m. Appendix A omits 1983 and the calculation leaves it unfilled.

Lake 226 is a deeper external comparison. The basins differ in depth and natural inputs, and both changed from aluminum to plastic Secchi disks in 1981. The narrowing gap is a descriptive recovery indicator. Monthly values are repeated observations of two basins. These records lack the independent error and relaxation bounds required for a model test.

## 5. Field test and prospective validation

Define the lake unit, indicator, forcing variables, season, aggregation method, comparison horizon and error budget before evaluating the endpoint. Measure external phosphorus load from flow and concentration. Record temperature, water level, residence time and wind exposure. Use sediment phosphorus flux, chlorophyll-a, suspended solids, light penetration and macrophyte cover to examine the mechanisms behind the focal indicator. When multiple stations belong to one lake or experimental unit, use them to characterize spatial variation. Independent replication requires separate experimental units or independent lake histories.

Support the relaxation bound with calibration data from comparable sites, periods or controlled perturbations. Apply the rule first to held-out single-recovery trajectories and then to paired contrasting histories. Retain an observational comparison as inconclusive when common forcing cannot be established. A ceiling exceedance under the specified assumptions motivates a direct comparison with models for delayed nutrient release, unequal dynamics, seasonal forcing and history-dependent feedback. Evidence for alternative stable states would include repeated persistence under the same forcing and a return of each state after small perturbations, evaluated over a horizon suited to the relevant slow processes.

## 6. Conclusion

The paired-history ceiling gives a measurable consequence of a bounded common-equilibrium model. Its force comes from external support for the relaxation bound, comparable lake histories and a predeclared decision horizon. A gap above the ceiling challenges the specified dynamics. An ecological regime claim requires independent evidence that explains the persistence and identifies the feedback that maintains it.

## References

- Hilt, S., et al. (2018). Response of submerged macrophyte communities to external and internal restoration measures in north temperate shallow lakes. *Frontiers in Plant Science*, 9, 194. [DOI](https://doi.org/10.3389/fpls.2018.00194)
- Ibelings, B. W., Portielje, R., Lammens, E. H. R. R., Noordhuis, R., van den Berg, M. S., Joosse, W., & Meijer, M. L. (2007). Resilience of alternative stable states during the recovery of shallow lakes from eutrophication: Lake Veluwe as a case study. *Ecosystems*, 10, 4–16. [DOI](https://doi.org/10.1007/s10021-006-9009-4)
- Jeppesen, E., et al. (2005). Lake responses to reduced nutrient loading: An analysis of contemporary long-term data from 35 case studies. *Freshwater Biology*, 50, 1747–1771. [DOI](https://doi.org/10.1111/j.1365-2427.2005.01415.x)

- Goldsztein, G. H., Broner, F., & Strogatz, S. H. (1997). Dynamical hysteresis without static hysteresis: Scaling laws and asymptotic expansions. SIAM Journal on Applied Mathematics, 57, 1163–1187. [DOI](https://doi.org/10.1137/S0036139995290733)
- Lohmiller, W., & Slotine, J.-J. E. (1998). On contraction analysis for non-linear systems. Automatica, 34, 683–696. [DOI](https://doi.org/10.1016/S0005-1098(98)00019-3)
- van Geest, G. J., et al. (2007). Long transients near the ghost of a stable state in eutrophic shallow lakes with fluctuating water levels. Ecosystems, 10. [DOI](https://doi.org/10.1007/s10021-006-9000-0)

- Cruikshank, D. R. (1988). Effects of nutrient and acid additions on Secchi depth at the Experimental Lakes Area, 1969–1986. Canadian Technical Report of Fisheries and Aquatic Sciences 1597, Appendix A. [Report](https://publications.gc.ca/collections/collection_2014/mpo-dfo/Fs97-6-1597-eng.pdf#page=23)
- Havens, S., Rennie, M., Blanchfield, P., Paterson, M., & Higgins, S. (2014). Evaluation of eutrophication and water level drawdown on Lake Whitefish (Coregonus clupeaformis) productivity: Fish habitat assessment. Canadian Technical Report of Fisheries and Aquatic Sciences 3110. [Report](https://publications.gc.ca/collections/collection_2014/mpo-dfo/Fs97-6-3110-eng.pdf#page=10)

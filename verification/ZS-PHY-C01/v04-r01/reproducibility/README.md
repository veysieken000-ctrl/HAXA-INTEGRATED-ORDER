# Reproduction of conditional calculations

Python 3, NumPy, SciPy, SymPy and Matplotlib are required. From this directory run `python3 CALCULATION.py` and `python3 check_trace.py`.

The first command reruns the 36 inherited symbolic/numerical checks: Z/X states, Coulomb example, photon energy, conditional GR/FLRW transfer and Newtonian tidal scaling. Historical result metadata identifies the inherited v01-r03 calculation. The calculations and input parameters are retained in v02-r01; these records do not claim that an earlier paper version has become a new publication.

The second command reproduces the 13 checks for v02-r01 section 9.1: 1,100 rational parameter choices, 610 observed classes, 3,300 separate continuous-time Markov matrix-exponential comparisons and 1,092 IID binned outcome sequences. It writes TRACE-MODEL-CHECK.json beside the script. Counts illustrate the stated proofs; they are not the proofs for all real parameters.

Both commands write results in this directory. These are synthetic model calculations, not measured data or an independent external review. Fluorescence lifetime/yield equations are established results attributed to So and Dong (2002); detection efficiency is separately attributed to Eisaman et al. (2011). No claim of priority or demonstrated method superiority is made. The source Markdown and translated figures carry the assumptions and interpretive limits.

## Version v04-r01

DOI: https://doi.org/10.5281/zenodo.25613945

Run `python3 return_channel_checks.py` for the eight conditional scale/algebra checks added in sections 11.10–11.13. The selected examples use black-hole masses 10 and 10^8 solar masses, alpha=0.1 and spin=0.9 for the superradiant-field comparison. Using one alpha at two black-hole masses selects two candidate boson masses. The Hawking-temperature column separately uses nonrotating holes. These checks do not simulate a growing boson cloud or cosmological evolution, and do not establish a complete origin of dark matter or dark energy. `RETURN-CHANNEL-CHECKS.json` records the assumptions, selected scales, residual identities and unresolved physical tasks.

Inherited scripts and their historical result metadata are preserved so the unchanged earlier calculations remain reproducible. NumPy, SciPy, SymPy and Matplotlib are required; the calculations use no external datasets or network requests.

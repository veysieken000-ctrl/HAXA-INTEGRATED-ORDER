# Lake 226 Secchi transparency comparison

The CSV transcribes July, August and September monthly mean Secchi depths for the northeast and southwest basins from Appendix A, printed page 18 (PDF page 23), in [Cruikshank (1988), Canadian Technical Report of Fisheries and Aquatic Sciences 1597](https://publications.gc.ca/collections/collection_2014/mpo-dfo/Fs97-6-1597-eng.pdf#page=23). Compare the facsimile when checking the CSV, since automatic extraction sometimes misaligns columns elsewhere in the report.

The first full post-partition fertilization summer was 1974, and the last fertilization summer was 1980. The first recovery interval is 1981–1984, while the curtain was still present. Appendix A gives no 1983 column for these basins, leaving 1981, 1982 and 1984 as the three observed recovery summers. No values were imputed. The configured external additions were C+N+P in the northeast and C+N in the southwest during 1973–1980. The northeast phosphorus addition was 0.34 g P m⁻² yr⁻¹. The experiment stopped additions in 1980 and the curtain stayed in place through July 1985, with leakage in 1977, 1978 and 1980. See the Experimental manipulations section of [Havens et al. (2014)](https://publications.gc.ca/collections/collection_2014/mpo-dfo/Fs97-6-3110-eng.pdf#page=10).

Run `python data/lake_226_secchi.py` from the parent directory or execute the script directly with Python 3.10 or later. Each published basin-year-month mean gets equal weight. The signed difference is northeast minus southwest for each pair, and the mean absolute difference applies the absolute value before averaging.

| Interval | Paired months | Northeast mean (m) | Southwest mean (m) | Signed difference (m) | Mean absolute paired difference (m) |
|---|---:|---:|---:|---:|---:|
| Fertilization, 1974–1980 | 21 | 1.64 | 2.96 | −1.32 | 1.36 |
| Recovery, 1981, 1982, 1984 | 9 | 3.34 | 3.63 | −0.29 | 0.40 |

The contrast is descriptive. The basins are different units, and the absence of experimental additions did not align their natural phosphorus loads, depth, water exchange or other conditions. The Secchi disk design's material changed from aluminum to high-density plastic for the 1981 season. Year-month pairs share the instrument era, which cannot establish equality of measurement error across basins or time. The data do not identify a lake relaxation time or establish an equilibrium. Calendar-month means do not provide independent replicates.

## Shallow-lake comparison

In Veluwe, [Smits & van Beek (2013)](https://doi.org/10.1371/journal.pone.0068104) report that external phosphorus loading fell from 3 to 1–1.5 g P m⁻² yr⁻¹ from February 1979. Winter flushing reduced the reported dissolved-compound residence time from 0.35 to 0.15 years. Additional summer flushing later reduced the summer value from 0.50 to 0.25 years. Their reported reappearance of submerged macrophytes as of 1985 describes a separate endpoint from lake-wide sustained clear water. [Ibelings et al. (2007)](https://doi.org/10.1007/s10021-006-9009-4) report that macrophyte dominance disappeared at water-column total phosphorus greater than 0.20 mg L⁻¹ and returned below 0.10 mg L⁻¹. These are observed concentrations under different historical conditions. The field study implicates sediment resuspension in the delay and explains why it could not formally establish cause and effect from its field data alone. Lake 226 is a deeper external comparison, with basin maximum depths of 14.7 and 11.6 m. Its measured change cannot be used as a calibration of Veluwe's recovery time.

# Approving a Claim and Its Transmission Path: Source, Record and Code Errors

Veysi yê MALA SAF

## Abstract

A correct conclusion can be reached through a defective path, and an accurate transmission can preserve a false report. I distinguish a claim’s correspondence with an event, the fidelity of its transmission, and the grounds for accepting it. A fixed-code binary model separates source, channel and decoding deviations. Eight of its sixteen assignments have correct outputs, including six in which two deviations cancel. A single intermediate value leaves fidelity unresolved even when both endpoints are given. Matching both boundaries of one attempt, or independently establishing the result of comparing them, identifies the channel deviation under the stated recording premises. When boundary records may err, the channel is identified exactly when all compatible recording errors have the same parity. An uncertain event reference can leave source and endpoint accuracy open while a warranted channel comparison still settles fidelity. I also derive sharp bounds on defect detection when component references are missing in a proposed review comparison.

**Keywords** testimony, provenance, transmission fidelity, recording parity, epistemic luck, Zanabûn, Rasterast.

## 1. Research question and scope

When an evaluator accepts a claim received through a sequence of records, which part of the sequence has the evidence settled? The recipient’s assertion can be compared with the event, the received sign with what was sent, and the recipient’s interpretation with the code. Each comparison resolves a distinct question. Evidence of faithful transfer can be sound even when the conveyed claim requires correction.

The unit of analysis is a claim about a specified feature of an event. I fix its referent, time, scope, reporting convention and source version. A message can express several claims, and several messages can carry the same claim. A retry adds a new attempt. Counts of files or recipients therefore answer different questions from counts of assessed claims or matched transfers. The model concerns one binary feature and deterministic inversions. Recording and event-reference errors are then introduced separately.

Shannon’s engineering problem concerns recovery of the selected message. That problem motivates comparing what was sent with what was received while leaving the factual status of the report to separate inquiry (Shannon, 1948, introduction). In Gettier’s first case, Smith reaches a true conclusion through a route that fails to connect him with what makes it true. The binary model isolates a specific route to a correct endpoint through compensating errors. Judging whether the agent knows the outcome also requires evaluation of the agent’s grounds (Gettier, 1963, pp. 121–122).

## 2. Claim and evidence architecture

In Hebûn, the referent has its own constitution and relations. The record concerns a selected feature of that referent under declared conditions. The event, the report describing it and the code used to communicate the report each have a distinct role. A statement about whether a door was open refers to the event. A bit expresses that statement through a convention. Signal uncertainty is a statistical property relative to the specified distribution. Equal uncertainty can accompany unequal factual fit.

In Zanabûn, knowing begins with the knower’s orientation towards a determinate object. The **second knower** names the established truth counterpart of the outcome of this orientation and the acceptance grounded in it. The **evaluating knower**, *Zanayê Nirxîner*, is a person who can examine the grounds, withhold assent or revise a conclusion. The evidential contribution of a person’s additional judgment depends on the person’s access and means of comparison. Two readers who rely on the same erroneous capture or reversed interpretation can agree while inheriting one defect. One suitable comparison can resolve a question that several repetitions leave open (H02 v13-r01, §§3.2, 8–9; A06 v11-r01, §§2.1–2.3).

The five functions of Rasterast give this distinction a working form. **Xwendin** reads the claim with its referent, scope and code. **Şopandin** traces the source, boundary records, transformations and dependencies. **Rexne** tests relevant compatible counterexamples. **Nirxandin** compares the claim or its path with evidence suited to the target. **Sererastkirin** records the warranted correction and revisits judgments that depended on the affected step. This procedure gives separate places to a claim’s factual fit, the fidelity of its transfer and the evaluator’s warrant. Evidence acquired later can establish the claim on a new basis while preserving the earlier error for examination (Zanistarast Synthesis, §§5–6; H03 v14-r01, §§5–6, 9.1).

## 3. Fixed-code model and identification

Let $X$ be the binary event feature, $R$ the source report, $Y$ the received sign and $P$ the value asserted by the recipient. Bit 0 signifies state 0 and bit 1 signifies state 1 under the fixed code. The source, channel and decoding indicators $s,c,d$ equal 1 when the applicable stage inverts its input and 0 when it conforms. With $\oplus$ denoting exclusive or,

$$
R=X\oplus s,\qquad Y=R\oplus c,\qquad P=Y\oplus d.
$$

Substitution gives $P=X\oplus s\oplus c\oplus d$. Thus $P=X$ exactly when $s\oplus c\oplus d=0$. For each value of $X$, four deviation patterns give correspondence. One has no deviation and three have two deviations. Across the sixteen assignments, eight outputs fit the event. Two follow a conforming path and six arise by cancellation. The remaining eight mismatch the event. These counts describe possible histories. Estimating probabilities requires a distribution over those histories.

Suppose a door is open, so $X=1$. A source reports $R=0$, a faithful transfer delivers $Y=0$, and a reversed interpretation yields $P=1$. This path has the same endpoints as $X=R=Y=P=1$. The first has $s=d=1$ and $c=0$. The second conforms at every stage. A different assessment could establish that $R=0$ was carried faithfully while leaving whether the door was open unresolved. Given the applicable reference, code and intermediate values, the comparisons for locating deviations are

$$
s=R\oplus X,\qquad c=Y\oplus R,\qquad d=P\oplus Y.
$$

With $X$ and $P$ fixed, each choice of $(R,Y)$ determines one compatible history. There are four histories without intermediate evidence. Observing $R$ alone leaves two values of $Y$ and two values of $c$. Observing $Y$ alone leaves the analogous ambiguity in $R$. This holds when the endpoints agree and when they disagree. Matching both boundary values leaves one history and identifies all three deviations. Among subsets of the two raw boundary values, the matched pair is necessary and sufficient for identifying $c$ under these unrestricted premises.

A warranted direct comparison $M=R\oplus Y$ is also sufficient for $c$. It leaves two histories with the endpoints fixed, because switching both unobserved boundary bits preserves $M$. It settles the transfer while leaving the separate source and decoding deviations open.

Boundary records must concern the same attempt. Consider faithful attempts $(X,R,Y,P)=(1,0,0,1)$ and $(1,1,1,1)$. Combining the sent value from the former with the received value from the latter produces an apparent mismatch. A repeat inspection of that pairing can preserve the mistake. Where a report was deliberately expressed in an equivalent representation, comparison requires the agreed common code. An evidence-based correction is a separate act supported and recorded in its own right.

## 4. Recording error and uncertain references

Let $\widetilde R=R\oplus a$ and $\widetilde Y=Y\oplus b$ be values in the two observations, with $a$ and $b$ denoting recording deviations. The observed difference is

$$
\Delta=\widetilde R\oplus\widetilde Y=c\oplus a\oplus b.
$$

For a nonempty set of histories compatible with the observations and declared premises, let $B$ contain the possible recording-error parities $a\oplus b$. The compatible channel states are exactly $\{\Delta\oplus q:q\in B\}$. Exclusive or with a fixed bit is a bijection. Thus the evidence identifies $c$ exactly when $B$ contains one parity. Under accurate recording at both boundaries, $B=\{0\}$ and $c=\Delta$. Known odd recording parity gives $c=\Delta\oplus 1$. Equal recording deviations also give even parity. They cancel in the comparison while the accuracy of the individual values remains open.

With unrestricted stage deviations, each feasible pair $(a,b)$ gives underlying $R=\widetilde R\oplus a$ and $Y=\widetilde Y\oplus b$. The fixed-code equations supply $s,c,d$ for fixed endpoints. For instance, recorded $(1,1)$ is compatible with an actual faithful pair $(1,1)$ and recording errors $(0,0)$. It is also compatible with an inverted pair $(1,0)$ and recording errors $(0,1)$. Additional evidence can constrain which parities remain admissible. A reported comparison $m=c\oplus e$ with its own unrestricted error $e$ leaves both channel values possible. An empty compatible set calls for examination of the premises and observations before a component verdict is made.

Event-reference uncertainty reaches different parts of the sequence. Let the reviewer’s event reference be $\widehat X=X\oplus u$. Under accurate intermediate observation, matched attempts and fixed code,

$$
R\oplus\widehat X=s\oplus u,\qquad
P\oplus\widehat X=s\oplus c\oplus d\oplus u,\qquad
Y\oplus R=c.
$$

An unknown $u$ can conceal or simulate source error and alter apparent endpoint correspondence. The channel comparison is independent of $u$. Uncertainty about which code applies likewise leaves the meaning of a received sign open even where the sameness of the signs has been established. Each verdict extends only to the question its evidence supports.

## 5. Review protocol and finite checks

A review can identify the claim and its event reference, the attempt and applicable convention, the evidence for any recorded boundary comparison and the scope of acceptance. Provenance accounts, such as the W3C relations among entities, activities and agents, help describe what produced a record. The accuracy of a recorded observation remains a question of substantive evidence (Moreau & Missier, 2013, §§2, 5). Saltzer, Reed and Clark (1984) provide a precedent for distinguishing an assessment across an entire path from one limited to an intermediate span. Here the local comparison is confined to the hypothetical sent and received observations.

The test spaces are finite. Enumeration of the two values of $X$ and the three binary deviation indicators gives sixteen assignments and the endpoint counts above. With the endpoints fixed, the feasible evidence classes formed by neither intermediate value, $R$ alone, $Y$ alone, both values and $M$ alone have respectively four, two, two, one and two histories per feasible observation. Allowing both recording bits gives sixty-four histories over six binary variables. Allowing an uncertain reference instead gives thirty-two histories over five. The direct-comparison example uses the four compatible pairs of channel value and possible comparison error. The wrong-pairing case is a separate failure of the same-attempt premise. These counts concern the declared model, without frequency estimates.

A proposed review study can preserve separate decisions about the claim and about each stage. It could compare one review, two evaluators with shared material, and a further procedure with access suited to the specified error. Let $S$ be the in-scope claims with determinate reference status at a specified horizon, $F$ the false claims in $S$ and $A$ the accepted claims in $S$. The fractions

$$
\frac{|F\cap A|}{|F|}\qquad\text{and}\qquad \frac{|F\cap A|}{|A|}
$$

measure accepted false claims among reference-confirmed false claims and false claims among assessed acceptances, respectively. Each requires a positive denominator. Claims with an unresolved reference are counted separately. An unresolved decision about a claim of determinate reference status remains in $S$ and, if false, in $F$. Coverage, unresolved cases, time and cost can further distinguish two procedures. Shared sources and repeated assessors create dependencies that the design must record.

For a specified path component, suppose flags are observed for all eligible attempts. Let $D>0$ be the count of reference-confirmed defects and $T$ the count flagged among them. Among attempts with unknown component status, let $U_1$ be flagged and $U_0$ unflagged. With no further restrictions on their statuses, the full-set detection fraction $r$ has sharp bounds

$$
\frac{T}{D+U_0}\leq r\leq\frac{T+U_1}{D+U_1}.
$$

An additional flagged defect raises or preserves the ratio, while an additional unflagged defect lowers or preserves it. Assigning all unflagged unknown cases to the defective class and all flagged unknown cases to the conforming class attains the lower endpoint. Reversing these assignments attains the upper endpoint. With $D=4$, $T=3$, $U_1=2$ and $U_0=4$, the assessed subset yields $3/4$ and the attained full-set extremes are $3/8$ and $5/6$. Other feasible rates depend on the integer completions. When $D=0$, possible zero denominators require separate treatment. The formula has been checked over 972 parameter tuples and 11,907 count completions in the stated finite enumeration.

The executable companion `L2-ENF-v08-r01-checks.py` also checks 240 fixed-endpoint groups across 15 nonempty recording-error profiles. In the enumerated model it finds eight ordered pairings of boundaries from distinct faithful attempts with the same endpoints that all give a spurious mismatch. The illustrative bound case has 15 count completions and 13 distinct attainable rational rates. These results are limited to the stated finite sets.

## 6. Limits and implications

The derivations concern one stipulated feature, deterministic binary inversions, a specified code and evidence about the declared comparisons. Arbitrary noise, deletion and semantic ambiguity need different models. An assessment of real review performance would require a defined assignment unit and common follow-up period, comparable evidence and resources, and justified component references. The study proposal supplies outcomes for such a comparison. The enumerations and pilot illustration are constructed results.

Primary studies show why dependencies deserve attention. In the estimation tasks of Lorenz et al. (2011), social influence narrowed the diversity of judgments without a corresponding improvement in accuracy. In the analysis tasks of Bertran et al. (2026), common input data and a methodological screening step could coexist with differing conclusions. Those studies have their own tasks and measures. The identification theorems here follow from the specified observations and algebra.

An evaluator can later establish a true claim on another basis and diagnose an earlier source or decoding defect. A further judgment concerns who has authority and means to correct the process, whether the correction occurs and how its effects are checked. L2-K01 treats those distinctions in the path from a warning to a verified correction. In L2-ENF, retaining the reference, the scope and the original decision allows a real defect to remain visible even after the endpoint is judged correct. This separation also matters when a historical inquiry must distinguish a selectively preserved trace from the event it describes.

## 7. Conclusion

The correspondence of a claim, the fidelity of its transfer and the grounds for acceptance can diverge. An endpoint comparison gives the overall deviation parity in the binary model. A matched pair from one attempt or a warranted boundary comparison identifies the transfer when the recording premises fix the relevant parity. Uncertainty about the event reference leaves the source or endpoint open without necessarily impairing that local judgment. Sharp bounds preserve what can be said about detection where component references are missing. Rasterast makes these distinctions available for reasoned acceptance and correction by keeping the evidence and scope of each judgment explicit.

## References

- Bertran, M., Fogliato, R., & Wu, Z. S. (2026). Many AI analysts, one dataset: Navigating the agentic data science multiverse. *Proceedings of the National Academy of Sciences*, 123(29), e2606495123. https://doi.org/10.1073/pnas.2606495123
- Gettier, E. L. (1963). Is justified true belief knowledge? *Analysis*, 23(6), 121–123. https://doi.org/10.1093/analys/23.6.121
- Lorenz, J., Rauhut, H., Schweitzer, F., & Helbing, D. (2011). How social influence can undermine the wisdom of crowd effect. *Proceedings of the National Academy of Sciences*, 108(22), 9020–9025. https://doi.org/10.1073/pnas.1008636108
- Moreau, L., & Missier, P. (eds.). (2013). *PROV-DM: The PROV Data Model*. W3C Recommendation, 30 April, §§2 and 5. https://www.w3.org/TR/2013/REC-prov-dm-20130430/
- Saltzer, J. H., Reed, D. P., & Clark, D. D. (1984). End-to-end arguments in system design. *ACM Transactions on Computer Systems*, 2(4), 277–288. https://doi.org/10.1145/357401.357402
- Shannon, C. E. (1948). A mathematical theory of communication. *Bell System Technical Journal*, 27(3), 379–423 and 27(4), 623–656. https://doi.org/10.1002/j.1538-7305.1948.tb01338.x and https://doi.org/10.1002/j.1538-7305.1948.tb00917.x
- Veysi yê MALA SAF. (n.d.). *Akıl ve Bilginin Kaynağı*, public Markdown edition, P3–9 and P64–70. https://github.com/veysieken000-ctrl/hebun-zanabun/blob/3297457ec00995740f9e2c226b3713edd43266ae/articles/makale-2.md
- Veysi yê MALA SAF. *Zanistarast Synthesis*, ANA-SENTEZ-01 v07-r01, §§2, 5–7. https://doi.org/10.5281/zenodo.25201252
- Veysi yê MALA SAF. *Hebûn Ontology*, H01 v15-r01.
- Veysi yê MALA SAF. *Zanabûn Epistemology*, H02 v13-r01, §§3, 8–9. https://doi.org/10.5281/zenodo.25213436
- Veysi yê MALA SAF. *Rasterast in Science and Society*, H03 v14-r01. https://doi.org/10.5281/zenodo.25215323
- Veysi yê MALA SAF. *A Second Knower and a Specified Error*, A06 v11-r01. https://doi.org/10.5281/zenodo.25405295
- Veysi yê MALA SAF. *From a Recorded Warning to an Implemented Correction*, L2-K01 v08.

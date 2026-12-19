# Dependence, Chronology, and Responsibility in a History of Being

**Veysi yê MALA SAF**  
[ORCID 0009-0000-8560-6826](https://orcid.org/0009-0000-8560-6826)

## Abstract

An inquiry into the history of a function must distinguish the conditions that sustain it, the episodes that prepared it and the evidence that survived. This article develops a finite method for auditing completed predecessors across jointly admissible histories. In the Zanistarast synthesis, contemporaneous support implies a weak order of actual beginnings when both first occurrences exist. A completed predecessor requires a separately warranted link and a lag assessed within each joint chronology. A set-cover model then identifies the smallest collection of candidate episodes that provides a qualifying witness in every admitted history. A constructed example shows how restriction of the histories can reduce the minimum audit, how a contextual correction can increase it with the dates held fixed, and how correlated archival losses differ from losses of individual candidate identities. Comparisons from recombination, experimental evolution and fossil calibration locate the additional empirical work required to date a transition. Causal attribution and judgments of human responsibility likewise require their own evidence.

**Keywords** Zanistarast, Hebûn, historical inference, joint chronology, set cover, archival loss, responsibility

## 1. Question and contribution

When does a proposed completed predecessor remain available across the histories supported by the record, and which candidates should an investigator inspect? The question arises when dates share constraints, several episodes could have preceded the target, and the available records can be revised. The preceding analysis established a weak order for beginnings under ongoing support, showed why separate date ranges can misrepresent joint dates and distinguished a single witness common to all histories from witnesses that vary across them [V0].

The present article takes the next step. It treats the selection of candidates for a bounded audit as a standard set-cover problem [M1] and applies it to independently defined historical episodes. An audit asks which candidates collectively cover the histories still in play. Its answer can be updated when new evidence excludes a chronology or changes the warrant for an episode at unchanged dates. The method also identifies what can survive the loss of a specified number of candidate identities and how the question changes when candidates depend on shared records. The results describe the evidence and assumptions entered in the audit. Identifying what happened, what produced it and who bears responsibility requires evidence specific to each claim.

## 2. Ontology, chronology and warrant

Hebûn places created beings within an order constituted and sustained by Ehad, the uncreated ground and ultimate reference of judgment. *Öz* is the particular being's unique, timeless and unchanging ontological ground. *Tek* expresses its singularity and *Yek* its wholeness as realised through layers and relations. A being's manifestations and relations can change through time. The historical inquiry asks how its functions arise, persist or cease within this created order [Z1] [Z2].

The domains distinguish physical organisation (D1), biological organisation (D2), mind (D3), fıtrat and spirit (*ruh*, D4), morality (D5) and final divine judgment (D6). At the level of the human being, H3 concerns mind, H4 individual spirit and fıtrat, H5 natural functioning and H6 voluntary judgment. H6 belongs to the field of morality at D5. D6 concerns final divine account. The given constitution of fıtrat includes physical, biological and mental capacities. *Zihin–bilgi–güç* describes their functioning through mind, knowledge and power. *Öz–duygu–akıl* describes the exercise of voluntary choice through the self, feeling and reason. This vocabulary keeps the conditions of an action, its exercise and its evaluation distinct [Z5].

*Zemanê Yekê* concerns a being's own lived processes. *Zemanê Aleman* concerns the relations, environmental conditions and successor effects that can continue when a Yek ends. *Zemanê Hukum* concerns the creative ground and judgment of created occurrences. These scopes have conceptual roles. The empirical time coordinate belongs to the histories of created occurrences. The formal analysis presupposes an ordered time domain and leaves its beginning and end open. A post-glacial setting may offer a hypothesis about the conditions under which a capacity could be selected or exercised. A dated deposit bears on that hypothesis through its justified association with a specified population or practice [V0].

Linearity concerns the emergence or extension of a function or an addition to warranted knowledge. Circular continuation concerns relations maintained and corrected through successive operations. *Kemal* concerns the fulfilment and integration of functions. Proposals about a reset or an opportunity opened by extinction require evidence that surviving conditions could support the proposed development. The same demand for grounds applies to interpretation. In Zanabûn the second knower names the established truth counterpart of the result and acceptance grounded in it. A reviewer can contribute or challenge evidence bearing on that establishment [Z3]. Rasterast proceeds through *Xwendin*, *Şopandin*, *Rexne*, *Nirxandin* and *Sererastkirin*, linking reading, tracing, criticism, evaluation and correction to a claim's scope and sources [Z4]. A06 distinguishes a completed and discriminating test from an unexecuted one and from a completed test whose retained result leaves the alternatives compatible [V1].

## 3. From contemporaneous support to a joint chronology

Let the occurrence times of a target function be contained in the occurrence times of a continuing support. If both sets have first elements, the support begins no later than the target. Equality is possible. A completed episode can play a different role. Once it ends, its effect or an intermediate carrier may persist until the target begins. The episode's identification, the continuity of any carrier and the proposed connection to the target need independent grounds. Craver and Bechtel's distinction between constitutive and causal relations clarifies why the components active in a functioning whole and the processes that produced the whole pose different questions [E1].

In a forward time coordinate, let the candidate episode finish at $s$ and the target begin at $t$. A justified lag between $\ell$ and $u$ requires $\ell\le t-s\le u$. If the onset is between $L$ and $U$, a candidate completion in $[L-u,U-\ell]$ merits consideration. The interval is an outer search bound. Contextual eligibility, association and the joint constraints on the two dates still govern whether a particular episode qualifies. Consider completions at 8 or 10, onsets at 12 or 14 and a lag of 3–5 units. Joint dates $(8,12)$ and $(10,14)$ each give a lag of 4. Joint dates $(8,14)$ and $(10,12)$ give lags of 6 and 2. The marginal dates agree in both cases. Their rectangular product includes qualifying pairs even in the second case, whose jointly admitted histories all exclude the proposed lag [V0].

For a nonempty set of jointly admissible histories, chronology excludes a particular match if every history violates its lag. The match is temporally possible if some history meets it, and robustly compatible if all histories meet it. These assessments concern the specified chronology and the stated lag. Historical presence, the transmission or preservation of a trace and its recognition are separate events. A gap in recognised records bears on occurrence only through a warranted account of what the search could have recovered. In fossil calibration, Parham and colleagues require grounds for phylogenetic placement, geological association and age. The youngest plausible age of the oldest securely assigned fossil supplies a defensible minimum age in the stated calibration. In a forward coordinate, a trace within $[e,f]$ thus places the origin no later than $f$ under those assumptions. The date of first actual occurrence remains open [E2].

## 4. Which candidates cover every history?

Let $H$ be a finite, nonempty set of jointly admissible histories and $I$ a finite set of candidate episode identities. For each history $h$, let $J(h)\subseteq I$ contain the independently eligible, contextually linked candidates whose lag fits in that history. Candidate identities denote episodes. Several documents can support the same episode, and one document can support several episodes. A collection $A\subseteq I$ covers the audit when it supplies at least one qualifying episode for each history. With an equal cost per candidate on the audit list, its minimum size is

$$
\tau(H)=\min\{|A|: A\subseteq I,\ \forall h\in H,\ A\cap J(h)\ne\varnothing\}. \tag{1}
$$

If some admitted history has an empty witness set, there is no finite cover and the audit records its size as infinity. An empty history set indicates inconsistent assumptions or constraints and lies outside the rule. The cover size counts candidate identities for inspection. It leaves the actual episode, the frequency of any history and the number of distinct causal processes open. Vidal and Fargier distinguish a single schedule that works in all realizations from a feasible schedule for each realization [M3]. That comparison clarifies the order of the quantifiers. Here the witness is a retrospective episode and the output is a list for inspection.

**Table 1. Constructed joint histories and qualifying candidate episodes**

| History | Completion 1 | Completion 2 | Completion 3 | Completion 4 | Qualifying episodes |
|---|---:|---:|---:|---:|---|
| A | 6 | 2 | 2 | 6 | {1, 4} |
| B | 6 | 6 | 2 | 2 | {1, 2} |
| C | 2 | 6 | 6 | 2 | {2, 3} |
| D | 2 | 2 | 6 | 6 | {3, 4} |

The target begins at 10 in each constructed history. All four candidates are eligible and contextually linked at baseline. A completion at 6 gives lag 4 within the justified range of 3–5, whereas a completion at 2 gives lag 8. Every history contains two qualifying candidates and every individual candidate covers two histories. The two pairs {1, 3} and {2, 4} cover all four histories. Each of the other four pairs shares one covered history and therefore leaves one history uncovered. The exact minimum is two. This gives an audit size for a case where the identity of a qualifying witness varies by history [V0].

## 5. New evidence and correlated archival losses

Two revisions can affect the same inquiry differently. A new source can exclude some histories while preserving the links and eligibility in those that remain. With $J$ fixed on the surviving histories, every old cover still meets each remaining witness set, so

$$
\varnothing\ne H'\subseteq H\quad\Longrightarrow\quad \tau(H')\leq\tau(H). \tag{2}
$$

Suppose a warranted source leaves only histories A and B. Candidate 1 then covers both and is the only singleton that does so. Candidates 4 and 2 still fit A and B respectively, leaving the actual witness open. A contextual correction can instead remove the link for candidate 1 in B with both dates unchanged. Now B requires candidate 2, while A requires either 1 or 4. Either {1, 2} or {2, 4} provides a minimum cover. A further correction removing the eligibility of candidate 2 in B leaves that history with no qualifying candidate.

**Table 2. Changes to the constructed audit**

| Evidence change | Admissible histories | Minimum audit size | Implication |
|---|---|---:|---|
| Baseline | A, B, C, D | 2 | {1, 3} and {2, 4} cover all histories. |
| Source excludes C and D | A, B | 1 | {1} is the sole minimum cover. |
| Link for 1 in B invalidated | A, B | 2 | {1, 2} and {2, 4} are the minimum covers. |
| Link for 1 and eligibility of 2 in B invalidated | A, B | No finite cover | B has no qualifying episode. |

Loss of candidate identities poses a further question. Keeping the original histories and eligibility conditions fixed, let $L$ be a set of identities removed from the audit and $k$ a nonnegative integer. Coverage survives every removal of at most $k$ candidates precisely when

$$
\forall L\subseteq I,\ |L|\leq k:\ \forall h\in H,\ J(h)\setminus L\ne\varnothing\quad\Longleftrightarrow\quad \min_{h\in H}|J(h)|>k. \tag{3}
$$

If every history has more than $k$ distinct witnesses, removing at most $k$ leaves a witness in each history. If one history has at most $k$, removing its entire witness set defeats coverage. The baseline therefore survives any one candidate deletion. Removing both 1 and 2 defeats coverage in B. This test counts distinct episode identities under specified deletions. Their loss probabilities remain undetermined.

A single source can warrant both episodes in B. Loss of that source can then remove the warrant for two candidates in one step. Loss can also reopen a chronology previously excluded by a calibration, even if all candidate records survive. For archival sensitivity, specify which records can disappear together and recompute the admissible histories and qualifying sets for each allowed loss scenario. Coverage then requires a warranted candidate in every history admitted in each scenario. An empty admitted set in a scenario calls for a consistency check. A lost record changes what can be warranted, while the past occurrence itself remains a separate question.

## 6. Comparison with physical, biological and geological research

Seager and colleagues calculate ionisation histories by modelling atomic processes for hydrogen and helium under cosmological assumptions. The model connects a specified physical transition with measurable quantities under those assumptions. Its time or redshift coordinate is part of the physical calculation. The origin of measured time is a separate question that the dependence analysis leaves open [E4].

Bozdag and colleagues study the evolution of macroscopic size in already multicellular snowflake yeast under laboratory selection, including anaerobic conditions. Their experiment supports claims about the transition observed in those populations and conditions. Dating the first emergence of multicellularity or generalising across lineages requires a different body of evidence [E3]. The International Chronostratigraphic Chart provides standard names and boundary ages for geological intervals. Dating a particular fossil or function requires a justified association with material at a known locality and stratigraphic level, together with an adequate assignment of the material [E5] [E2].

Each comparison directs attention to a specific mechanism, the process by which it produces an observable result and the alternatives admitted by the records. A marker can precede a target when both arise from a common process, as well as when the earlier episode helps produce the later outcome. Both explanations can pass the same lag test. Discriminating between them requires evidence of the proposed connection and of what the competing explanations would predict [E1].

## 7. Responsibility, sources and correction

Where human conduct is at issue, a documented date and a predecessor that qualifies across the admitted chronologies establish grounds for further investigation. A judgment of responsibility requires evidence of the person's role, available knowledge, practical control, obligations, available options, contribution to the effects and opportunities for repair. Fıtrî ethics concerns given constitution and natural functioning. Iradî ethics concerns the exercise of voluntary judgment within those conditions. Distinguishing the two enables inquiry into decisions that changed the conditions other people lived under [Z5]. Institutional adjudication applies its own evidentiary and normative standards. Final divine judgment belongs to D6.

Consider a community water-allocation system. The age of the channel, the introduction of an allocation procedure and the distribution achieved by that procedure each need their own records. Rabûn asks who could decide, challenge or revise allocations. Mabûn asks how access, costs and benefits were actually distributed [Z1]. An assessment of fairness then requires grounds about the rules, the opportunities people had to contest decisions and the consequences of applying those rules. An audit can direct attention to decisions within the relevant period. Causal contribution and fault each need a further argument.

Qur’an 8:25 and 30:41 orient inquiry toward shared harm and the human conduct that can produce it [R1]. The ship parable in Bukhari 2493 illustrates how conduct in one part of a shared arrangement can endanger others [R2]. Nursî’s Addendum to the Fourteenth Word treats material causes and religious meaning while taking seriously the harm suffered by innocents [R3]. These readings support attention to what happened to people and to what others could have done. Exposure to harm supplies no warrant for imputing guilt to those who suffered it.

Keep source identities, dates, contextual links, shared dependencies and the reasons for each correction available for periodic inspection. Record whether a claim remains undetermined because coverage is unestablished, whether the available chronology excludes it under stated assumptions, and what evidence warrants further claims about cause, exposure or responsibility. The constructions in this article illustrate that procedure. Empirical findings require a source-specific investigation [Z4].

## 8. Conclusion

Ongoing support orders the beginnings of actual occurrences when first elements exist. A completed predecessor requires a justified link and compatibility with dates assessed jointly. Building on that distinction, the finite audit establishes how many candidate identities need inspection to cover the admitted histories, how restriction of those histories affects the minimum when warrants stay fixed, and how many candidate identities can be removed before coverage can fail. Shared archival dependencies and reopened chronologies require reassessment at the level of the allowed loss scenarios. The actual history of an event, the paths by which it occurred and the attribution of responsibility remain questions for empirical evidence and explicit judgment.

## References

[Z1] Veysi yê MALA SAF. *Zanistarast Sentezi*. §§2.3, 3, 5.1, 7.

[Z2] Veysi yê MALA SAF. *Hebûn Ontology: Constitutive Source, Singularity and Layered Wholeness*. §§2–3, 4.3–4.4, 6.9.

[Z3] Veysi yê MALA SAF. *Zanabûn Epistemology: Being, Knowing, Truth Counterparts and Responsible Knowledge*. §§3.2–3.3, 8.1.

[Z4] Veysi yê MALA SAF. *Rasterast in Science and Society: Verification, Truth and Responsible Correction*. §§1.4, 6.2, 8.3.

[Z5] Veysi yê MALA SAF. *Six-plus-Tek: From Possibility to Responsibility*. §§2.2–2.3, 4.5.

[V0] Veysi yê MALA SAF. *Dependence, Chronology, and Responsibility in a History of Being*. Zenodo. [DOI 10.5281/zenodo.24833498](https://doi.org/10.5281/zenodo.24833498).

[V1] Veysi yê MALA SAF. *A Second Knower and a Specified Error: What Another Assessment Adds*. §§2.1, 3.3–3.6.

[M1] Karp, R. M. (1972). Reducibility among combinatorial problems. In R. E. Miller & J. W. Thatcher (Eds.), *Complexity of Computer Computations*, pp. 85–103. Plenum Press. [DOI 10.1007/978-1-4684-2001-2_9](https://doi.org/10.1007/978-1-4684-2001-2_9).

[M3] Vidal, T., & Fargier, H. (1997). Contingent durations in temporal CSPs: From consistency to controllabilities. *Proceedings of the Fourth International Workshop on Temporal Representation and Reasoning*, pp. 78–85. [DOI 10.1109/TIME.1997.600786](https://doi.org/10.1109/TIME.1997.600786).

[E1] Craver, C. F., & Bechtel, W. (2007). Top-down causation without top-down causes. *Biology & Philosophy*, 22, 547–563. [DOI 10.1007/s10539-006-9028-8](https://doi.org/10.1007/s10539-006-9028-8).

[E2] Parham, J. F., et al. (2012). Best practices for justifying fossil calibrations. *Systematic Biology*, 61(2), 346–359. [DOI 10.1093/sysbio/syr107](https://doi.org/10.1093/sysbio/syr107).

[E3] Bozdag, G. O., et al. (2023). De novo evolution of macroscopic multicellularity. *Nature*, 617, 747–754. [DOI 10.1038/s41586-023-06052-1](https://doi.org/10.1038/s41586-023-06052-1).

[E4] Seager, S., Sasselov, D. D., & Scott, D. (1999). A new calculation of the recombination epoch. *The Astrophysical Journal Letters*, 523, L1–L5. [DOI 10.1086/312250](https://doi.org/10.1086/312250).

[E5] International Commission on Stratigraphy. (2026). *International Chronostratigraphic Chart*, ed. 2026/06. [Chart](https://stratigraphy.org/ICSchart/ChronostratChart2026-06.pdf).

[R1] *Al-Qurʾān*. [Al-Anfāl 8:25](https://quran.com/8/25) and [Al-Rūm 30:41](https://quran.com/30/41).

[R2] al-Bukhārī, M. ibn I. *Ṣaḥīḥ al-Bukhārī*. Kitāb al-sharika, [2493](https://sunnah.com/bukhari:2493).

[R3] Nursî, S. *Sözler*. On Dördüncü Söz’ün Zeyli, fourth and sixth questions. [Risale-i Nur Enstitüsü, p. 199](https://www.risaleinurenstitusu.org/kulliyat/sozler/199/) and [p. 200](https://www.risaleinurenstitusu.org/kulliyat/sozler/200/).

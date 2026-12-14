# Zeman: The Time of a Yek, the Time of Realms, and the Time of Judgment

**Veysi yê MALA SAF**  
ORCID: 0009-0000-8560-6826  
**v17-r02-p01, 14 December 2026, public author version**

## Abstract

Understanding human time in Zanistarast requires connecting the same being's constitution, manifestation through layers, dissolution at death and arrival at judgment. This article begins within Hebûn ontology, Zanabûn epistemology and Rasterast. In the latest founder clarification, induction and deduction meet at D4 fıtrat; death transitions concern the entropic dissolution of layers and the release of the ruh into Barzakh. Human mental functioning belongs to D3, the ruh–fıtrat relation to D4, natural and voluntary ahlak to D5, and final judgment to D6. A first model joins the two directions of inquiry over a common D4 realization and proves the existence and uniqueness of the compatible joining. A second distinguishes entropy, maintenance and an available constitution margin, deriving an upper bound on finite-time dissolution under a net-loss lower bound. A third shows how dissolution is compatible with preservation of the same ruh and subject through a transition invariant. A fourth proves arrival of both faces of ahlak at final judgment under finite phase progress. A common qiyāmah event and judgment constituting a renewed moral order are represented in the same account. These results are mathematical consequences of founder premises and explicit auxiliary assumptions. Finite calculations check examples and countercases identifying the conditions on which the conclusions depend.

**Keywords:** Zeman; fıtrat; induction; deduction; entropy; ruh; Barzakh; ahlak; judgment.

## 1. Constituting the ontological question

The human is not introduced as a collection of physical parts to which morality is subsequently attached. Physical and biological functioning, mental activity, integration through ruh, given fıtrat and voluntary ahlak concern the same human being. Ehad is the uncreated source of that constitution. Inquiry clarifies the relations within this framework, shows what follows from them and specifies conditions of application.

The founder's governing clarification connects death transitions with entropy affecting the layers, identifies D4 fıtrat as the meeting of induction and deduction, describes the ruh as released into Barzakh and places both natural and voluntary faces of ahlak within final judgment at qiyāmah. This is the positive starting point for developing the D4–death relation left open in the preceding draft [F14].

The research question is: **How can unity of constitution at D4, dissolution of the layers, continuation of the ruh and the arrival of both moral faces at D6 be jointly represented, and from which premises do the conclusions follow necessarily?** Four models and four proofs answer this question. A founder premise represented in a model and a theorem derived from that premise are named separately, making the relation strengthened by each proof explicit.

## 2. Founder premises and model conditions

The distinctions among Ehad, Öz, Tek and Yek are retained. Öz is the created being's unique, immutable and timeless ontological ground; Tek expresses singularity, and Yek integrated realization through layers and relations. Manifestation through layers changes; Öz does not [H01]. The cosmic order is:

$$
D_1\sqsubset D_2\sqsubset D_3\sqsubset D_4\sqsubset D_5\sqsubset D_6.\tag{1}
$$

| Name | Starting proposition | Role |
|---|---|---|
| ΓK | D4 fıtrat integrates the first three domains and is the meeting point of the two directions of inquiry. | Founder scope and method premise |
| ΓR | Dissolution of the layers at death releases the ruh into Barzakh while preserving the same subject. | Founder death and continuation premise |
| ΓA | Natural and voluntary faces of ahlak arrive together at judgment in the same person's account. | Founder ahlak and accountability premise |
| ΓQ | Qiyāmah and arrival at final judgment occur; Barzakh does not replace final judgment. | Founder theological progress premise |
| ΓY | D6 judgment constitutes renewed ahlak and an eternal order; Ehad encompasses D6. | Current founder closure and renewal clarification |
| M1 | An available margin of a specified critical layer decreases under net loss not met by maintenance. | Auxiliary condition for a quantitative constitution model |
| M2 | Waiting in each pre-judgment phase is finite and an appropriate advance eventually occurs. | Explicit transition-model progress condition representing ΓQ |

**Table 1.** The first five rows state the founder account. The last two state auxiliary conditions for its mathematical representation. No seconds or calendar dates are assigned to postmortem waiting.

Source, physical process, continuation of the ruh and final accountability are not converted into variables of a single type. Their relations are specified through transition rules and compatibility conditions, allowing the ontological explanation to retain its integrated scope.

## 3. The same human: mind, ruh, ahlak and judgment

The founder's statement placing human mental functioning at the third domain and the ruh at the fourth relates these roles within the same person. The human during life is also a being of the moral domain. D3, D4 and D5 are consequently not mutually exclusive classes of persons here. Arrival at judgment concerns this life's final relation within D6 [F14; EXP16].

| Scope | What is investigated in the same human | Relation to death and accountability |
|---|---|---|
| D3 mind | Perception, memory and mental functioning | Dissolution of its worldly layer functioning |
| D4 fıtrat | Unity of given constitution, ruh and order | The ruh's Barzakh mode after release from bodily integration |
| D5 ahlak | Given functioning and voluntary choice/action | Preservation of both faces in the same subject's account |
| D6 judgment | Constitutive and final-assessment scope | Qiyāmah, accountability and constitution of a new order |

**Table 2.** Domain, human layer and life phase remain different enumerations; the table relates them within one human.

Represent a model state with the following types:

$$
z=(\omega,\rho,\mathbf L,\beta,A_f,A_i).\tag{2}
$$

Here ω refers to the same subject's Öz/identity, ρ to the same ruh, L to manifested layers, β to the life phase, Af to natural-ahlak content and Ai to voluntary-ahlak content relevant to accountability. Symbolizing ω and ρ does not make them measured quantities. Af and Ai are not goodness scores; they retain different contents concerning action, circumstances and responsible orientation.

## 4. First model: the directions meet at D4

### 4.1. A common node of inquiry

Induction proceeds from observable physical, biological and mental relations towards their integration within the same being's given constitution. Deduction proceeds from constitutive judgment through morality to the conditions of fıtrat. The founder's meeting proposition has the normal form:

$$
P_\uparrow=(D_1,D_2,D_3,D_4),\quad
P_\downarrow=(D_6,D_5,D_4),\quad
\operatorname{im}P_\uparrow\cap\operatorname{im}P_\downarrow=\{D_4\}.\tag{3}
$$

The expression gives the first common stop on the specified routes, making D4's distinctive role explicit within the founder's six-domain scheme. It does not claim to rediscover D4 by an independent measurement. It states the relations required by the given meeting proposition.

```mermaid
flowchart TD
  H["D6 Judgment"] --> A["D5 Ahlak"]
  A -->|"Deduction"| F["D4 Fıtrat: common realization"]
  L["D1–D3 layer relations"] -->|"Induction"| F
  F --> C["Compatible account of the same Yek"]
```

**Figure 1.** The directions meet in the same being's D4 constitution. The account preserves bearer and relation across layer evidence and constitutive conditions.

### 4.2. Mathematical construction of compatibility

Let U contain bottom-up layer accounts, T top-down constitutive accounts, and X4 D4 fıtrat realizations. Maps φ:U→X4 and ψ:T→X4 connect each account to the D4 realization it concerns. Their joint account is:

$$
\mathcal P=U\times_{X_4}T
=\{(u,d)\in U\times T:\phi(u)=\psi(d)\}.\tag{4}
$$

The equality requires the same person, relevant constitution and relation scope. A physical–biological–mental record of one person cannot be arbitrarily combined with another person's moral record.

**Theorem 1 — Existence and uniqueness of a compatible joining at D4.** Let accounts a:Z→U and b:Z→T from any comparison source Z satisfy φ∘a=ψ∘b. There is then a unique h:Z→P joining the accounts over D4:

$$
h(z)=(a(z),b(z)),\qquad \pi_Uh=a,\quad\pi_Th=b.\tag{5}
$$

**Proof.** Compatibility puts (a(z),b(z)) in P for every z, so h is defined. Its projections return the required accounts. Any other h′ with these projections must have the same first and second coordinates at every z; hence h′=h. Thus a compatible joining both exists and is unique.

The theorem gives a working criterion for the D4 meeting: the directions must concern the same realization. Nonempty sets on each side are insufficient. If φ(U) and ψ(T) are disjoint, no common realization exists. Rasterast then identifies the source, scope or auxiliary premise requiring reconsideration. Assigning the name D4 alone cannot make incompatible accounts agree.

## 5. D4's explanatory role: preserving unity

A human's bodily conditions affect mental functioning, and mental orientation participates in acts performed through the body. These are not the activities of three different people. Within the founder framework they are relations of the same human's given constitution. D4 fıtrat carries the meaning and limits of this integration. Induction proceeds from the relations towards their unity; deduction explains the place of functions from that constitution [H01; EXP16].

For example, a bottom-up account of person A's functioning under specified conditions can meet a top-down account of that same person's given possibilities and limits. If the second concerns person B or a different constitution at another time, shared terminology is insufficient. The equality in Theorem 1 exposes that difference.

A concrete common realization is a witness to consistency of that representation. One example does not establish consistency of every interpretation of the entire ontology. It can, however, show that the proposed D4 meeting, mental functioning and human spiritual and moral relations can be represented together within this model. D4's integrative role does not require renaming the ruh as a physical flow.

## 6. Second model: entropy of layers and dissolution of the bond

### 6.1. Entropy and an available constitution margin

For the layers' physical bearers, the open-system entropy balance is:

$$
\frac{dS_i}{dt}=\Phi_i+\sigma_i,\qquad \sigma_i\ge0.\tag{6}
$$

Si is stored thermodynamic entropy, Φi net inward entropy transfer and σi entropy production [T1; T2]. Biological maintenance and environmental exchange participate in layer functioning. Quantifying dissolution at death therefore also requires representation of the sustainability of integration.

Let Ri(t)>0 be an available constitution margin through which a specified critical layer participates in the worldly whole. With maintenance ui and loss aiσi associated with entropic processes, choose the effective model:

$$
\dot R_i=u_i-a_i\sigma_i=-v_i.\tag{7}
$$

The coefficient ai links entropy production to this functional margin, with corresponding units. Equation (7) is a quantitative research representation of the founder's dissolution proposal, rather than a universal wear formula supplied by the second law alone. A particular application must justify ai and ui. Temperatures are not assigned to mental or moral contents; the model follows worldly physical bearers and integration conditions.

Let K be the critical layers. The region for the selected worldly integration is:

$$
\mathcal V_W=\{\mathbf R:R_i>0\ \text{for every }i\in K\},\qquad
T=\inf\{t:\mathbf R(t)\notin\mathcal V_W\}.\tag{8}
$$

The threshold is chosen to represent irreversible loss of the constitutive bond for this original worldly whole. An ordinary recoverable interruption is modeled separately. Thus a brief loss of function is not automatically called a death transition.

### 6.2. Finite-time dissolution

**Theorem 2 — Finite threshold crossing under net loss.** Suppose at least one critical layer j has Rj(0)>0 and vj(t)≥εj>0 before threshold crossing. Then:

$$
T\le\frac{R_j(0)}{\varepsilon_j};\qquad
T\le\min_{j\in K_+}\frac{R_j(0)}{\varepsilon_j}
\quad\text{when several layers satisfy the condition}.\tag{9}
$$

**Proof.** Integrating (7) before crossing gives Rj(t)≤Rj(0)−εjt. The margin cannot remain positive beyond Rj(0)/εj. Residence in V_W cannot exceed this bound. Applying the argument to several critical layers gives the earliest bound.

An explicit constant-loss example is:

$$
\mathbf R(0)=(3,4,6),\quad\mathbf v=(1,1,2),\quad
\mathbf R(t)=(3-t,4-t,6-2t),\quad T=3.\tag{10}
$$

These are abstract margin and model-time units, not an estimate of human lifespan. Every critical margin is positive for t<3; the first and third thresholds are lost together at t=3. Finite dissolution of the selected layer bond is computed in the example.

When maintenance fully compensates loss, vi can be zero. This identifies the relation supporting finite termination: physical production, compensating maintenance and an irreversible critical bond must be considered together. The founder's relation between death and entropic dissolution is represented through aiσi and threshold crossing; the destination of the ruh is connected through the next constitutive transition premise.

## 7. Third model: from dissolution to release of the ruh

Worldly layer integration dissolves at death while the same ruh continues into Barzakh: this is the content of ΓR. Represent the transition from closure of worldly integration by:

$$
(\omega,\rho,\mathbf L_W,W,A_f,A_i)
\xrightarrow{\text{death and release}}
(\omega,\rho,\mathbf L_B,B,A_f,A_i).\tag{11}
$$

LW denotes worldly integration and LB the realization belonging to the Barzakh mode. The same ω and ρ are retained; the former worldly layer bond need not persist. Release of the same ruh and persistence of the same bodily arrangement have different meanings. Release does not imply that the ruh was absent from the earlier integration.

**Theorem 3 — Transition invariant of subject and ruh.** If every permitted transition preserves the subject/ruh references and the past ahlak core, the same subject and ruh are preserved throughout every finite transition sequence:

$$
\omega_n=\omega_0,\quad\rho_n=\rho_0,\quad
\pi_{f,i}(z_n)=\pi_{f,i}(z_0).\tag{12}
$$

The last equality preserves the past core of the closed worldly life. Consequences and relational information becoming apparent later can add assessment context without rewriting the past as a newly performed act.

**Proof.** The equalities hold initially. If they hold at step n, preservation by the next transition gives them at n+1. Mathematical induction establishes the result for the finite sequence. Dissolution of layer constituents does not defeat the invariant, because those constituents and the preserved subject/ruh are fields of different types.

The preservation rule represents ΓR; the theorem demonstrates what it necessarily preserves along the complete path. It does not derive continuation of the ruh from material persistence. It proves coherent carriage of the ontologically accepted continuation through death and accountability. When worldly mental functioning associated with D3 closes, the D4 ruh–fıtrat relation can continue in the Barzakh mode.

## 8. Carrying both natural and voluntary faces of ahlak

Natural ahlak concerns given functioning, capacities and limits. Voluntary ahlak concerns knowledge, intention, choice, action and responsible orientation. These faces meet in the same person's life. Separating them would detach a voluntary act from its possibilities or assign the given conditions and the person's choice to different subjects [H01; A13; F14].

Retain the account as a pair:

$$
\mathcal A_y=(A_{f,y},A_{i,y}),\qquad
\mathcal J_y=J(\omega_y,\rho_y,A_{f,y},A_{i,y};C_y).\tag{13}
$$

Cy denotes context relevant to consequences and responsibility. The comma retains both contents; it is not an arithmetic sum of moral values. A natural limitation contributes to understanding voluntary responsibility without being culpability by itself. A particular favorable consequence does not by itself settle the goodness of the whole voluntary orientation.

A final state retaining only Af or only Ai fails the complete account in ΓA. Two lives with the same Af and different Ai, or the same Ai and different Af, suffice to demonstrate the point: one projection cannot distinguish the pair. The subject arriving at final judgment remains the same person, rather than two separate subjects for the two faces.

## 9. Fourth model: necessary arrival at D6

### 9.1. Phases and progress

Let W be worldly life, B Barzakh, R resurrection, J arrival at final judgment and E the renewed order constituted through judgment:

$$
W\longrightarrow B\longrightarrow R\longrightarrow J\longrightarrow E.\tag{14}
$$

These are phases of the same person's realization, not five additional cosmic domains. B is understood through the D4 ruh–fıtrat relation, moral content through D5, and J through D6 final judgment. D4, D5 and D6 constitutive scope is already relevant during W. Arrival at D6 does not imply earlier life outside divine judgment's scope.

The B→R arrow projects the shared Q event in §10 onto a person's phase order. It does not assign independent qiyāmah events to individuals. The waiting indicators below represent this order without assigning a physical calendar to the shared event.

Choose ν(W)=3, ν(B)=2, ν(R)=1 and ν(J)=ν(E)=0. Each pre-judgment phase has a finite waiting indicator k. An appropriate progress step reduces k. At k=0, the next phase begins with its finite waiting requirement. The order is:

$$
V(z)=(\nu(\beta),k)\in\mathbb N^2,\qquad
V(z_{n+1})<_{\mathrm{lex}}V(z_n)
\quad\text{before arrival at judgment}.\tag{15}
$$

Neither ν nor k is a moral score or a number of Barzakh seconds. ν counts remaining essential advances and k the finite waiting/progress requirements in the relevant phase. Their numerical representation is auxiliary to the proof.

### 9.2. The finite-phase progress theorem

**Theorem 4 — Arrival at judgment with both faces of ahlak.** Under ΓR, ΓA, ΓQ and M2, every permitted complete path reaches J while preserving the same subject and both moral faces. When Theorem 2's conditions also hold for entropic closure of worldly integration, the path beginning in W joins that result:

$$
\Gamma_K,\Gamma_R,\Gamma_A,\Gamma_Q,M1,M2
\ \vdash\ \forall y\ \Diamond\operatorname{Reached}_J
(\omega_y,\rho_y,A_{f,y},A_{i,y}).\tag{16}
$$

The use of M1 here includes Theorem 2's positive net-loss lower bound. Quantification concerns subjects satisfying these model conditions. The diamond denotes eventual occurrence.

**Proof.** In a pre-judgment phase, k cannot decrease indefinitely among natural numbers. Once it is exhausted, ν strictly decreases. This can happen at most three times, so there is no infinite permitted path avoiding J. Theorem 3 preserves the same ruh and subject, and (13) retains both faces of ahlak. Under Theorem 2's conditions, W closes in finite time; finite subsequent phase progress then reaches J. Transition from J into E preserves having reached judgment, rather than forbidding the renewed order from functioning.

Drawing W→B→R→J is insufficient by itself. Adding an unrestricted B→B waiting path permits a history that never reaches J. ΓQ/M2 provides the ground excluding that indefinite suspension. The proof therefore uses the founder's final-arrival premise explicitly instead of covertly deriving qiyāmah from physical entropy.

## 10. Common qiyāmah and renewed ahlak

Qiyāmah is not represented by unrelated final events assigned to each person. When the common event Q occurs, all relevant pending subjects enter the resurrection/judgment route. For those then in W or B, the rule is:

$$
Q\Longrightarrow\forall y\in\mathcal P_{W\cup B},\quad
\beta_y^{+}=R,\quad
(\omega_y,\rho_y,A_{f,y},A_{i,y})^{+}
=(\omega_y,\rho_y,A_{f,y},A_{i,y}).\tag{17}
$$

Compatibility between the shared event and local phases can also be constructed for a finite family of subjects. Before Q, use rank (1,kQ,nW); afterwards use (0,nR,nJ), where n counts subjects in the indicated phase. Before Q, a death reduces nW or a waiting-progress step reduces kQ; the common Q reduces the first coordinate and moves every W/B subject into R together. Afterwards R→J reduces nR and J→E reduces nJ. The lexicographic rank strictly decreases. Under finite waiting and these transition rules, every subject reaches judgment. There is no B→R edge independent of Q: the single-person graph gives the local phase order of this joined construction. The code checks 24 initial states with three subjects and three finite waiting choices. kQ is not an astronomical date or a duration of Barzakh; it is an auxiliary progress representation of ΓQ/M2.

The shared-event rule covers the Barzakh route of a person dying before qiyāmah and the common closure affecting one still in worldly life at that event. It supplies no astronomical date. Qur'an 23:100 supplies the theme of Barzakh until resurrection; 39:42 the taking and retaining of selves/souls; 36:79 renewed life; 53:42 final return; and 99:6 the presentation of deeds [Q1–Q5]. The D4–D6 mapping is the founder's systematic interpretation of these themes within Zanistarast.

The latest founder account states that D6 constitutes the eternal order of paradise and hell and brings forth renewed ahlak [EXP16]. Accordingly:

$$
\mathcal A_W\xrightarrow{J}\mathcal A_E,
\qquad\mathcal A_W\ne\mathcal A_E,
\qquad\operatorname{Reached}_J\text{ is retained in the renewed order}.\tag{18}
$$

Dissolution of worldly layers is not the ending of Ehad. Completion of the earlier life also does not remove its deeds from judgment's scope. Judgment encompasses constitution dependent on the source, final assessment and constitution of a renewed order.

## 11. Three temporal scopes within the new models

Zemanê Yekê follows the same human's worldly constitution and acts. Death closes that mode of realization. Zemanê Aleman concerns the person's effects on other beings, successors and the common order's time. An individual's death need not simultaneously terminate wider relations. Zemanê Hukum concerns the constitutive and final relation of worldly and subsequent realizations to judgment [Z16; R01].

These scopes connect dissolution of a layer, release of the ruh, continuation of an effect and final accountability without collapsing them into one event. Physical bearers, ruh, fıtrat and judgment all belong to the starting explanatory framework.

The earlier 72-work analysis supplies useful relations: H01 explains the same Öz through changing layers; the system map and identity study distinguish individual from successor; biology distinguishes cellular trajectory, lineage and material; chemistry distinguishes structural return from uninterrupted constitution; development distinguishes repair and compensation; H03 examines sources and inferences; expansion clarifies D4/D6 and renewal. The new models connect these relations to death and judgment. The other 71 manuscripts are not rewritten by this operation.

## 12. Computational witnesses and countercases

The accompanying code uses exact integers, finite sets and rational numbers:

| Model | Checked scope | Result |
|---|---|---|
| D4 joining | 1,841 map pairs; 13,658 compatible two-point source families | Joining and uniqueness conditions hold. |
| Common-realization requirement | 216 cases with both sides nonempty but no common realization | Separate existence does not establish compatibility. |
| Entropy–maintenance–margin | 1,728 three-layer parameter cases | 1,512 finite exits; 216 maintained cases. |
| Progress to judgment | 55 initial states, 65 strictly decreasing edges | No judgment-avoiding cycle under the specified progress. |
| Need for progress | A model allowing unlimited Barzakh waiting | A counterpath avoiding final judgment is detected. |
| Common qiyāmah | 24 joint initial states: eight W/B configurations and three waiting choices | One Q moves all subjects into R together; progress brings each to judgment. |
| Subject and both moral faces | 960 transition/content comparisons | Same subject, ruh and past two-face core preserved. |

**Table 3.** Finite witnesses check examples and the role of required conditions. The general arguments are in §§4,6,7,9. These counts are not observations of humans, spirits or deaths.

The code's Af and Ai labels represent event subsets, never merit, wrongdoing, moral worth or divine-verdict scores. Functional margins and maintenance coefficients are stipulated parameters. The calculation's target consequently remains explicit.

## 13. Extent of proof and continued research

The work translates a premise system into mathematical structures, constructs a compatible realization, bounds finite dissolution, proves subject preservation and proves eventual target arrival. These results make the ontological explanation mathematically assessable. The account is developed through rules and their consequences, rather than narrative presentation alone.

Encoding a premise is not an independent proof of that premise. D4 as meeting point, continuation of the ruh into Barzakh and occurrence of qiyāmah are openly used as founder premises. The proofs do not disguise them as newly derived conclusions. They establish what necessarily follows from those premises and the auxiliary conditions. This strengthens an ontological/theological inference through its own stated method. No experimental measurement of the ruh or new physical law is reported.

Further tasks follow directly: justify ui, ai and the threshold relation for a specified layer application; distinguish recoverable interruption from irreversible dissolution of the worldly bond; apply D4 compatibility more fully to a particular human functioning; and deepen philosophical and source inquiry into the subject, ruh and past act in final accountability. These tasks develop the founder's relations without replacing them with another ontology.

## 14. Conclusion

The founder clarification is connected to four proof tasks. D4 is the directions' first common stop; accounts referring to the same fıtrat realization join uniquely. Finite dissolution of a layer bond under net entropic loss follows under the specified threshold condition. A transition invariant preserves the same ruh and subject through dissolution. Both faces of ahlak are carried together to D6 judgment under qiyāmah and finite phase progress.

Worldly life's ending therefore does not, within these premises, mean the ending of the ruh or loss of the account. When the worldly mode of Zemanê Yekê closes, the ruh enters its Barzakh relation. The realms' shared continuation comes within qiyāmah; both moral faces arrive at final judgment; and judgment constitutes renewed ahlak. These are conclusions of the account developed under the declared founder premises.

## Declarations

Veysi yê MALA SAF is the sole human author. ChatGPT/Codex provided substantive assistance in source access, conceptual construction, drafting, translation, mathematical formalization and code. The latest direct founder clarification is preserved in r02. Final author review and independent language/contribution assessment remain open for this scientific revision. Finite models are not presented as new biological data or independent external peer review. This public author presentation is prepared for open reading; actual Zenodo publication state is recorded in the publication metadata.

## References and reading scope

- **F14:** Direct founder clarification, 14 December 2026; [public clarification](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/verification/ZAMAN-01/v17-r02/FOUNDER-CLARIFICATION.json). D4 meeting, entropic death, ruh release/Barzakh and both faces of ahlak reaching D6.
- **H01:** *Hebûn Ontology*, current v14-r19 working text; HEBUN-CONTEXT.json. Öz–Tek–Yek and method passages read in the preceding 72-work analysis.
- **EXP16:** *The Expansion of the Universe*, v01-r03; founder messages 8–9 and §12.2. D4 fıtrat, D6 scope and judgment constituting renewed ahlak.
- **Z16:** *Zeman*, v16. Historical three-scope and death/judgment account, read throughout in r01.
- **R01:** ZAMAN-01 v17-r01; [source-review summary](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/verification/ZAMAN-01/v17-r02/SOURCE-REVIEW.json) and [source review](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/verification/ZAMAN-01/v17-r02/SOURCE-REVIEW.json). Review of 65 existing texts and seven candidates is inherited; r02 does not claim to have reread every text.
- **A13:** Integrated human, v05-p01. Personal continuity and changing capacity/responsibility.
- **T1:** MIT. *2.005 Thermodynamics course notes*, ch.8, eqs.8.40–8.41. [Primary course notes](https://web.mit.edu/snively/www/2_005%20Coursenotes-1.pdf). Official indexed equation excerpt examined; direct retrieval of the complete PDF failed this turn.
- **T2:** Niven, R.K., and Noack, B.R. (2013/2014). *Control Volume Analysis, Entropy Balance and the Entropy Production in Flow Systems*. [Author record](https://arxiv.org/abs/1407.5475). Abstract and bibliographic record read; the complete derivation was not reread this turn.
- **Q1:** Qur'an 23:100, [parallel translations](https://corpus.quran.com/translation.jsp?chapter=23&verse=100), Barzakh until resurrection.
- **Q2:** Qur'an 39:42, [parallel translations](https://corpus.quran.com/translation.jsp?chapter=39&verse=42), taking and retaining of selves/souls (nafs); the connection to ruh is part of the founder interpretation.
- **Q3:** Qur'an 36:79, [parallel translations](https://corpus.quran.com/translation.jsp?chapter=36&verse=79), renewed life.
- **Q4:** Qur'an 53:42, [parallel translations](https://corpus.quran.com/translation.jsp?chapter=53&verse=42), final return/arrival.
- **Q5:** Qur'an 99:6, [parallel translations](https://corpus.quran.com/translation.jsp?chapter=99&verse=6), presentation of deeds. D1–D6 numbering is not attributed directly to the passages; the mapping is the founder's interpretation.

Code: [MODEL_CHECK.py](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/verification/ZAMAN-01/v17-r02/MODEL_CHECK.py). Actual result: [MODEL-CHECK.json](https://veysieken000-ctrl.github.io/zanistarast-ai-native-model/verification/ZAMAN-01/v17-r02/MODEL-CHECK.json). Earlier r01 sampling, tank and cage calculations are not counted as independent repetitions of these new models.

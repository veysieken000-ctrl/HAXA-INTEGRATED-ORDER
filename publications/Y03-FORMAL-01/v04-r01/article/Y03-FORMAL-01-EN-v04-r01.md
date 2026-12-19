# Composition, Revisable Verification and Termination in Zanistarast Operators

Veysi yê MALA SAF

## Abstract

A research assessment can combine checks on what a record describes, the grounds of a claim, the use of resources, the authority to act and the appraisal of results. This article specifies typed composition for the corresponding Hebûn, Zanabûn, Mabûn, Rabûn and Rasterast operations. A stage returns success, reasoned failure or an unresolved result, together with an ordered report. Composition is associative and has identities among finitely returning operations that obey the interface. A chain of successes preserves a stated property when each stage supplies a local contract and each transition meets the next precondition. An append-only assessment record lets the current decision reopen while the earlier appraisal remains recoverable. A finite positive support calculus derives the least closure from warranted roots and bounds the claims to review after a root is withdrawn. Finite return requires local termination or a bounded interpreter whose steps and final reporting terminate. Fuel exhaustion produces an unresolved result, while a completed result at the budget boundary is retained. The proofs and finite checks specify an inspectable interface for a particular methodological use of Zanistarast.

**Keywords:** Zanistarast, typed composition, Rasterast, revisable verification, positive support, termination.

## 1. Research question

I ask when operations with different responsibilities can compose, what a successful chain establishes and how its decision can reopen. A mathematically correct resource plan can still lack authorization. A coherent record can contain an inadequately supported factual claim. A completed appraisal can cease to support a decision when its grounds change. A sequence of five stages can also wait forever if one stage never returns. These cases give distinct obligations of interface compatibility, preservation of specified properties, grounds for current support and finite return.

The Zanistarast Synthesis links what exists, how a claim is known and how an inquiry is corrected [7]. Rasterast makes the source of a claim, its objections and the consequences of a correction traceable [8]. The analysis uses the distinction between state and score and preserves the distinctions among type, unit, closure and stability in L6-02 [10, §§2, 5–6]. A25 illustrates why competence, authority and other eligibility conditions have to be established within a resource plan [11, §7.1]. I give conditions for composition and preservation, a rule separating historical evidence from current appraisal, and bounded conditions for return. The formal tools have precedents in Hoare's precondition and postcondition reasoning [1], Moggi's treatment of computations with effects [2], Doyle's maintenance of reasons [3], the logic of theory change [4], well-founded descent [5] and the least-fixed-point semantics of positive rules [6]. The contribution is a contract that enables these obligations to be applied together to the operators considered here.

## 2. Framework and mathematical objects

### 2.1 Operations and their scope

Hebûn examines the ontological standing and relations of the object described by a record. Zanabûn examines how a knowing subject reaches a result concerning a specified object and what warrants its acceptance. The technical second knower concerns the established truth counterpart of that result (H02, §3.2). Testimony or agreement can supply material for appraisal. The number of agreeing people alone gives no such warrant [7, §5]. Mabûn concerns resources and their relations to needs and contributions. Rabûn concerns authority, procedure and obligations. Rasterast relates reading, monitoring, criticism, evaluation and correction [7, §§6, 8] [8].

I use H, Z, M, B and S for checks associated with these fields. In this computational order, H checks the candidate record, Z assesses the grounds, M evaluates a resource plan, B checks the conditions for authority and S appraises the resulting record. The resource plan supplies a candidate for B to examine. Legitimacy and authorization retain their own grounds, including applicable procedure and consent where required. Final appraisal can support a decision while its implementation and measured outcomes remain separate events. The operation order serves this model of assessment. The institutional relationships of Rabûn and Mabûn retain the scope specified by the synthesis [7, §8]. Hebûn's account of Ehad as constitutive source concerns the ground of created existence [7, §2]. The model works with assessment records and derives its theorems from the stated structures and rules.

### 2.2 Context, state and result

An appraisal context κ identifies the target and its claim version, the evidence cut-off, the criteria and operation versions, and the relevant authority and execution parameters. Reproduction under a fixed κ requires the external inputs used by each stage to be explicit or reproducibly referenced. Changing the evidence cut-off or budget changes the inputs. Repeating a computation therefore requires access to the recorded inputs and execution conditions.

For $i=0,\ldots,5$, let $X_i$ be the set of records tagged for stage i. A record carries the target identity and version, κ, relevant domain data and references to grounds. $X_0$ is the starting type. Each successful stage supplies a record of its declared output type. Tags identify positions in the chain. Its contracts also include semantic preconditions.

Let E contain reasons for failure, U reasons why a required decision remains unresolved, and W finite sequences of report events. The tags distinguish the alternatives of a disjoint sum:

$$
\operatorname{Res}(X)=(X+E+U)\times W.
$$

**OK(x)** records that the stage's success conditions have been met and makes x available to a compatible next stage. **FAIL(e)** records a demonstrated violation of a declared condition and stops the chain. **UNKNOWN(u)** records insufficient grounds or an unfinished check and also stops the chain. Each return includes an ordered report of the events actually produced. A failed authority test identifies the violated condition. A budget ending before that check finishes establishes an unresolved status.

The mathematical operations considered in the composition proof model finite returns. Operational stages can diverge. Section 5 states the additional hypotheses for an actual execution to return.

## 3. Composition and successful preservation

### 3.1 Composition and laws

Let f map X to Res(Y) and g map Y to Res(Z). If f returns FAIL or UNKNOWN with report a, the composition preserves its tag, payload and report. If f returns OK(y), the composition calls g(y), returns g's tag and payload, and concatenates a with the report b produced by g. With bind denoting this continuation, the definition is:

$$
(g\star f)(x)=\operatorname{bind}(f(x),g).
$$

**Proposition 1.** For finitely returning, type-compatible stages whose observable effects are carried by the declared state and report, composition is associative and has an empty-report identity for each type.

**Proof.** If f stops, both associations return f's result and report. If f succeeds and g stops, both use the same intermediate value, return g's stopping tag and payload and concatenate the first two reports in the same order. If f and g succeed, both call h with the same value and return its result with all three reports. Associativity of sequence concatenation gives the same trace under either bracketing. Thus:

$$
h\star(g\star f)=(h\star g)\star f.
$$

For each type X, let $\eta_X(x)$ be OK(x) with an empty report. Composing on the input side passes x to the operation and prepends an empty report. Composing on the output side returns the successful value with a trailing empty report or passes through the original stopping return. Both identity equations follow.

Changing parentheses preserves stage order. Changing the order can change the result even when both directions are well typed. With f(x) = x + 1 and g(x) = 2x, the two orders at 1 give 4 and 3. The identity supplies an algebraic unit. An application still has to perform its required checks. Operations can emit local evidence records and use the combined sequence to number them globally. Hidden side effects, restarted budgets or effects that depend on bracketing require an expanded semantics before the equality can be applied to them.

### 3.2 Scores, transitions and local contracts

If a stage produces a state-score pair (y, q), the state projection supplies y for the transition check and the score projection supplies q for a stated scalar comparison. A score in [0, 1] carries the meaning established by its construction and calibration. It cannot be added across stages as a common utility without a separate argument for commensurability. When acceptance requires a hard condition J and q at least τ, the hard condition and threshold must both hold. A score of 1 can therefore coexist with a failed authority condition. An unfinished assessment of that condition is marked UNKNOWN. A qualitative check can produce a successful return without a numerical score.

The next operation must also have its precondition met. A record may have the expected plan type while the requested action lies outside the recorded mandate of its holder. That type match admits examination by B. An established violation of authority stops the composition. A missing authoritative decision can yield UNKNOWN. The transition check thus examines admissibility as well as format.

**Proposition 2.** Let the initial record satisfy invariant $J_0$ and the first precondition $P_1$. For each $i=1,\ldots,5$, assume that from an input satisfying $J_{i-1}$ and $P_i$, an OK return has type $X_i$, preserves κ and establishes $J_i$. Every next precondition is entailed by the preceding invariant or established by an explicit transition check. A chain that completes all five operations with success therefore establishes $J_5$.

**Proof.** The initial assumptions supply $J_0$ and $P_1$. The first successful operation establishes $J_1$. Each following transition supplies $P_i$, and the next successful operation establishes $J_i$. Induction yields $J_5$ after the fifth operation. A stopping tag ends this argument at the last established step.

A contract proof establishes the content specified by $J_5$. If $J_5$ states only that the checker emitted OK, a constant checker can satisfy it for a false proposition. If it asserts a substantive fact about the domain, the local contracts need a justified connection to that fact. The declared interface thus separates an operational success from the substantive claim an assessment aims to support.

## 4. Revisable verification

### 4.1 Historical record and current decision

At time t, let $L_t$ be an ordered assessment record and $D_t$ a current decision view. An event in $L_t$ identifies the target version and κ, the relevant grounds and objections, and the resulting appraisal. An appended event sequence $\Delta_t$ gives:

$$
L_{t+1}=L_t\mathbin{\Vert}\Delta_t.
$$

$L_t$ is a prefix of $L_{t+1}$. The current view $D_t$ identifies the applicable decision by target version, criteria and evidence scope. A claim c can initially be supported through ground g. A subsequent assessment establishes that g can no longer be used and finds no adequate alternative. An event records this change. Earlier assessment and its grounds remain in the record, while the current decision becomes open. This construction refutes indefinitely irreversible current acceptance. Reproducing the assessment under its original κ and deciding under changed grounds remain inspectable operations. Prefix preservation is an invariant of this record model. It gives no claim about the cryptographic integrity of a deployed archive.

Citation, background and necessary evidentiary premise are distinct relations. Removing a ground can trigger review of uses that rely on it. An independent sufficient route can preserve a conclusion while the obsolete route remains visible. The model shares the question of how to track reasons with truth maintenance [3] and the problem of changing an active theory with belief revision [4]. Its finite positive rules give the specific consequence relation below. Negative grounds, contradictory propositions or preferences among incompatible contexts require additional rules.

### 4.2 Least positive support and ungrounded cycles

Let V be finite and contain claim identifiers. Let $B\subseteq V$ contain roots already warranted at fixed κ. A rule is a pair (S, c), where $c\in V$ and S is a nonempty, jointly usable subset of V. Joint use is assessed within the same context. Premises from mutually exclusive accounts need a separately justified relation before they can support one conclusion together. Premise-free warrants are represented in B.

Set $K_0=B$ and iterate:

$$
K_{n+1}=K_n\cup\{c:(S,c)\in\mathcal{R},\ S\subseteq K_n\}.
$$

**Proposition 3.** The sequence stabilizes after at most $|V|-|B|$ strict increases and yields the least rule-closed set $K^\ast$ containing B.

**Proof.** Each strict increase adds at least one new member of V. At equality the set is rule-closed. If C is any rule-closed set containing B, it contains $K_0$. Whenever C contains $K_n$, every rule used to obtain $K_{n+1}$ has all its premises in C and hence its conclusion in C. Induction yields $K^\ast\subseteq C$. Since $K^\ast$ is closed and contains B, it is the least such set. This finite result follows the positive least-fixed-point account [6].

Two rules $a\to b$ and $b\to a$ with B empty leave $K^\ast$ empty. If a is independently warranted and belongs to B, both claims are supported. The absence of an external ground prevents a cycle from creating a first acceptance. The closure preserves truth if the roots are true and each applied rule is semantically sound in κ. This conditional claim follows by induction over rounds. Agreement among reports derived from the same erroneous source does not provide independent roots.

### 4.3 Candidate review after withdrawal

**Proposition 4.** Suppose g is withdrawn from B while the positive rule inventory and other roots remain fixed. Any claim lost from the least closure lies in the reflexive reachability set of g along edges from a premise to its rule conclusion.

**Proof.** Monotonicity in the set of roots places the new closure within the old one. In an old derivation of a lost claim, either the claim is the withdrawn root or a rule first deriving it has some premise absent in the new closure. If it had all premises in the new closure, it would still derive the claim. Follow a lost premise back to an earlier round. This descent reaches a lost root, which can only be g, giving a path from g to the claim.

Reachability supplies a review bound. With separate rules $a\to c$ and $b\to c$ and both roots warranted, c retains support through b after a is withdrawn. With a joint rule $\{a,b\}\to c$ and no alternative route, the same withdrawal removes support for c. The bound depends on the inventory containing the relevant rules and the change being the withdrawal of a root under otherwise fixed conditions. A change of rules or context requires tracing the relevant dependencies anew. Within one context, each iteration only adds support. Across contexts, changed grounds can lead to a smaller current closure.

## 5. Termination

**Proposition 5.** A five-stage run that calls each stage at most once terminates on its stated input if each reached call and the overhead for transition, recording and return terminate. If the calls have finite step bounds $b_1,\ldots,b_5$ and the overhead has bound $b_0$, the whole run has bound:

$$
T\le b_0+\sum_{i=1}^{5}b_i.
$$

The result adds the bounds of the executed calls and overhead. The number of stages supplies no bound for a single call. A non-final machine state s with a transition back to s gives a counterexample. Induction keeps the machine in s after any finite number of transitions. Divergence here follows from the transition and absence of a final condition at s, independently of a finite observation.

A bounded interpreter begins with fuel F in the natural numbers. On every iteration it first checks whether the state is final. A final state supplies its declared return. If the state is still non-final and the budget is zero, it returns UNKNOWN with a reason for exhaustion. Otherwise it performs one terminating microstep and consumes one unit of fuel. This order accepts a result attained exactly on step F and recognizes an initially final state with F = 0. Induction on the decreasing fuel proves that at most F steps execute. Termination of the interpreter also requires its finality checks, reporting and return to finish. A wall-clock deadline can bound a running job only where execution can actually be interrupted and a result returned. A model with retries needs a separate attempt bound or comparable well-founded decrease. The fuel argument instantiates a simple natural-number descent in the general setting of termination proofs based on well-founded orderings [5].

For the direct positive-support algorithm, V bounds the outer iterations and the finite rule inventory bounds each scan. Write L for the sum of premise-set sizes. With constant-time membership checks, the number of premise membership inspections is $O((|V|-|B|+1)L)$. Explicit whole-set copying or equality checking can add $O((|V|-|B|+1)|V|)$ operations. The cost of establishing root warrants and reading external evidence is outside this scan bound.

## 6. Reproducible checks

I use synthetic records and bounded enumerations to check the algebra and the algorithm. Four principal fixtures exercise a chain with five successes, a second-stage failure that skips the suffix, the stationary machine that returns UNKNOWN with fuel seven, and an ungrounded two-claim cycle with empty closure.

For composition, each function on the state set {0, 1} assigns one of four outcomes to each input. The possible outcomes are OK(0), OK(1), FAIL and UNKNOWN. This yields 16 table functions. The two bracketings of three such functions are compared at two inputs, giving 16³ × 2 = 8,192 comparisons. The two unit equations for every function and input give 64 comparisons. Two dedicated stopping cases confirm that a suffix is uncalled after either stopping tag. Evaluating the five-stage sequences of constant outcomes on both inputs gives 4⁵ × 2 = 2,048 checks of the call sequence and report. Another 30 type-and-tag comparisons yield five compatible pairs and 25 mismatches. Six graded score cases exercise the hard-condition gate. The history fixture records an initially supported assessment and its reopening while preserving the earlier entry.

For support, use three claim identifiers. Each head has three nonempty premise subsets excluding that head. There are thus nine rules and 2⁹ inventories. The eight possible root sets give 4,096 models. The forward closure is compared with the intersection of all rule-closed sets containing the roots. This separate calculation avoids reliance on the same forward iteration. One withdrawal for each available root yields 2⁹ × 3 × 2² = 6,144 cases. The lost claims are checked against the candidate set of Proposition 4. The model reaches equality within three rounds in this finite grid, counting the equality check. Five additional grounding cases exercise selected rules, including a self-cycle omitted from the nine-rule inventory.

The fuel grid has a repeating machine and a finite machine over budgets 0 through 20, for 42 cases. The repeating machine exercises exhaustion. The finite machine exercises the budget boundary at which a final state becomes available. The accompanying program and results file record these checks and the fixture counts [9]. The comparisons found no mismatches within the stated domains. The numbers concern exhaustive finite test spaces. The analytical proofs establish the propositions under their respective hypotheses. Deployment in an actual institution would require evidence about the implementation, source independence and substantive criteria.

## 7. Conclusion

The interface specifies what each operation receives, what it returns and what a success permits one to conclude. Associativity and identities follow for the stated composition of finitely returning operations. Preservation depends on local contracts and admissible transitions. The least positive closure tests grounded support and bounds the claims to review after a root is withdrawn. An earlier assessment remains recoverable while new evidence can change its current standing. A finite return requires terminating reached operations or a bounded interpreter capable of completing and reporting its steps. Together these conditions make it possible to relate each assessment to its grounds, identify the scope of its decision and locate the conditions for correcting it.

## References

[1] Hoare, C. A. R. (1969). An axiomatic basis for computer programming. *Communications of the ACM*, 12(10), 576–580, 583. https://doi.org/10.1145/363235.363259

[2] Moggi, E. (1991). Notions of computation and monads. *Information and Computation*, 93(1), 55–92. https://doi.org/10.1016/0890-5401(91)90052-4

[3] Doyle, J. (1979). *A Truth Maintenance System*. MIT Artificial Intelligence Laboratory, Memo AIM-521. https://hdl.handle.net/1721.1/5733

[4] Alchourrón, C. E., Gärdenfors, P., & Makinson, D. (1985). On the logic of theory change: Partial meet contraction and revision functions. *The Journal of Symbolic Logic*, 50(2), 510–530. https://doi.org/10.2307/2274239

[5] Dershowitz, N., & Manna, Z. (1979). Proving termination with multiset orderings. In H. A. Maurer (Ed.), *Automata, Languages and Programming*, LNCS 71, 188–202. https://doi.org/10.1007/3-540-09510-1_15

[6] van Emden, M. H., & Kowalski, R. A. (1976). The semantics of predicate logic as a programming language. *Journal of the ACM*, 23(4), 733–742. https://doi.org/10.1145/321978.321991

[7] Veysi yê MALA SAF. *Zanistarast Sentezi*. ANA-SENTEZ-01 v07-r01, §§2, 5, 6, 8.

[8] Veysi yê MALA SAF. *Rasterast in Science and Society: Verification, Truth and Responsible Correction*. H03 v14-r01, especially §§1.4, 3.2, 6.1 and 11.5–11.6.

[9] Veysi yê MALA SAF. *Computational supplement*, Y03-FORMAL-01 v04-r01. `Y03-FORMAL-01-v04-r01-checks.py` and `Y03-FORMAL-01-v04-r01-check-results.json`.

[10] Veysi yê MALA SAF. *What Can Be Combined? Types, Units and Boundaries in the Zanistarast Models*. L6-02 v03, §§2, 5–6.

[11] Veysi yê MALA SAF. *The Mabûn Economic Model: Time, Place, Institutional Development, and the Protection of Individual Capacity*. A25 v04, §7.1.

[12] Veysi yê MALA SAF. *Zanabûn Epistemology*. H02 v13-r01, §3.2.

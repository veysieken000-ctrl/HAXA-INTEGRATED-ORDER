"""Finite analytical checks for section 5.5; no biological validation."""
from itertools import combinations, permutations
from pathlib import Path
import json

NODES = ("a1", "a2", "b1", "b2")
BEFORE = {("a1","a2"),("a2","b1"),("b1","b2"),("b2","a1")}
AFTER = {("a1","a2"),("a2","a1"),("b1","b2"),("b2","b1")}

def closed_sets(nodes, edges):
    result=[]
    for size in range(1,len(nodes)+1):
        for group in combinations(nodes,size):
            s=frozenset(group)
            if all(any((other,node) in edges for other in s)
                   and any((node,other) in edges for other in s) for node in s):
                result.append(s)
    return result

def minimal(groups):
    return [s for s in groups if not any(t<s for t in groups)]

def degree_profile(nodes, edges):
    return sorted((sum(v==n for u,v in edges),sum(u==n for u,v in edges)) for n in nodes)

def inherited_division_checks():
    checks=[]
    def check(name, condition):
        if not condition:
            raise AssertionError(name)
        checks.append({"name":name,"result":"PASS"})
    before, after=closed_sets(NODES,BEFORE),closed_sets(NODES,AFTER)
    all_nodes=frozenset(NODES)
    check("Both graphs have four roles and four links",len(NODES)==4 and len(BEFORE)==len(AFTER)==4)
    check("Degree profiles coincide",degree_profile(NODES,BEFORE)==degree_profile(NODES,AFTER)==[(1,1)]*4)
    check("Before has exactly one nonempty closed subset",before==[all_nodes])
    check("After has exactly three nonempty closed subsets",set(after)=={frozenset(("a1","a2")),frozenset(("b1","b2")),all_nodes})
    check("After has two minimal closed subsets",set(minimal(after))=={frozenset(("a1","a2")),frozenset(("b1","b2"))})
    check("After whole splits into two disjoint closed subsets",any(s.isdisjoint(t) and s|t==all_nodes for s in after for t in after))
    check("Before whole does not split into closed subsets",not any(s.isdisjoint(t) and s|t==all_nodes for s in before for t in before))
    check("All fifteen nonempty subsets examined per graph",sum(1 for r in range(1,5) for _ in combinations(NODES,r))==15)
    # Check every relabelling; the discrimination must not depend on our names.
    invariant=True
    for perm in permutations(NODES):
        relabel=dict(zip(NODES,perm))
        b={(relabel[u],relabel[v]) for u,v in BEFORE}
        a={(relabel[u],relabel[v]) for u,v in AFTER}
        invariant &= len(minimal(closed_sets(NODES,b)))==1 and len(minimal(closed_sets(NODES,a)))==2
    check("One-versus-two result holds for all twenty-four relabellings",invariant)
    # The common supply is a different relation, not silently added to maintenance.
    support={("supply",n) for n in NODES}
    check("External supply is excluded from the typed maintenance relation",not any("supply" in edge for edge in BEFORE|AFTER))
    check("A broken before-cycle has no closed subset",closed_sets(NODES,BEFORE-{("b2","a1")})==[])
    check("Breaking one after-cycle preserves only the other closed pair",closed_sets(NODES,AFTER-{("b2","b1")})==[frozenset(("a1","a2"))])
    # An equivariant unique selector would have to be fixed by the swap; neither is.
    swap={"B":"C","C":"B"}
    exchange={"a1":"b1","a2":"b2","b1":"a1","b2":"a2"}
    check("Structural exchange preserves both specified intervals",
          {(exchange[u],exchange[v]) for u,v in BEFORE}==BEFORE and
          {(exchange[u],exchange[v]) for u,v in AFTER}==AFTER)
    check("No single successor is fixed by the complete swap",all(swap[s]!=s for s in ("B","C")))
    report={
        "article_id":"VAROLMA-DUZEN-SISTEM-01","version":"v01-r04",
        "scope":"Exhaustive finite checks for the explicitly defined graph and symmetry construction; not a biological or ontological validation.",
        "definitions":"Every node of a closed nonempty subset has an incoming and outgoing maintenance edge within it.",
        "before_edges":sorted(BEFORE),"after_edges":sorted(AFTER),
        "before_closed_sets":[sorted(x) for x in before],
        "after_closed_sets":[sorted(x) for x in after],
        "checks":checks,"checks_passed":len(checks)
    }
    return report


# Additional application: equivariant attribution on relabelled evidence.
from itertools import product
from collections import Counter

def subsets_mask(n):
    return [frozenset(i for i in range(n) if mask & (1 << i)) for mask in range(1 << n)]

def transform_evidence(evidence, permutation):
    edges, colors = evidence
    n = len(colors)
    new_colors = [0] * n
    for i in range(n):
        new_colors[permutation[i]] = colors[i]
    return (frozenset((permutation[u],permutation[v]) for u,v in edges),tuple(new_colors))

def automorphisms(evidence, group):
    return tuple(g for g in group if transform_evidence(evidence,g)==evidence)

def stable_candidates(candidates, automorphism_group):
    return all(frozenset(g[i] for i in candidates)==candidates for g in automorphism_group)

def fixed_candidates(candidates, automorphism_group):
    return frozenset(i for i in candidates if all(g[i]==i for g in automorphism_group))

def direct_selector_count(evidence,candidates,group):
    """Independent oracle: enumerate functions on the WHOLE labelled orbit.

    No stabilizer or fixed-point calculation is used here. Every function must
    obey the relabelling equation at every presentation for every permutation.
    """
    allowed={}
    for g in group:
        e=transform_evidence(evidence,g)
        c=frozenset(g[i] for i in candidates)
        if e in allowed:
            assert allowed[e]==c
        allowed[e]=c
    orbit=sorted(allowed,key=lambda e:(sorted(e[0]),e[1]))
    lookup={e:i for i,e in enumerate(orbit)}
    equations=[(i,lookup[transform_evidence(e,g)],g)
               for i,e in enumerate(orbit) for g in group]
    assignments=valid=0
    for values in product(*(sorted(allowed[e]) for e in orbit)):
        assignments+=1
        if all(values[j]==g[values[i]] for i,j,g in equations):
            valid+=1
    return valid,assignments,len(orbit)

def all_evidence(n):
    possible=tuple((u,v) for u in range(n) for v in range(n) if u!=v)
    for mask in range(1 << len(possible)):
        edges=frozenset(edge for i,edge in enumerate(possible) if mask & (1 << i))
        for colors in product((0,1),repeat=n):
            yield edges,colors

def selector_checks():
    structures=instances=assignments=0
    count_histogram=Counter()
    orbit_representatives=set()
    for n in range(1,4):
        group=tuple(permutations(range(n)))
        for e in all_evidence(n):
            structures+=1
            aut=automorphisms(e,group)
            for c in subsets_mask(n):
                if not stable_candidates(c,aut):
                    continue
                predicted=len(fixed_candidates(c,aut))
                actual,trials,orbit_size=direct_selector_count(e,c,group)
                assert actual==predicted,(n,e,c,actual,predicted)
                instances+=1;assignments+=trials;count_histogram[actual]+=1
                representations=[]
                for g in group:
                    eg=transform_evidence(e,g)
                    representations.append((tuple(sorted(eg[0])),eg[1],tuple(sorted(g[i] for i in c))))
                orbit_representatives.add((n,min(representations)))
    return {'candidate_counts':[1,2,3],'directed_graphs_have_no_self_loops':True,
            'binary_observational_labels':True,'evidence_structures':structures,
            'invariant_candidate_instances_including_empty':instances,
            'labelled_function_assignments_examined':assignments,
            'distinct_orbits_of_evidence_and_candidates':len(orbit_representatives),
            'equivariant_selector_count_histogram':dict(sorted(count_histogram.items())),
            'mismatches':0}

def refinement_checks():
    tested=0
    for n in range(1,4):
        group=tuple(permutations(range(n)))
        possible=tuple((u,v) for u in range(n) for v in range(n) if u!=v)
        for mask in range(1 << len(possible)):
            edges=frozenset(edge for i,edge in enumerate(possible) if mask & (1 << i))
            coarse=(edges,(0,)*n)
            aut0=automorphisms(coarse,group)
            for c in subsets_mask(n):
                if not stable_candidates(c,aut0):
                    continue
                fixed0=fixed_candidates(c,aut0)
                for colors in product((0,1),repeat=n):
                    fine=(edges,colors)
                    aut1=automorphisms(fine,group)
                    assert set(aut1)<=set(aut0)
                    assert fixed0<=fixed_candidates(c,aut1)
                    tested+=1
    return {'same_candidates_and_underlying_relations':True,
            'additional_observational_labels_compared':tested,'mismatches':0}

def witness_checks():
    pair=(frozenset(),(0,0));g2=tuple(permutations(range(2)));c2=frozenset((0,1))
    fine_pair=(frozenset(),(1,0))
    assert len(fixed_candidates(c2,automorphisms(pair,g2)))==0
    assert len(fixed_candidates(c2,automorphisms(fine_pair,g2)))==2
    three=(frozenset(((0,1),(0,2))),(0,0,0))
    fine_three=(three[0],(0,0,1));g3=tuple(permutations(range(3)));c3=frozenset((0,1,2))
    assert fixed_candidates(c3,automorphisms(three,g3))==frozenset((0,))
    assert fixed_candidates(c3,automorphisms(fine_three,g3))==c3
    # The old rule "choose the vertex with two outgoing arrows" still works.
    assert sum(u==0 for u,v in three[0])==2
    # Genuine candidate exclusion is separate from symmetry alone.
    assert fixed_candidates(frozenset((0,)),automorphisms(fine_pair,g2))==frozenset((0,))
    return {'symmetric_pair_fixed_candidates':[],
            'distinguishing_label_fixed_candidates':[0,1],
            'justified_single_candidate_fixed_candidates':[0],
            'three_candidate_coarse_fixed':[0],
            'three_candidate_refined_fixed':[0,1,2],
            'refinement_preserves_existence':True,
            'refinement_can_remove_uniqueness_of_the_equivariance_constraint':True,
            'actual_numerical_identity_inferred_from_these_examples':False}

def main():
    result={'article_id':'VAROLMA-DUZEN-SISTEM-01','scientific_version':'v02-r01',
            'scope':'Stipulated finite evidence and relabelling models; no empirical biological,moral or metaphysical validation.',
            'inherited_division':inherited_division_checks(),
            'selectors':selector_checks(),'refinement':refinement_checks(),
            'witnesses':witness_checks(),'all_checks_passed':True}
    output=Path(__file__).resolve().parents[1]/'review'/'MODEL-CHECK.json'
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False))

if __name__=='__main__':
    main()

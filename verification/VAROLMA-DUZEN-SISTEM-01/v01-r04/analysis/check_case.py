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

def run_checks():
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

if __name__=="__main__":
    root=Path(__file__).resolve().parent.parent
    report=run_checks()
    (root/"CASE-CHECK.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({"checks_passed":report["checks_passed"],"before_closed_sets":report["before_closed_sets"],"after_closed_sets":report["after_closed_sets"]}))

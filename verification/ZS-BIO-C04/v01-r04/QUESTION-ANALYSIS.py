"""Question-relative support and observation choice in declared finite models."""
from pathlib import Path
from copy import deepcopy
import json
from fractions import Fraction

def support(states, target, observed):
    known = set().union(*(s["observations"] for s in states))
    if any(v is None for v in observed.values()):
        return {"status": "MISSING_OBSERVATION"}
    if any(k not in known for k in observed):
        return {"status": "UNMODELED_OBSERVATION"}
    compatible = [s for s in states if all(s["observations"].get(k) == v for k,v in observed.items())]
    if not compatible:
        return {"status": "MODEL_CONFLICT"}
    if any(target not in s["targets"] or s["targets"][target] is None for s in compatible):
        return {"status": "INCOMPLETE_TARGET"}
    vals = sorted({s["targets"][target] for s in compatible}, key=str)
    return {"status": "MODEL_CONDITIONAL_UNIQUE" if len(vals)==1 else "UNRESOLVED",
            "values": vals, "compatible": [s["id"] for s in compatible]}

def worst_target_count(states, target, base, measure):
    responses = {s["observations"][measure] for s in states}
    return max(len(support(states,target,{**base,measure:y}).get("values", [])) for y in responses)

def main():
    root = Path(__file__).parent
    cases = json.loads((root/"CONDITIONAL-CASES.json").read_text())
    costs = cases["assay_costs"]
    rows=[]
    all_states={}
    for family in cases["case_families"]:
        base=family["base"]; target=family["target"]
        states=[{"id":family["family"]+"_"+s["id"],
                 "observations":{**base,**s["obs"]},
                 "targets":{target:s["target"],"nuclear_DNA_C":4} if family["family"]=="DNA" else {target:s["target"]}}
                for s in family["states"]]
        all_states[family["family"]]=(states,target,base)
        initial=support(states,target,base)
        gain={}
        for measure,cost in costs.items():
            if cost<=cases["budget"]:
                gain[measure]=Fraction(len(initial["values"])-worst_target_count(states,target,base,measure),cost)
        proposed=max(gain,key=lambda m:(gain[m],-costs[m],m))
        oracle_worst=min(worst_target_count(states,target,base,m) for m,c in costs.items() if c<=cases["budget"])
        fixed=worst_target_count(states,target,base,"cell_image")
        rows.append({"family":family["family"],"target":target,
            "initial_distinct_target_values":len(initial["values"]),
            "selected_measurement":proposed,
            "proposed_worst_remaining_target_values":worst_target_count(states,target,base,proposed),
            "fully_informed_baseline_worst_remaining_target_values":oracle_worst,
            "fixed_cell_image_worst_remaining_target_values":fixed,
            "advantage_over_fully_informed_baseline":False})
    states,target,base=all_states["DNA"]
    unique=support(states,"nuclear_DNA_C",base)
    missing=support(states,target,{**base,"cell_image":None})
    conflict=support(states,target,{**base,"outer_envelope":99})
    unknown_target=support(states,"carbon_balance",base)
    old_answer=support(states,target,{**base,"cell_image":4})
    expanded=deepcopy(states)
    expanded.append({"id":"HYPOTHETICAL_MEASUREMENT_ERROR",
        "observations":{**base,"cell_image":4,"fusion_assay":"not_informative",
            "relight_curve":"not_informative","parentage_record":"not_informative"},
        "targets":{"cell_count":2,"nuclear_DNA_C":4}})
    reopened=support(expanded,target,{**base,"cell_image":4})
    renamed=deepcopy(states)
    for i,s in enumerate(renamed): s["id"]="neutral_"+str(i)
    renamed_answer=support(renamed,target,{**base,"cell_image":4})
    result={
        "article":"ZS-BIO-C04","version":"v01-r04",
        "kind":"EXACT_DECLARED_STATE_ANALYSIS_NOT_EMPIRICAL_EVALUATION",
        "families":rows,
        "same_data_different_question":{
            "DNA_amount_question":unique["status"],
            "cell_count_question":support(states,target,base)["status"]},
        "guards":{"missing_observation":missing["status"],
            "contradictory_observation":conflict["status"],
            "unmodeled_target":unknown_target["status"],
            "before_error_model_extension":old_answer["status"],
            "after_error_model_extension":reopened["status"],
            "label_renaming_preserves_value":old_answer["values"]==renamed_answer["values"]},
        "summary":{"declared_states":8,"case_families":4,
            "equal_information_strong_baseline_ties":sum(r["proposed_worst_remaining_target_values"]==r["fully_informed_baseline_worst_remaining_target_values"] for r in rows),
            "fixed_image_resolves_families":sum(r["fixed_cell_image_worst_remaining_target_values"]==1 for r in rows)},
        "interpretation":"Conditional sufficiency depends on the question; no superiority over an equally informed target-aware baseline is shown.",
        "empirical_performance_claimed":False,
        "biological_mechanism_discovered":False}
    assert all(r["proposed_worst_remaining_target_values"]==1 for r in rows)
    assert result["summary"]["equal_information_strong_baseline_ties"]==4
    assert conflict["status"]=="MODEL_CONFLICT" and missing["status"]=="MISSING_OBSERVATION"
    assert old_answer["status"]=="MODEL_CONDITIONAL_UNIQUE" and reopened["status"]=="UNRESOLVED"
    (root/"ANALYTICAL-CHECK.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps(result["summary"]))

if __name__=="__main__":
    main()

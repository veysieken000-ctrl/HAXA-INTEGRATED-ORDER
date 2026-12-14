"""Audit an identified public processed workbook; does not refit the source model."""
from pathlib import Path
from hashlib import sha1, sha256
import argparse
import json
import pandas as pd

EXPECTED_BLOB = "7032245eb56c7b5b5b02ca257dc727e5bd44b7bd"

def audit(path):
    raw = Path(path).read_bytes()
    blob = sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest()
    if blob != EXPECTED_BLOB:
        raise ValueError("Workbook differs from the identified source snapshot.")
    frame = pd.read_excel(path, sheet_name="Hoja1")
    if list(frame.columns) != ["vol", "ndiv"]:
        raise ValueError("Unexpected workbook schema.")
    numeric = frame.apply(pd.to_numeric, errors="coerce")
    if numeric.isna().any().any():
        raise ValueError("Missing or nonnumeric source value: inspect rather than drop.")
    if not (numeric["vol"] > 0).all():
        raise ValueError("Nonpositive volume.")
    if not (numeric["ndiv"] == numeric["ndiv"].astype(int)).all():
        raise ValueError("Noninteger division count.")
    queries = [
        {"target": "division-number distribution versus vol",
         "status": "VARIABLES_PRESENT; NO_MODEL_REFIT_PERFORMED",
         "fields": ["vol", "ndiv"]},
        {"target": "same particular cellular trajectory through division",
         "status": "NOT_DETERMINED_BY_THIS_EXPORT",
         "missing": ["cell identifiers", "event timestamps", "trajectory links"]},
        {"target": "particular gamete/fusion event and parental identifiers",
         "status": "NOT_DETERMINED_BY_THIS_EXPORT",
         "missing": ["gamete/fusion records", "parent identifiers"]},
        {"target": "organelle-specific inheritance",
         "status": "NOT_DETERMINED_BY_THIS_EXPORT",
         "missing": ["genomic compartment", "parental markers"]},
        {"target": "mating competence and recovery",
         "status": "NOT_DETERMINED_BY_THIS_EXPORT",
         "missing": ["functional assay", "light/nitrogen history"]},
        {"target": "Ehad as constitutive source",
         "status": "ONTOLOGICAL_PREMISE; NOT_A_MEASURED_VARIABLE"}
    ]
    return {
        "article": "ZS-BIO-C04", "version": "v01-r04",
        "kind": "PUBLIC_PROCESSED_TABLE_SCHEMA_AND_DESCRIPTIVE_AUDIT",
        "source_repository": "cavargar/chlamycb",
        "source_commit": "b0a7e6af02de3bc85286e4bbd171332017a02770",
        "source_path": "exp_data.xlsx",
        "source_url": "https://github.com/cavargar/chlamycb/blob/b0a7e6af02de3bc85286e4bbd171332017a02770/exp_data.xlsx",
        "git_blob": blob, "sha256": sha256(raw).hexdigest(), "bytes": len(raw),
        "sheet": "Hoja1", "rows": int(len(frame)), "columns": list(frame.columns),
        "missing_values": {k:int(v) for k,v in numeric.isna().sum().items()},
        "division_count_frequencies": {
            str(int(k)):int(v) for k,v in numeric["ndiv"].value_counts().sort_index().items()},
        "exact_duplicate_pairs": int(numeric.duplicated().sum()),
        "duplicates_removed": False,
        "unique_cell_count_established": False,
        "independence_of_rows_established": False,
        "queries": queries,
        "scope": "Only this flat processed export; the original study and deposited microscopy can contain richer records.",
        "source_background_rule": "Use the experimental protocol before inference; absence of an export column does not erase protocol information about vegetative division.",
        "original_R_code_executed": False,
        "source_model_refitted": False, "raw_images_analysed": False,
        "new_biological_experiment": False, "method_superiority_tested": False,
        "raw_workbook_redistributed_in_revision": False
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("workbook", type=Path)
    args = parser.parse_args()
    result = audit(args.workbook)
    Path(__file__).with_name("PUBLIC-DATA-AUDIT.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({k:result[k] for k in (
        "rows","columns","missing_values","division_count_frequencies",
        "exact_duplicate_pairs","source_model_refitted","method_superiority_tested")}))

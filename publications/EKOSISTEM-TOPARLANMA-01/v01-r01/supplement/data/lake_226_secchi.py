"""Summarize Lake 226 summer Secchi depths transcribed from Cruikshank (1988)."""

import csv
import json
from pathlib import Path
from statistics import mean


def summarize(records):
    northeast = [float(record["northeast_m"]) for record in records]
    southwest = [float(record["southwest_m"]) for record in records]
    differences = [ne - sw for ne, sw in zip(northeast, southwest, strict=True)]
    return {
        "paired_months": len(differences),
        "northeast_mean_m": round(mean(northeast), 6),
        "southwest_mean_m": round(mean(southwest), 6),
        "northeast_minus_southwest_mean_m": round(mean(differences), 6),
        "mean_absolute_paired_difference_m": round(mean(map(abs, differences)), 6),
    }


def main():
    with Path(__file__).with_suffix(".csv").open(encoding="utf-8", newline="") as source:
        records = list(csv.DictReader(source))

    years = sorted({record["year"] for record in records})
    phases = sorted({record["phase"] for record in records})
    by_year = {year: summarize([record for record in records if record["year"] == year]) for year in years}
    by_phase = {
        phase: summarize([record for record in records if record["phase"] == phase]) for phase in phases
    }
    print(json.dumps({"by_year": by_year, "by_phase": by_phase}, indent=2))


if __name__ == "__main__":
    main()

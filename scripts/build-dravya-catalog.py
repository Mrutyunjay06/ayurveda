#!/usr/bin/env python3
"""Build the additive, draft-only Dravya catalog and lazy AFI formulation index."""
from __future__ import annotations

import argparse
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE_DIR = Path("/tmp/audit-age-ayurveda/src/data")
DEFAULT_CATALOG = ROOT / "assets" / "data" / "dravya-catalog.json"
DEFAULT_FORMULATIONS = ROOT / "assets" / "data" / "afi-formulations.json"

AGE_SOURCE = {
    "name": "Jairaj1234-dancer/nighantu",
    "url": "https://github.com/Jairaj1234-dancer/nighantu",
    "doi": "10.5281/zenodo.22805684",
    "license": "CC BY 4.0",
}


def norm_key(value: Any) -> str:
    text = unicodedata.normalize("NFKD", str(value or "")).casefold()
    return "".join(char for char in text if not unicodedata.combining(char) and char.isalnum())


def slugify(value: Any) -> str:
    text = norm_key(value)
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def as_str_list(value: Any) -> List[str]:
    if value is None:
        return []
    values = value if isinstance(value, list) else [value]
    return [str(item).strip() for item in values if str(item).strip()]


def merge_values(current: Any, additions: Iterable[Any]) -> List[Any]:
    values = list(current) if isinstance(current, list) else as_str_list(current)
    seen = {norm_key(value) if not isinstance(value, dict) else json.dumps(value, sort_keys=True) for value in values}
    for item in additions:
        if item is None or item == "":
            continue
        key = norm_key(item) if not isinstance(item, dict) else json.dumps(item, sort_keys=True)
        if key and key not in seen:
            seen.add(key)
            values.append(item)
    return values


def botanical_aliases(value: Any) -> List[str]:
    text = str(value or "").strip()
    if not text:
        return []
    aliases = [re.split(r"\s*\(syn\.\s*", text, maxsplit=1, flags=re.IGNORECASE)[0].rstrip(" )")]
    aliases.extend(re.findall(r"\(syn\.\s*([^)]+)", text, flags=re.IGNORECASE))
    return [alias.strip() for alias in aliases if alias.strip()]


def entry_aliases(entry: dict) -> List[str]:
    return (
        [entry.get("slug"), entry.get("name"), entry.get("botanical_name"), entry.get("english_name")]
        + as_str_list(entry.get("sanskrit_synonyms"))
        + as_str_list(entry.get("afi_crosswalk_synonyms"))
        + as_str_list(entry.get("accepted_botanical_names"))
    )


def build_alias_index(entries: Sequence[dict]) -> Dict[str, set]:
    index: Dict[str, set] = defaultdict(set)
    for entry in entries:
        for alias in entry_aliases(entry):
            key = norm_key(alias)
            if key:
                index[key].add(entry["slug"])
    return index


def unique_match(aliases: Iterable[Any], index: Dict[str, set]) -> Optional[str]:
    matches = set()
    for alias in aliases:
        key = norm_key(alias)
        if key:
            matches.update(index.get(key, set()))
    return next(iter(matches)) if len(matches) == 1 else None


def source_payload_dravyaguna(record: dict) -> dict:
    botanical = botanical_aliases(record.get("botanical"))
    dosha = record.get("dosha") if isinstance(record.get("dosha"), dict) else {}
    pacify = [key.title() for key, value in dosha.items() if value == "decreases"]
    aggravate = [key.title() for key, value in dosha.items() if value == "increases"]
    return {
        "slug": record.get("slug"),
        "name": str(record.get("title") or record.get("slug") or "").strip(),
        "botanical_name": botanical[0] if botanical else "",
        "accepted_botanical_names": botanical[1:],
        "family": "",
        "english_name": "",
        "sanskrit_synonyms": as_str_list(record.get("sanskrit")),
        "part_used": [],
        "main_indications": [],
        "rasa": as_str_list(record.get("rasa")),
        "guna": as_str_list(record.get("guna")),
        "virya": as_str_list(record.get("virya")),
        "vipaka": as_str_list(record.get("vipaka")),
        "pacify": pacify,
        "aggravate": aggravate,
        "tridosha": False,
        "karma_actions": [],
        "prabhava": as_str_list(record.get("prabhava")),
        "dose": [],
        "api_monographs": [],
        "source_records": [f"Age Ayurveda Nighantu: dravyaguna.json#{record.get('slug', '')}"],
        "_match_tiers": (
            [[alias] for alias in botanical]
            + [[record.get("slug")], [record.get("title")]]
            + [[alias] for alias in as_str_list(record.get("sanskrit"))]
        ),
    }


def source_payload_herbs_gen(record: dict) -> dict:
    facts = [fact for fact in record.get("facts", []) if fact.get("src") == "api"]
    monographs = []
    for fact in facts:
        if fact.get("field") != "apiMonograph" or not isinstance(fact.get("value"), dict):
            continue
        value = fact["value"]
        monographs.append({
            "volume": value.get("vol"),
            "title": value.get("title"),
            "part": value.get("part"),
            "printed_name": value.get("printedName"),
            "family": value.get("family"),
            "citation": fact.get("loc"),
        })

    first_monograph = monographs[0] if monographs else {}
    botanical = str(first_monograph.get("printed_name") or "").strip()
    family = str(first_monograph.get("family") or "").strip()
    if not botanical:
        for fact in facts:
            if fact.get("field") == "acceptedName" and isinstance(fact.get("value"), dict):
                botanical = str(fact["value"].get("name") or "").strip()
                family = family or str(fact["value"].get("family") or "").strip()
                break

    terms: Dict[str, List[str]] = defaultdict(list)
    doses = []
    synonyms = [record.get("names", {}).get("sa")]
    synonyms.extend(as_str_list(record.get("names", {}).get("alt")))
    for fact in facts:
        field = fact.get("field")
        value = fact.get("value")
        if field == "sanskritSynonyms":
            synonyms.extend(as_str_list(value))
        elif field in {"rasa", "guna", "virya", "vipaka", "karma", "prabhava"}:
            if isinstance(value, dict):
                terms[field].extend(as_str_list(value.get("terms")))
        elif field == "dose" and isinstance(value, dict) and str(value.get("text") or "").strip():
            doses.append({
                "part": str(value.get("part") or "").strip(),
                "text": str(value["text"]).strip(),
                "source": str(fact.get("loc") or "").strip(),
            })

    parts = [monograph.get("part") for monograph in monographs]
    accepted = []
    for fact in facts:
        if fact.get("field") == "acceptedName" and isinstance(fact.get("value"), dict):
            accepted.append(fact["value"].get("name"))
    names = record.get("names") if isinstance(record.get("names"), dict) else {}
    return {
        "slug": record.get("slug"),
        "name": str(record.get("title") or record.get("slug") or "").strip(),
        "botanical_name": botanical,
        "accepted_botanical_names": accepted,
        "family": family,
        "english_name": str(names.get("en") or "").strip(),
        "sanskrit_synonyms": as_str_list(synonyms),
        "part_used": as_str_list(parts),
        "main_indications": [],
        "rasa": terms["rasa"],
        "guna": terms["guna"],
        "virya": terms["virya"],
        "vipaka": terms["vipaka"],
        "pacify": [],
        "aggravate": [],
        "tridosha": False,
        "karma_actions": [],
        "karma": terms["karma"],
        "prabhava": terms["prabhava"],
        "dose": doses,
        "api_monographs": monographs,
        "source_records": [f"Age Ayurveda Nighantu: herbs-gen.json#{record.get('slug', '')}"],
        "_match_tiers": (
            [[alias] for alias in botanical_aliases(botanical)]
            + [[alias] for item in monographs for alias in botanical_aliases(item.get("printed_name"))]
            + [[record.get("slug")], [record.get("title")]]
            + [[alias] for alias in as_str_list(synonyms)]
        ),
    }


def new_entry(payload: dict, entries: Sequence[dict]) -> dict:
    base = slugify(payload.get("slug") or payload.get("name") or payload.get("botanical_name")) or "herb"
    used = {entry["slug"] for entry in entries}
    slug = base
    suffix = 2
    while slug in used:
        slug = f"{base}-{suffix}"
        suffix += 1
    return {
        "slug": slug,
        "name": payload.get("name") or slug,
        "botanical_name": payload.get("botanical_name") or "",
        "family": payload.get("family") or "",
        "english_name": payload.get("english_name") or "",
        "sanskrit_synonyms": as_str_list(payload.get("sanskrit_synonyms")),
        "afi_crosswalk_synonyms": [],
        "accepted_botanical_names": as_str_list(payload.get("accepted_botanical_names")),
        "part_used": as_str_list(payload.get("part_used")),
        "main_indications": as_str_list(payload.get("main_indications")),
        "rasa": as_str_list(payload.get("rasa")),
        "guna": as_str_list(payload.get("guna")),
        "virya": as_str_list(payload.get("virya")),
        "vipaka": as_str_list(payload.get("vipaka")),
        "pacify": as_str_list(payload.get("pacify")),
        "aggravate": as_str_list(payload.get("aggravate")),
        "tridosha": bool(payload.get("tridosha")),
        "karma_actions": as_str_list(payload.get("karma_actions")),
        "karma": as_str_list(payload.get("karma")),
        "prabhava": as_str_list(payload.get("prabhava")),
        "dose": list(payload.get("dose") or []),
        "api_monographs": list(payload.get("api_monographs") or []),
        "source_records": list(payload.get("source_records") or []),
        "afi_formulations": [],
        "ambiguous_sanskrit_names": [],
        "linked_dravya_slug": None,
        "verification_status": "draft",
    }


def enrich_entry(entry: dict, payload: dict) -> None:
    for field in (
        "sanskrit_synonyms", "accepted_botanical_names", "part_used", "main_indications",
        "rasa", "guna", "pacify", "aggravate", "karma_actions", "prabhava",
        "karma", "dose", "api_monographs", "source_records",
    ):
        entry[field] = merge_values(entry.get(field), payload.get(field, []))
    for field in ("botanical_name", "family", "english_name"):
        if not entry.get(field) and payload.get(field):
            entry[field] = payload[field]
    for field in ("virya", "vipaka"):
        if not entry.get(field) and payload.get(field):
            values = as_str_list(payload[field])
            entry[field] = values[0] if len(values) == 1 else values
    entry["tridosha"] = bool(entry.get("tridosha") or payload.get("tridosha"))


def match_payload(payload: dict, index: Dict[str, set]) -> Tuple[Optional[str], List[str]]:
    for tier in payload.get("_match_tiers", []):
        matches = set()
        for alias in tier:
            key = norm_key(alias)
            if key:
                matches.update(index.get(key, set()))
        if len(matches) == 1:
            return next(iter(matches)), []
        if len(matches) > 1:
            return None, sorted(matches)
    return None, []


def monograph_slug(path: Any) -> Optional[str]:
    match = re.fullmatch(r"/herb/([a-z0-9-]+)/?", str(path or ""))
    return match.group(1) if match else None


def entry_for_monograph(path: Any, botanical: Any, index: Dict[str, set]) -> Optional[str]:
    slug = monograph_slug(path)
    if slug:
        match = unique_match([slug], index)
        if match:
            return match
    return unique_match(botanical_aliases(botanical), index)


def build_crosswalk_groups(crosswalk: dict) -> Dict[str, list]:
    grouped: Dict[str, list] = defaultdict(list)
    for row in crosswalk.get("rows", []):
        key = norm_key(row.get("name"))
        if key:
            grouped[key].append(row)
    return grouped


# Single-species names that appeared ambiguous solely due to formulation/part-used
# variants in the crosswalk rather than genuinely different botanical species.
SINGLE_SPECIES_AFI_OVERRIDES: Dict[str, str] = {
    "sariva": "sariva",
    "amrta": "amrita",
    "pippali mula": "pippali",
    "pippalimula": "pippali",
    "granthika": "pippali",
    "talisa patra": "talisapatra",
    "eranda taila": "eranda",
    "jatipatri": "jatiphala",
    "jiraka kvatha": "jeeraka",
    "taila (tila)": "tila",
}


def enrich_crosswalk_synonyms(entries: list, groups: Dict[str, list]) -> List[dict]:
    index = build_alias_index(entries)
    ambiguous = []
    for key, rows in groups.items():
        if key in SINGLE_SPECIES_AFI_OVERRIDES:
            continue
        targets = sorted({row.get("monograph") for row in rows if row.get("monograph")})
        if len(targets) > 1:
            name = sorted({str(row.get("name") or "").strip() for row in rows if row.get("name")})[0]
            candidate_slugs = sorted({slug for slug in (monograph_slug(target) for target in targets) if slug})
            ambiguous.append({"name": name, "candidate_monographs": targets})
            candidate_entries = set()
            for target in targets:
                for row in rows:
                    if row.get("monograph") == target:
                        candidate = entry_for_monograph(target, row.get("binomial"), index)
                        if candidate:
                            candidate_entries.add(candidate)
            for candidate in candidate_entries:
                entry = next(item for item in entries if item["slug"] == candidate)
                entry["ambiguous_sanskrit_names"] = merge_values(
                    entry.get("ambiguous_sanskrit_names"),
                    [{"name": name, "candidate_monographs": targets}],
                )
                entry["source_records"] = merge_values(
                    entry.get("source_records"), ["Age Ayurveda Nighantu: afi-crosswalk.json"]
                )
            continue

        if len(targets) != 1 or any(row.get("substanceClass") != "plant" for row in rows):
            continue
        target = targets[0]
        matching_rows = [row for row in rows if row.get("monograph") == target]
        target_entry = None
        for row in matching_rows:
            target_entry = entry_for_monograph(target, row.get("binomial"), index)
            if target_entry:
                break
        if not target_entry:
            continue
        entry = next(item for item in entries if item["slug"] == target_entry)
        additions = []
        for row in matching_rows:
            additions.extend([row.get("name"), row.get("printedGloss")])
        entry["afi_crosswalk_synonyms"] = merge_values(entry.get("afi_crosswalk_synonyms"), additions)
        entry["sanskrit_synonyms"] = merge_values(entry.get("sanskrit_synonyms"), additions)
        entry["source_records"] = merge_values(
            entry.get("source_records"), ["Age Ayurveda Nighantu: afi-crosswalk.json"]
        )
    return sorted(ambiguous, key=lambda item: norm_key(item["name"]))


def build_formulations(composition: dict, crosswalk: dict, groups: Dict[str, list], entries: list) -> dict:
    index = build_alias_index(entries)
    crosswalk_rows: Dict[Tuple[str, str], list] = defaultdict(list)
    for row in crosswalk.get("rows", []):
        crosswalk_rows[(str(row.get("formulation") or ""), str(row.get("n") or ""))].append(row)

    formulations = []
    for formulation_id, record in composition.get("records", {}).items():
        ingredients = []
        linked_herbs = set()
        for row in record.get("rows", []):
            number = str(row.get("n") or "")
            matches = crosswalk_rows.get((str(formulation_id), number), [])
            cross = matches[0] if matches else None
            name_key = norm_key(cross.get("name")) if cross else ""
            name_rows = groups.get(name_key, [])
            is_ambiguous = len({item.get("monograph") for item in name_rows if item.get("monograph")}) > 1
            herb_slug = None
            link_status = "unresolved"

            if cross and cross.get("substanceClass") != "plant":
                link_status = "non-plant"
            elif name_key in SINGLE_SPECIES_AFI_OVERRIDES:
                herb_slug = SINGLE_SPECIES_AFI_OVERRIDES[name_key]
                link_status = "resolved_by_single_species_override"
                is_ambiguous = False
            else:
                gloss_match = unique_match([row.get("gloss")], index)
                if gloss_match:
                    herb_slug = gloss_match
                    link_status = "resolved_by_printed_gloss"
                elif cross and not is_ambiguous:
                    monograph_rows = [item for item in name_rows if item.get("monograph")]
                    if len({item.get("monograph") for item in monograph_rows}) == 1:
                        herb_slug = entry_for_monograph(
                            cross.get("monograph"),
                            cross.get("binomial"),
                            index,
                        )
                        if herb_slug:
                            link_status = "resolved"
                if not herb_slug and not is_ambiguous:
                    herb_slug = unique_match([row.get("name")], index)
                    if herb_slug:
                        link_status = "resolved_by_name"
                if is_ambiguous and not herb_slug:
                    link_status = "ambiguous"

            ingredient = {
                "number": row.get("n"),
                "name": row.get("name") or "",
                "gloss": row.get("gloss"),
                "part": row.get("part"),
                "quantity": row.get("quantity"),
                "link_status": link_status,
            }
            if herb_slug:
                ingredient["herb_slug"] = herb_slug
                linked_herbs.add(herb_slug)
            if is_ambiguous:
                ingredient["ambiguous_name"] = True
                ingredient["ambiguous_candidates"] = sorted({
                    target for item in name_rows if item.get("monograph")
                    for target in [item["monograph"]]
                })
            if row.get("illegible"):
                ingredient["illegible"] = True
            if row.get("ocrCorrected"):
                ingredient["source_note"] = row["ocrCorrected"]
            ingredients.append(ingredient)

        item = {
            "id": str(formulation_id),
            "name": str(record.get("entryHeading") or formulation_id),
            "afi_part": str(record.get("afiPart") or ""),
            "entry_number": str(record.get("entryNumber") or ""),
            "classical_citation": str(record.get("classicalSource") or ""),
            "ingredients": ingredients,
        }
        formulations.append(item)
        for entry in entries:
            if entry["slug"] in linked_herbs:
                entry["afi_formulations"] = merge_values(
                    entry.get("afi_formulations"), [item["id"]]
                )

    return {
        "source": AGE_SOURCE,
        "license": "CC BY 4.0",
        "count": len(formulations),
        "formulations": formulations,
    }


def build_catalog(base: dict, dravyaguna: dict, herbs_gen: list, crosswalk: dict, composition: dict) -> Tuple[dict, dict, int]:
    entries = [dict(entry) for entry in base.get("entries", [])]
    if not entries:
        raise ValueError("Base Dravya catalog must contain entries")
    for entry in entries:
        entry.setdefault("afi_crosswalk_synonyms", [])
        entry.setdefault("accepted_botanical_names", [])
        entry.setdefault("prabhava", [])
        entry.setdefault("karma", [])
        entry.setdefault("dose", [])
        entry.setdefault("api_monographs", [])
        entry.setdefault("source_records", [])
        entry.setdefault("afi_formulations", [])
        entry.setdefault("ambiguous_sanskrit_names", [])
        if not entry["source_records"]:
            entry["source_records"] = ["sciencewithsaucee-sudo/herb-database v2.0"]

    groups = build_crosswalk_groups(crosswalk)
    enrich_crosswalk_synonyms(entries, groups)
    added = 0
    merge_ambiguities = []
    for source_records, payload_builder in (
        (
            [record for record in dravyaguna.get("entries", []) if record.get("kind") == "herb"],
            source_payload_dravyaguna,
        ),
        (herbs_gen, source_payload_herbs_gen),
    ):
        for record in source_records:
            payload = payload_builder(record)
            index = build_alias_index(entries)
            match, candidates = match_payload(payload, index)
            if match:
                target = next(entry for entry in entries if entry["slug"] == match)
                enrich_entry(target, payload)
            elif candidates:
                merge_ambiguities.append({
                    "name": payload.get("name"),
                    "source_records": payload.get("source_records", []),
                    "existing_candidates": candidates,
                    "status": "not merged: normalized aliases match multiple catalog entries",
                })
            else:
                target = new_entry(payload, entries)
                entries.append(target)
                added += 1

    ambiguous_names = enrich_crosswalk_synonyms(entries, groups)
    formulations = build_formulations(composition, crosswalk, groups, entries)
    by_slug = {entry["slug"]: entry for entry in entries}
    for entry in entries:
        entry["afi_formulations"] = sorted(set(entry.get("afi_formulations", [])))

    doc = dict(base)
    source = dict(doc.get("source") or {})
    source["note"] = (
        "Legacy raw `prabhav` remains stored as `karma_actions` and is displayed as draft Prabhāva; "
        "API `prabhava` values are kept separately."
    )
    doc.update({
        "generated_by": "scripts/build-dravya-catalog.py",
        "source": source,
        "verification_status": "draft",
        "verified_count": 0,
        "total_entries": len(entries),
        "entries": entries,
        "additional_sources": [AGE_SOURCE],
        "source_counts": {
            "dravyaguna_herbs": sum(record.get("kind") == "herb" for record in dravyaguna.get("entries", [])),
            "herbs_gen_records": len(herbs_gen),
            "afi_crosswalk_names": int(crosswalk.get("summary", {}).get("distinctNames", 0)),
            "afi_ambiguous_names": len(ambiguous_names),
        },
        "ambiguous_sanskrit_names": ambiguous_names,
        "source_merge_ambiguities": merge_ambiguities,
    })
    validate_catalog(doc, formulations)
    return doc, formulations, added


def validate_catalog(doc: dict, formulations: dict) -> None:
    entries = doc.get("entries")
    assert doc.get("schema_version") == 1
    assert doc.get("verification_status") == "draft"
    assert doc.get("verified_count") == 0
    assert isinstance(entries, list) and len(entries) >= 490, f"Expected at least 490 entries, got {len(entries) if isinstance(entries, list) else type(entries)}"
    assert doc.get("total_entries") == len(entries)
    assert len({entry.get("slug") for entry in entries}) == len(entries), "Catalog slugs must be unique"
    assert len(doc.get("ambiguous_sanskrit_names", [])) == 19, "Expected the 19 ambiguous AFI names"
    assert doc.get("source_counts", {}).get("afi_crosswalk_names") == 701
    assert doc.get("source_counts", {}).get("afi_ambiguous_names") == 19
    assert AGE_SOURCE in doc.get("additional_sources", []), "Age Ayurveda attribution is required"

    ids = {item.get("id") for item in formulations.get("formulations", [])}
    assert formulations.get("count") == len(ids) == 109, "Expected 109 unique AFI formulations"
    assert formulations.get("license") == "CC BY 4.0"
    assert formulations.get("source") == AGE_SOURCE, "AFI source attribution is required"
    assert all(item.get("classical_citation") for item in formulations["formulations"]), "Every formulation needs a classical citation"
    for entry in entries:
        assert entry.get("verification_status") == "draft", f"{entry.get('slug')} must stay draft"
        assert "prabhav" not in entry, f"{entry.get('slug')} must not retain raw prabhav"
        assert isinstance(entry.get("prabhava"), list), f"{entry.get('slug')} has an invalid Prabhāva field"
        assert isinstance(entry.get("karma_actions"), list), f"{entry.get('slug')} missing karma_actions list"
        assert isinstance(entry.get("sanskrit_synonyms"), list)
        assert isinstance(entry.get("afi_formulations"), list)
        assert set(entry["afi_formulations"]).issubset(ids), f"{entry.get('slug')} references an unknown AFI formulation"
    linked = {entry.get("linked_dravya_slug") for entry in entries if entry.get("linked_dravya_slug")}
    assert {"amalaki", "haritaki", "vibhitaki"}.issubset(linked), f"Missing pilot cross-links: {linked}"


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build or validate the draft Dravya catalog and AFI index.")
    parser.add_argument("--source-dir", type=Path, default=DEFAULT_SOURCE_DIR)
    parser.add_argument("--base", type=Path, default=DEFAULT_CATALOG, help="Existing catalog to enrich")
    parser.add_argument("--out", type=Path, default=DEFAULT_CATALOG)
    parser.add_argument("--formulations-out", type=Path, default=DEFAULT_FORMULATIONS)
    parser.add_argument("--check", action="store_true", help="Validate generated outputs without reading source files")
    args = parser.parse_args()

    if args.check:
        catalog = read_json(args.out)
        formulations = read_json(args.formulations_out)
        validate_catalog(catalog, formulations)
        print(f"OK  {args.out} ({catalog['total_entries']} draft herbs); {formulations['count']} AFI formulations; 0 verified")
        return 0

    sources = {
        "dravyaguna": read_json(args.source_dir / "dravyaguna.json"),
        "herbs_gen": read_json(args.source_dir / "gen" / "herbs-gen.json"),
        "crosswalk": read_json(args.source_dir / "afi-crosswalk.json"),
        "composition": read_json(args.source_dir / "composition.json"),
    }
    catalog, formulations, added = build_catalog(
        read_json(args.base),
        sources["dravyaguna"],
        sources["herbs_gen"],
        sources["crosswalk"],
        sources["composition"],
    )
    write_json(args.out, catalog)
    write_json(args.formulations_out, formulations)
    print(
        f"Wrote {args.out} ({catalog['total_entries']} draft herbs, {added} added, "
        f"0 verified, {args.out.stat().st_size:,} bytes); "
        f"{formulations['count']} AFI formulations ({args.formulations_out.stat().st_size:,} bytes)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Audit CDS English Mock 01 and rehearse or import an approved draft on staging or production.

Reads the CDS-ENG-M01-V1 review workbook (sheets: Final Paper, Passages, Blind-solve,
Validation checklist). Reading passages are embedded in each question's stem as
stem.passage {id, text}; the learner serializer allow-lists exactly those keys.
Shares the digest, staging and redirect guards of import_cds_gk_m01.py.
"""
import argparse
from collections import Counter
import io
import json
import os
from pathlib import Path
import re
from urllib.error import URLError
from urllib.request import Request, build_opener
from zipfile import ZipFile

from openpyxl import load_workbook

from import_cds_gk_m01 import (
    NoRedirects, digest, json_bytes, nonempty, normalized, require, whole_number,
)

STAGING_PROJECT = "pxfstrzceyxnweeaydvz"
PRODUCTION_PROJECT = "afhwegrxnvgsqbqadvwr"

CODE = "CDS-ENG-M01-V1"
PAPER = "cds-english"
HEADER = (
    "Q", "Section", "Topic", "Sub-type", "Passage", "Question", "A", "B", "C", "D", "Answer",
    "Explanation", "Difficulty", "Derivation", "Parent PYQ ids", "Source note",
)
PASSAGE_HEADER = ("Passage", "Used by Q", "Title (internal)", "Text", "Words")
BLIND_HEADER = ("Q", "Passage", "Question", "A", "B", "C", "D", "Solver answer",
                "Solver confidence (H/M/L)", "Solver note")
# Section counts approved by the founder on 29 Nov 2026 (2026 pattern); enforced again by the
# mock_publication_gate trigger, which compares subject counts with mock_tests.blueprint.
BLUEPRINT = {"Vocabulary": 60, "Grammar": 30, "Reading Comprehension": 20, "Sentence Organisation": 10}
TOPICS = {
    "Synonyms": 40, "Antonyms": 10, "Idioms and Phrases": 10, "Sentence Improvement": 15,
    "Spotting Errors": 5, "Fill in the Blanks": 10, "Comprehension Passages": 20,
    "Ordering of Sentences in a Passage": 10,
}
DIFFICULTIES = {"Easy", "Moderate", "Hard"}
DERIVATION_MIN = {"ORIGINAL": 0, "VARIANT": 1, "FUSION": 2}
PARENT = re.compile(r"CDS_(?:I|II)_\d{4}_ENG_\d{3}")
MAX_PASSAGE_CHARS = 6000  # mirrors frontend/src/lib/mock/serialize.ts
REQUIRED_GATES = {"1", "2", "3", "4", "5", "6"}


def table(workbook, name, header, count=None):
    require(name in workbook.sheetnames, f"Missing worksheet {name}")
    sheet = workbook[name]
    require(sheet.sheet_state == "visible", f"Hidden worksheet {name}")
    require(not any(cell.data_type in {"f", "e"} for row in sheet for cell in row),
            f"Formula or Excel error in {name}")
    rows = list(sheet.values)
    require(rows and tuple(rows[0][:len(header)]) == header, f"Unexpected headers in {name}")
    body = [tuple(r[:len(header)]) for r in rows[1:] if any(v is not None for v in r)]
    if count is not None:
        require(len(body) == count, f"Unexpected row count in {name}")
    return body


def audit(raw):
    require(len(raw) <= 3_000_000, "Workbook file is too large")
    with ZipFile(io.BytesIO(raw)) as archive:
        require(sum(entry.file_size for entry in archive.infolist()) <= 12_000_000,
                "Expanded workbook is too large")
        require(not any("externallinks/" in n.lower() or "vbaproject" in n.lower()
                        for n in archive.namelist()), "External links or macros are unsupported")
    # Only formula-free sheets are read; report sheets (Blueprint, Answer key) may hold formulas.
    workbook = load_workbook(io.BytesIO(raw), data_only=False, keep_links=False)
    paper = table(workbook, "Final Paper", HEADER, 120)
    passages_rows = table(workbook, "Passages", PASSAGE_HEADER)
    blind = table(workbook, "Blind-solve", BLIND_HEADER, 120)

    passages = {}
    for pid, _used, _title, text, _words in passages_rows:
        require(isinstance(pid, str) and re.fullmatch(r"[A-Z]", pid) and pid not in passages,
                f"Invalid passage id {pid!r}")
        require(nonempty(text) and len(text) <= MAX_PASSAGE_CHARS, f"Invalid passage text {pid}")
        passages[pid] = text.strip()

    questions, stems, review = [], set(), {}
    used_passages = Counter()
    for position, (row, blind_row) in enumerate(zip(paper, blind), start=1):
        (number, subject, topic, subtype, pid, stem, a, b, c, d, answer, explanation,
         difficulty, derivation, parent, source) = row
        require(whole_number(number) and int(number) == position, f"Unexpected paper order at Q{position}")
        number = int(number)
        require(all(map(nonempty, (topic, subtype, stem, a, b, c, d, explanation, source))),
                f"Missing or invalid text at Q{number}")
        require(subject in BLUEPRINT and topic in TOPICS and difficulty in DIFFICULTIES,
                f"Unsupported classification at Q{number}")
        require(answer in ("A", "B", "C", "D"), f"Invalid answer at Q{number}")
        words = len(explanation.split())
        require(30 <= words <= 40, f"Explanation is {words} words at Q{number} (30-40 required)")
        options = [a, b, c, d]
        require(len(set(map(normalized, options))) == 4, f"Duplicate options at Q{number}")
        require(normalized(stem) not in stems, f"Duplicate question stem at Q{number}")
        stems.add(normalized(stem))
        require(tuple(blind_row[:7]) == (number, pid, stem, *options), f"Blind-solve tab mismatch at Q{number}")
        solver = blind_row[7]
        if solver is not None and str(solver).strip().upper() != answer:
            review.setdefault("blind_solve_mismatch", []).append(number)
        parents = [p.strip() for p in parent.split(",")] if parent else []
        minimum = DERIVATION_MIN.get(derivation)
        require(minimum is not None and len(set(parents)) == len(parents) >= minimum
                and all(PARENT.fullmatch(p) for p in parents), f"Invalid parent IDs at Q{number}")
        stem_json = {"text": stem}
        if pid is not None:
            require(pid in passages and topic == "Comprehension Passages", f"Invalid passage link at Q{number}")
            stem_json["passage"] = {"id": f"{CODE}-P{pid}", "text": passages[pid]}
            used_passages[pid] += 1
        questions.append({
            "external_id": f"{CODE}-Q{number:03d}", "paper_id": PAPER,
            "subject": subject, "topic": topic, "subtopic": subtype, "q_pattern": subtype,
            "stem": stem_json, "options": options, "correct_option": answer,
            "explanation": {"text": explanation}, "difficulty": difficulty.upper(),
            "derivation_type": derivation, "parent_pyq_ids": parents, "source_reference": source,
            "validation": {"position": position, "passage": pid},
            "fingerprint_sha256": digest(json_bytes([normalized(stem), sorted(map(normalized, options))])),
            "content_version": 1, "editorial_status": "APPROVED",
        })
    require(set(used_passages) == set(passages) and all(n >= 2 for n in used_passages.values()),
            "Every passage must be used by at least two questions")
    require(Counter(q["subject"] for q in questions) == BLUEPRINT, "Section blueprint mismatch")
    require(Counter(q["topic"] for q in questions) == TOPICS, "Topic blueprint mismatch")
    summary = {
        "workbook_sha256": digest(raw), "question_count": len(questions),
        "answer_counts": dict(Counter(q["correct_option"] for q in questions)),
        "difficulty_counts": dict(Counter(q["difficulty"] for q in questions)),
        "derivation_counts": dict(Counter(q["derivation_type"] for q in questions)),
        "passages": dict(used_passages), "review": review,
    }
    return questions, summary


def check_approval(summary, approval):
    """The founder-signed approval file must name this exact workbook and close every gate."""
    require(isinstance(approval, dict), "Approval must be a JSON object")
    require(approval.get("mock_code") == CODE, "Approval is for a different mock")
    require(approval.get("workbook_sha256") == summary["workbook_sha256"],
            "Approval must match the exact workbook digest")
    require(approval.get("status") == "SIGNED", "Approval is not signed")
    require(nonempty(approval.get("reviewer")), "Approval requires a named reviewer")
    solver = approval.get("blind_solver")
    require(nonempty(solver) and "TO BE RECORDED" not in solver.upper(), "Record the blind solver")
    gates = approval.get("gates")
    require(isinstance(gates, dict) and REQUIRED_GATES <= set(gates) and all(map(nonempty, gates.values())),
            "Approval requires a status for gates 1-6")


def stage(query, project):
    token = os.environ.get("SUPABASE_ACCESS_TOKEN")
    require(nonempty(token), "SUPABASE_ACCESS_TOKEN is required")
    url = f"https://api.supabase.com/v1/projects/{project}/database/query"
    request = Request(url, data=json_bytes({"query": query}),
                      headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
    try:
        with build_opener(NoRedirects()).open(request, timeout=60) as response:
            result = json.load(response)
    except URLError as error:
        raise ValueError(f"Database query failed ({getattr(error, 'code', 'connection error')})") from None
    require(isinstance(result, list), "Database returned an unexpected query result")


def sql(questions, rehearsal):
    payload = json_bytes(questions).hex()
    blueprint = json_bytes(BLUEPRINT).hex()
    body = Path(__file__).with_suffix(".sql").read_text(encoding="utf-8")
    return (body.replace("@QUESTIONS@", payload).replace("@BLUEPRINT@", blueprint)
            .replace("@REHEARSAL@", "true" if rehearsal else "false"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--rehearse", action="store_true")
    mode.add_argument("--stage-draft", type=Path, metavar="APPROVAL_JSON")
    parser.add_argument("--target", choices=("staging", "production"), default="staging",
                        help="database to write to (default: staging)")
    args = parser.parse_args()
    project = STAGING_PROJECT if args.target == "staging" else PRODUCTION_PROJECT
    label = args.target
    questions, summary = audit(args.workbook.read_bytes())
    print(json.dumps(summary, indent=2), flush=True)
    if args.stage_draft:
        check_approval(summary, json.loads(args.stage_draft.read_text(encoding="utf-8")))
        stage(sql(questions, rehearsal=False), project)
        print(f"{CODE} verified as a draft on {label}.")
    elif args.rehearse:
        stage(sql(questions, rehearsal=True), project)
        print(f"{CODE} verified in a {label} transaction and rolled back.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        raise SystemExit(str(error)) from None

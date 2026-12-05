"""Audit CAPF (AC) Paper I Mock 01 and rehearse or import an approved draft on staging or production.

Reads the CAPF-P1-M01-V1 review workbook (sheets: Final Paper, Blind-solve sheet, Answer key,
Validation checklist). Each explanation is stored as {"text", "sources"}; the learner serializer
releases both only after submission. Shares the digest, redirect and staging-first guards of
import_cds_gk_m01.py; the CLI defaults to staging and production needs --target production.
Marking is +2 and -2/3 per question, stored as correct 6, wrong 2, divisor 3 (250 marks for 125 items).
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

CODE = "CAPF-P1-M01-V1"
PAPER = "capf-p1"
HEADER = (
    "Q#", "Subject", "Sub-topic", "Pattern", "Difficulty (author est.)", "Derivation type",
    "Parent PYQ ids", "Related PYQ (not a parent)", "Question", "Option A", "Option B", "Option C",
    "Option D", "Answer", "Explanation", "Explanation words", "Source 1", "Source 2", "Key tag",
)
BLIND_HEADER = ("Q#", "Question", "Option A", "Option B", "Option C", "Option D", "Solver answer",
                "Solver confidence (H/M/L)", "Solver note")
# Locked by the founder on 29 Nov 2026 (subject and pattern mix, source mix); difficulty raised by the
# founder on 4 Dec 2026 from 5/90/30 to 5/78/42. The mock_publication_gate trigger enforces the subject counts.
BLUEPRINT = {
    "Science and Tech": 34, "History": 17, "Economy": 16, "General Mental Ability": 16,
    "Geography": 14, "Polity": 12, "Current Affairs": 8, "Environment": 6, "Security": 2,
}
PATTERNS = {
    "Single MCQ": 63, "Statement Count": 22, "2-Statement Combination": 19,
    "3-Statement Combination": 12, "Match the Following": 6, "Chronology": 3,
}
DIFFICULTY_COUNTS = {"Easy": 5, "Moderate": 78, "Hard": 42}
DERIVATION_COUNTS = {"ORIGINAL": 85, "VARIANT": 28, "FUSION": 12}
DERIVATION_MIN = {"ORIGINAL": 0, "VARIANT": 1, "FUSION": 2}
PARENT = re.compile(r"CAPF_\d{4}_P1_\d{3}")
EXPLANATION_WORDS = (80, 160)  # elaborate by founder request (29 Nov 2026); not the 30-40 word CDS rule
REQUIRED_GATES = {"1", "2", "3", "4", "5", "6"}
LETTER_REFERENCE = re.compile(r"\b[Oo]ptions? [A-D]\b")  # option letters are reshuffled; explain by content
EXPECTED = 125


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
    workbook = load_workbook(io.BytesIO(raw), data_only=False, keep_links=False)
    paper = table(workbook, "Final Paper", HEADER, EXPECTED)
    blind = table(workbook, "Blind-solve sheet", BLIND_HEADER, EXPECTED)

    questions, stems, review = [], set(), {}
    for position, (row, blind_row) in enumerate(zip(paper, blind), start=1):
        (number, subject, topic, pattern, difficulty, derivation, parent, related, stem, a, b, c, d,
         answer, explanation, _words, source1, source2, _tag) = row
        require(whole_number(number) and int(number) == position, f"Unexpected paper order at Q{position}")
        number = int(number)
        require(all(map(nonempty, (topic, stem, a, b, c, d, explanation, source1, source2))),
                f"Missing or invalid text at Q{number}")
        require(subject in BLUEPRINT and pattern in PATTERNS and difficulty in DIFFICULTY_COUNTS,
                f"Unsupported classification at Q{number}")
        require(answer in ("A", "B", "C", "D"), f"Invalid answer at Q{number}")
        words = len(explanation.split())
        require(EXPLANATION_WORDS[0] <= words <= EXPLANATION_WORDS[1],
                f"Explanation is {words} words at Q{number} ({EXPLANATION_WORDS[0]}-{EXPLANATION_WORDS[1]} required)")
        require(not LETTER_REFERENCE.search(explanation), f"Explanation refers to an option letter at Q{number}")
        options = [a, b, c, d]
        require(len(set(map(normalized, options))) == 4, f"Duplicate options at Q{number}")
        require(normalized(stem) not in stems, f"Duplicate question stem at Q{number}")
        stems.add(normalized(stem))
        require(tuple(blind_row[:6]) == (number, stem, *options), f"Blind-solve tab mismatch at Q{number}")
        solver = blind_row[6]
        if solver is not None and str(solver).strip() != "" and str(solver).strip().upper() != answer:
            review.setdefault("blind_solve_mismatch", []).append(number)
        parents = [p.strip() for p in parent.split(",")] if parent else []
        minimum = DERIVATION_MIN.get(derivation)
        require(minimum is not None and len(set(parents)) == len(parents) >= minimum
                and all(PARENT.fullmatch(p) for p in parents), f"Invalid parent IDs at Q{number}")
        if related:
            require(all(PARENT.fullmatch(p.strip()) for p in related.split(",")), f"Invalid related PYQ ids at Q{number}")
        questions.append({
            "external_id": f"{CODE}-Q{number:03d}", "paper_id": PAPER,
            "subject": subject, "topic": topic, "subtopic": topic, "q_pattern": pattern,
            "stem": {"text": stem}, "options": options, "correct_option": answer,
            "explanation": {"text": explanation, "sources": [source1.strip(), source2.strip()]},
            "difficulty": difficulty.upper(), "derivation_type": derivation, "parent_pyq_ids": parents,
            "source_reference": f"{source1.strip()} | {source2.strip()}",
            "validation": {"position": position},
            "fingerprint_sha256": digest(json_bytes([normalized(stem), sorted(map(normalized, options))])),
            "content_version": 1, "editorial_status": "APPROVED",
        })
    require(Counter(q["subject"] for q in questions) == BLUEPRINT, "Subject blueprint mismatch")
    require(Counter(q["q_pattern"] for q in questions) == PATTERNS, "Pattern mix mismatch")
    require(Counter(q["difficulty"].capitalize() for q in questions) == DIFFICULTY_COUNTS, "Difficulty mix mismatch")
    require(Counter(q["derivation_type"] for q in questions) == DERIVATION_COUNTS, "Source mix mismatch")
    require(len({q["fingerprint_sha256"] for q in questions}) == EXPECTED, "Duplicate question fingerprints")
    keys = "".join(q["correct_option"] for q in questions)
    require(not any(keys[i] == keys[i + 1] == keys[i + 2] == keys[i + 3] for i in range(len(keys) - 3)),
            "Four identical answer keys in a row")
    summary = {
        "workbook_sha256": digest(raw), "question_count": len(questions),
        "answer_counts": dict(Counter(q["correct_option"] for q in questions)),
        "difficulty_counts": dict(Counter(q["difficulty"] for q in questions)),
        "derivation_counts": dict(Counter(q["derivation_type"] for q in questions)),
        "review": review,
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
    questions, summary = audit(args.workbook.read_bytes())
    print(json.dumps(summary, indent=2), flush=True)
    if args.stage_draft:
        check_approval(summary, json.loads(args.stage_draft.read_text(encoding="utf-8")))
        stage(sql(questions, rehearsal=False), project)
        print(f"{CODE} verified as a draft on {args.target}.")
    elif args.rehearse:
        stage(sql(questions, rehearsal=True), project)
        print(f"{CODE} verified in a {args.target} transaction and rolled back.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        raise SystemExit(str(error)) from None

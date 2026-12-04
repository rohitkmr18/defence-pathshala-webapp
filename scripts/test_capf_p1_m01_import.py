"""Synthetic workbook coverage for the CAPF Paper I importer. The live paper stays private."""
import io
import unittest

from openpyxl import Workbook

from import_capf_p1_m01 import (
    BLIND_HEADER, BLUEPRINT, CODE, DERIVATION_COUNTS, DIFFICULTY_COUNTS, HEADER, PATTERNS, audit, check_approval, sql,
)

EXPLANATION = " ".join(["word"] * 90)


def spread(counts):
    return [name for name, n in counts.items() for _ in range(n)]


def fixture(edit=lambda rows: None):
    subjects, patterns = spread(BLUEPRINT), spread(PATTERNS)
    difficulties, derivations = spread(DIFFICULTY_COUNTS), spread(DERIVATION_COUNTS)
    rows = []
    for i in range(125):
        derivation = derivations[(i * 7) % 125]
        parent = {"ORIGINAL": None, "VARIANT": f"CAPF_2026_P1_{i + 1:03d}",
                  "FUSION": f"CAPF_2025_P1_{i + 1:03d}, CAPF_2026_P1_{i + 1:03d}"}[derivation]
        rows.append([i + 1, subjects[i], "Synthetic topic", patterns[(i * 11) % 125], difficulties[(i * 13) % 125],
                     derivation, parent, "", f"Question {i + 1}: $import$ stem", "opt a", "opt b", "opt c", "opt d",
                     "ABCD"[(i * 3 + i // 4) % 4], EXPLANATION, 90, "Source one", "Source two", "key:dp_solved"])
    edit(rows)
    wb = Workbook()
    paper = wb.active
    paper.title = "Final Paper"
    paper.append(HEADER)
    for r in rows:
        paper.append(r)
    blind = wb.create_sheet("Blind-solve sheet")
    blind.append(BLIND_HEADER)
    for r in rows:
        blind.append([r[0], r[8], *r[9:13], None, None, None])
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


class AuditTests(unittest.TestCase):
    def test_valid_workbook_matches_the_locked_mix(self):
        questions, summary = audit(fixture())
        self.assertEqual(summary["question_count"], 125)
        self.assertEqual({q["paper_id"] for q in questions}, {"capf-p1"})
        self.assertEqual(questions[0]["explanation"]["sources"], ["Source one", "Source two"])
        self.assertEqual(summary["difficulty_counts"], {"EASY": 5, "MODERATE": 78, "HARD": 42})

    def test_rejects_bad_content(self):
        cases = {
            "short explanation": lambda r: r[0].__setitem__(14, "too short"),
            "option letter in explanation": lambda r: r[0].__setitem__(14, EXPLANATION + " Option A is wrong"),
            "unknown subject": lambda r: r[0].__setitem__(1, "Astrology"),
            "duplicate options": lambda r: r[0].__setitem__(10, "opt a"),
            "missing source": lambda r: r[0].__setitem__(17, None),
            "bad parent": lambda r: r[1].__setitem__(6, "CDS_I_2026_GK_001"),
            "difficulty drift": lambda r: r[0].__setitem__(4, "Hard" if r[0][4] != "Hard" else "Easy"),
            "four equal keys": lambda r: [r[i].__setitem__(13, "A") for i in range(4)],
        }
        for name, edit in cases.items():
            with self.subTest(name), self.assertRaises(ValueError):
                audit(fixture(edit))

    def test_sql_hex_encodes_payload_and_sets_marking(self):
        questions, _ = audit(fixture())
        text = sql(questions, rehearsal=True)
        self.assertNotIn("$import$ ", text.split("decode(")[1][:200])
        self.assertIn("'capf-p1'", text)
        self.assertIn("7200, 125, 6, 2, 3, 250", text)
        self.assertIn("rehearsal constant boolean := true", text)


class ApprovalTests(unittest.TestCase):
    def setUp(self):
        _, self.summary = audit(fixture())
        self.ok = {"mock_code": CODE, "workbook_sha256": self.summary["workbook_sha256"], "status": "SIGNED",
                   "reviewer": "Founder", "blind_solver": "ChatGPT (fresh chat)",
                   "gates": {str(g): "pass" for g in range(1, 7)}}

    def test_signed_matching_approval_passes(self):
        check_approval(self.summary, self.ok)

    def test_rejects_unsigned_or_mismatched(self):
        for key, value in [("status", "DRAFT - not signed"), ("workbook_sha256", "0" * 64),
                           ("blind_solver", "TO BE RECORDED"), ("mock_code", "CDS-GK-M01-V1"),
                           ("gates", {"1": "pass"})]:
            with self.subTest(key), self.assertRaises(ValueError):
                check_approval(self.summary, {**self.ok, key: value})


if __name__ == "__main__":
    unittest.main()

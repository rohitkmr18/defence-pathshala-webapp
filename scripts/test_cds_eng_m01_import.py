"""Synthetic workbook coverage for the CDS English importer. The live paper stays private."""
import io
import unittest

from openpyxl import Workbook

from import_cds_eng_m01 import (
    BLIND_HEADER, BLUEPRINT, CODE, HEADER, PASSAGE_HEADER, TOPICS, audit, check_approval, sql,
)

SECTION = {"Synonyms": "Vocabulary", "Antonyms": "Vocabulary", "Idioms and Phrases": "Vocabulary",
           "Sentence Improvement": "Grammar", "Spotting Errors": "Grammar", "Fill in the Blanks": "Grammar",
           "Comprehension Passages": "Reading Comprehension",
           "Ordering of Sentences in a Passage": "Sentence Organisation"}
EXPLANATION = " ".join(["word"] * 32)


def fixture(edit=lambda rows, passages: None):
    rows, n = [], 0
    for topic, count in TOPICS.items():
        for i in range(count):
            n += 1
            pid = ("A" if i < 5 else "B") if topic == "Comprehension Passages" and i < 10 else None
            rows.append([n, SECTION[topic], topic, "Synthetic", pid, f"Question {n}: __word__ $import$",
                         "opt a", "opt b", "opt c", "opt d", "ABCD"[n % 4], EXPLANATION, "Moderate",
                         "ORIGINAL", None, "Original item"])
    passages = [["A", "x", "Title A", "Passage A text.\n\nSecond paragraph.", 5],
                ["B", "y", "Title B", "Passage B text.", 3]]
    edit(rows, passages)
    wb = Workbook()
    paper = wb.active
    paper.title = "Final Paper"
    paper.append(HEADER)
    for r in rows:
        paper.append(r)
    ps = wb.create_sheet("Passages")
    ps.append(PASSAGE_HEADER)
    for p in passages:
        ps.append(p)
    blind = wb.create_sheet("Blind-solve")
    blind.append(BLIND_HEADER)
    for r in rows:
        blind.append([r[0], r[4], r[5], *r[6:10], r[10], None, None])
    report = wb.create_sheet("Answer key")
    report.append(["Q", "Answer"])
    report.append([1, "=1+1"])  # formulas in report sheets are tolerated
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


class AuditTests(unittest.TestCase):
    def test_valid_workbook_embeds_passages_and_matches_blueprint(self):
        questions, summary = audit(fixture())
        self.assertEqual(summary["question_count"], 120)
        self.assertEqual(summary["passages"], {"A": 5, "B": 5})
        rc = [q for q in questions if "passage" in q["stem"]]
        self.assertEqual(len(rc), 10)
        self.assertEqual(rc[0]["stem"]["passage"], {"id": f"{CODE}-PA", "text": "Passage A text.\n\nSecond paragraph."})
        self.assertEqual({q["paper_id"] for q in questions}, {"cds-english"})
        self.assertEqual(sum(BLUEPRINT.values()), 120)

    def test_rejects_bad_content(self):
        cases = {
            "short explanation": lambda r, p: r[0].__setitem__(11, "too short"),
            "unknown topic": lambda r, p: r[0].__setitem__(2, "Cloze Test"),
            "duplicate options": lambda r, p: r[0].__setitem__(7, "opt a"),
            "bad parent": lambda r, p: (r[0].__setitem__(13, "VARIANT"), r[0].__setitem__(14, "CDS_I_2026_GK_001")),
            "missing passage": lambda r, p: p.pop(),
            "passage on non-RC": lambda r, p: r[0].__setitem__(4, "A"),
            "passage too long": lambda r, p: p[0].__setitem__(3, "x" * 6001),
        }
        for name, edit in cases.items():
            with self.subTest(name), self.assertRaises(ValueError):
                audit(fixture(edit))

    def test_sql_hex_encodes_payload(self):
        questions, _ = audit(fixture())
        text = sql(questions, rehearsal=True)
        self.assertNotIn("$import$ ", text.split("decode(")[1][:200])
        self.assertIn("'cds-english'", text)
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

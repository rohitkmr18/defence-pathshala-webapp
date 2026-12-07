"""
Tests for Google Sheets -> Supabase Dataset Sync System.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import jwt
import pandas as pd
import pytest
from fastapi.testclient import TestClient

from app.core import security
from app.core.supabase import supabase
from app.core.config import settings
from app.main import app
from app.services.sync_dataset import (
    DatasetSyncError,
    download_worksheet_csv,
    normalize_questions_dataframe,
)
from app.services.validate_dataset import validate_dataset

client = TestClient(app)
ADMIN_ID = "00000000-0000-4000-8000-000000000001"


def human_headers(**claims):
    payload = {
        "sub": ADMIN_ID,
        "iss": security.ISSUER,
        "aud": "authenticated",
        "role": "authenticated",
        "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
        **claims,
    }
    return {"Authorization": f"Bearer {jwt.encode(payload, settings.supabase_jwt_secret, algorithm='HS256')}"}


@pytest.fixture
def dataset_role(monkeypatch):
    lookup = SimpleNamespace(role="admin", error=None, returned_error=None, reads=0)
    original_table = supabase.table

    class Profiles:
        def select(self, fields):
            assert fields == "role"
            return self

        def eq(self, field, value):
            assert field == "id" and value == ADMIN_ID
            return self

        def execute(self):
            lookup.reads += 1
            if lookup.error:
                raise lookup.error
            rows = [] if lookup.role is None else [{"role": lookup.role}]
            return SimpleNamespace(data=rows, error=lookup.returned_error)

    monkeypatch.setattr(supabase, "table", lambda name: Profiles() if name == "profiles" else original_table(name))
    monkeypatch.setattr(settings, "google_sheet_id", "offline-sheet")
    return lookup



def create_sample_row(**overrides) -> dict:
    row = {
        "question_id": "TEST_2025_P1_001",
        "exam": "CDS",
        "year": 2025,
        "cycle": "I",
        "paper": "Paper 1",
        "q_num": 1,
        "subject": "Polity",
        "topic": "Fundamental Rights",
        "subtopic": "Article 21",
        "theme": "Constitutional Law",
        "question": "Which article guarantees protection of life and personal liberty?",
        "opt_a": "Article 19",
        "opt_b": "Article 21",
        "opt_c": "Article 22",
        "opt_d": "Article 23",
        "q_type": "Factual",
        "q_pattern": "Single MCQ",
        "llm_opt": "B",
        "official_opt": "B",
        "final_opt": "B",
        "key_discrepancy": False,
        "explanation": "Article 21 guarantees protection of life and personal liberty.",
        "source": "Official UPSC",
        "is_negative": True,
        "tags": "polity, constitution",
        "verified_status": "Verified",
        "static_current_link": "Static",
        "difficulty_score": 45.0,
        "difficulty_category": "Moderate",
    }
    row.update(overrides)
    return row


# -----------------------------------------------------------------------------
# 1. Validation Service Tests
# -----------------------------------------------------------------------------


def test_validate_dataset_valid() -> None:
    df = pd.DataFrame([create_sample_row()])
    result = validate_dataset(df)
    assert result["valid"] is True
    assert len(result["errors"]) == 0
    assert result["total_rows"] == 1


def test_validate_dataset_empty() -> None:
    df = pd.DataFrame()
    result = validate_dataset(df)
    assert result["valid"] is False
    assert any("empty" in e.lower() for e in result["errors"])


def test_validate_dataset_missing_columns() -> None:
    row = create_sample_row()
    del row["final_opt"]
    df = pd.DataFrame([row])
    result = validate_dataset(df)
    assert result["valid"] is False
    assert any("missing required column" in e.lower() for e in result["errors"])


def test_validate_dataset_blank_question_id() -> None:
    rows = [create_sample_row(question_id=""), create_sample_row(question_id=None)]
    df = pd.DataFrame(rows)
    result = validate_dataset(df)
    assert result["valid"] is False
    assert any("blank or null question_id" in e.lower() for e in result["errors"])


def test_validate_dataset_duplicate_question_id() -> None:
    rows = [
        create_sample_row(question_id="DUP_001", q_num=1),
        create_sample_row(question_id="DUP_001", q_num=2),
    ]
    df = pd.DataFrame(rows)
    result = validate_dataset(df)
    assert result["valid"] is False
    assert any("duplicate question_id" in e.lower() for e in result["errors"])


def test_validate_dataset_difficulty_score_out_of_bounds() -> None:
    rows = [
        create_sample_row(question_id="Q1", difficulty_score=-5),
        create_sample_row(question_id="Q2", difficulty_score=105),
    ]
    df = pd.DataFrame(rows)
    result = validate_dataset(df)
    assert result["valid"] is False
    assert any("outside 0-100" in e.lower() for e in result["errors"])


def test_validate_dataset_invalid_final_opt() -> None:
    df = pd.DataFrame([create_sample_row(final_opt="E")])
    result = validate_dataset(df)
    assert result["valid"] is False
    assert any("invalid final_opt" in e.lower() for e in result["errors"])


def test_validate_dataset_valid_drop_final_opt() -> None:
    df = pd.DataFrame([create_sample_row(final_opt="DROP")])
    result = validate_dataset(df)
    assert result["valid"] is True


def test_validate_dataset_invalid_verified_status() -> None:
    df = pd.DataFrame([create_sample_row(verified_status="FakeStatus")])
    result = validate_dataset(df)
    assert result["valid"] is False
    assert any("invalid verified_status" in e.lower() for e in result["errors"])


# -----------------------------------------------------------------------------
# 2. Data Normalization Tests
# -----------------------------------------------------------------------------


def test_normalize_questions_dataframe() -> None:
    row = create_sample_row(
        tags="polity, article 21, constitution",
        key_discrepancy="yes",
        is_negative="true",
        difficulty_score="55.5",
        extra_garbage_column="should_be_stripped",
    )
    df = pd.DataFrame([row])
    normalized = normalize_questions_dataframe(df)

    record = normalized.to_dict(orient="records")[0]
    assert record["tags"] == ["polity", "article 21", "constitution"]
    assert record["key_discrepancy"] is True
    assert record["is_negative"] is True
    assert record["difficulty_score"] == 55.5
    assert "extra_garbage_column" not in record


# -----------------------------------------------------------------------------
# 3. Endpoint Security Tests
# -----------------------------------------------------------------------------


def test_sync_dataset_unauthenticated() -> None:
    response = client.post("/admin/sync-dataset")
    assert response.status_code == 401


def test_sync_dataset_invalid_key() -> None:
    response = client.post(
        "/admin/sync-dataset",
        headers={"X-Admin-Key": "invalid_super_secret"},
    )
    assert response.status_code == 401


def test_sync_dataset_with_database_admin_dry_run(monkeypatch, dataset_role, caplog) -> None:
    caplog.set_level("INFO", logger="app.api.routes.admin")
    monkeypatch.setattr("app.api.routes.admin.download_worksheet_csv", lambda **kwargs: pd.DataFrame([create_sample_row()]))
    response = client.post(
        "/admin/sync-dataset?dry_run=true",
        headers={**human_headers(), "X-Actor-Id": "untrusted-actor"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["dry_run"] is True
    assert data["total"] == 1
    assert "inserted" in data
    assert "updated" in data
    assert "duration_seconds" in data
    assert ADMIN_ID in caplog.text
    assert "untrusted-actor" not in caplog.text


def test_sync_stats_unauthenticated() -> None:
    response = client.get("/admin/sync-stats")
    assert response.status_code == 401


def test_sync_stats_with_database_admin(monkeypatch, dataset_role) -> None:
    monkeypatch.setattr("app.api.routes.admin.download_worksheet_csv", lambda **kwargs: pd.DataFrame([create_sample_row()]))
    response = client.get(
        "/admin/sync-stats",
        headers={**human_headers(), "X-Actor-Id": "untrusted-actor"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "current_db_count" in data
    assert "incoming_sheet_count" in data
    assert "new_questions" in data
    assert "updated_questions" in data
    assert data["current_db_count"] == 1
    assert data["incoming_sheet_count"] == 1


def assert_dataset_response(expected, headers):
    assert client.get("/admin/sync-stats", headers=headers).status_code == expected
    assert client.post("/admin/sync-dataset", headers=headers).status_code == expected


@pytest.mark.parametrize("claims", [
    {},
    {"user_metadata": {"role": "admin"}},
    {"app_metadata": {"role": "admin"}},
    {"email": "administrator@fixture.invalid"},
])
def test_direct_dataset_rejects_student_and_untrusted_claims(dataset_role, claims):
    dataset_role.role = "student"
    assert_dataset_response(403, human_headers(**claims))
    assert dataset_role.reads == 2


@pytest.mark.parametrize("profile_role", [None, "owner", "ADMIN"])
def test_direct_dataset_rejects_missing_and_invalid_profile_roles(dataset_role, profile_role):
    dataset_role.role = profile_role
    assert_dataset_response(403, human_headers())


def test_direct_dataset_denies_role_lookup_errors_and_revoked_admin(monkeypatch, dataset_role):
    monkeypatch.setattr("app.api.routes.admin.download_worksheet_csv", lambda **kwargs: pd.DataFrame([create_sample_row()]))
    session = human_headers()
    assert client.get("/admin/sync-stats", headers=session).status_code == 200

    dataset_role.role = "student"
    assert_dataset_response(403, session)
    dataset_role.role = "admin"
    dataset_role.returned_error = {"message": "role lookup failed"}
    assert_dataset_response(403, session)
    dataset_role.error = RuntimeError("database offline")
    assert_dataset_response(403, session)


def test_direct_dataset_denies_machine_credentials_before_database_lookup(dataset_role):
    assert_dataset_response(401, {"Authorization": f"Bearer {settings.supabase_service_role_key}"})
    assert_dataset_response(401, human_headers(role="service_role"))
    assert_dataset_response(401, {"Authorization": "Bearer unrelated-machine-credential"})
    assert_dataset_response(403, human_headers(is_anonymous=True))
    assert dataset_role.reads == 0


@pytest.mark.parametrize("query", ["sheet_id=unapproved-sheet", "worksheet_name=unapproved-tab"])
def test_direct_dataset_rejects_sources_outside_configuration(monkeypatch, dataset_role, query):
    def no_download(**kwargs):
        pytest.fail("Unapproved source reached downloader")

    monkeypatch.setattr("app.api.routes.admin.download_worksheet_csv", no_download)
    assert client.get(f"/admin/sync-stats?{query}", headers=human_headers()).status_code == 403
    assert client.post(f"/admin/sync-dataset?{query}", headers=human_headers()).status_code == 403


def test_dataset_stats_fail_when_live_counts_are_unavailable(monkeypatch, dataset_role):
    def offline(**kwargs):
        raise DatasetSyncError("synthetic upstream error")

    monkeypatch.setattr("app.api.routes.admin.download_worksheet_csv", offline)
    response = client.get("/admin/sync-stats", headers=human_headers())
    assert response.status_code == 502
    assert response.json() == {"detail": "Live dataset statistics unavailable"}

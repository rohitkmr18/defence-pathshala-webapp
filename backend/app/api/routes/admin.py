"""
Admin Endpoints for Dataset Management and Synchronization.
"""

from __future__ import annotations

import logging
import re
import time
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel

from app.core.config import settings
from app.core.security import require_admin
from app.services.sync_dataset import (
    DatasetSyncError,
    download_worksheet_csv,
    get_existing_question_ids,
    sync_dataset_to_supabase,
)
from app.services.validate_dataset import validate_dataset

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/admin", tags=["admin"])


class SyncDatasetResponse(BaseModel):
    success: bool
    inserted: int
    updated: int
    total: int
    dry_run: bool = False
    duration_seconds: float
    worksheet: str


class DatasetStatsResponse(BaseModel):
    current_db_count: int
    incoming_sheet_count: int
    new_questions: int
    updated_questions: int
    sheet_id: str
    worksheet_name: str


def approved_source(sheet_id: str | None, worksheet_name: str | None) -> tuple[str, str]:
    approved_sheet = (settings.google_sheet_id or "").strip()
    approved_worksheet = settings.google_sheet_worksheet.strip()
    if not re.fullmatch(r"[A-Za-z0-9_-]+", approved_sheet) or not approved_worksheet:
        raise HTTPException(status_code=503, detail="Dataset source is not configured")
    if ((sheet_id is not None and sheet_id != approved_sheet)
            or (worksheet_name is not None and worksheet_name != approved_worksheet)):
        raise HTTPException(status_code=403, detail="Dataset source is not approved")
    return approved_sheet, approved_worksheet


@router.get(
    "/sync-stats",
    response_model=DatasetStatsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get current database question count and preview incoming sheet stats",
)
def get_dataset_stats_endpoint(
    worksheet_name: str | None = Query(default=None),
    sheet_id: str | None = Query(default=None),
    admin_id: str = Depends(require_admin),
) -> dict[str, Any]:
    from app.core.supabase import supabase

    sheet_id, worksheet_name = approved_source(sheet_id, worksheet_name)
    try:
        res = supabase.table("questions").select("id", count="exact").limit(1).execute()
        if res.count is None:
            raise DatasetSyncError("Question count unavailable")
        existing_ids = get_existing_question_ids()
        df = download_worksheet_csv(sheet_id=sheet_id, worksheet_name=worksheet_name, timeout=20.0)
        if "question_id" not in df.columns:
            raise DatasetSyncError("Sheet does not contain question IDs")
        incoming_ids = set(df["question_id"].dropna().astype(str).str.strip()) - {""}
    except Exception as exc:
        logger.warning("Dataset preview unavailable for administrator %s (%s)", admin_id, type(exc).__name__)
        raise HTTPException(status_code=502, detail="Live dataset statistics unavailable") from exc

    return {
        "current_db_count": res.count,
        "incoming_sheet_count": len(df),
        "new_questions": len(incoming_ids - existing_ids),
        "updated_questions": len(incoming_ids & existing_ids),
        "sheet_id": sheet_id,
        "worksheet_name": worksheet_name,
    }


@router.post(
    "/sync-dataset",
    response_model=SyncDatasetResponse,
    status_code=status.HTTP_200_OK,
    summary="Synchronize Google Sheets dataset with Supabase questions table",
)
def sync_dataset_endpoint(
    worksheet_name: str | None = Query(default=None),
    sheet_id: str | None = Query(default=None),
    dry_run: bool = Query(default=False),
    admin_id: str = Depends(require_admin),
) -> dict[str, Any]:
    sheet_id, worksheet_name = approved_source(sheet_id, worksheet_name)
    start_time = time.perf_counter()

    logger.info(
        "Sync started by admin user '%s' for worksheet '%s' (dry_run=%s)",
        admin_id,
        worksheet_name,
        dry_run,
    )

    # Step 1: Download worksheet from Google Sheets
    try:
        df = download_worksheet_csv(
            sheet_id=sheet_id,
            worksheet_name=worksheet_name,
            timeout=30.0,
        )
    except DatasetSyncError as exc:
        logger.error("Sync failed during sheet download: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to fetch the approved Google Sheet",
        ) from exc
    except Exception as exc:
        logger.error("Unexpected error downloading sheet: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unexpected error downloading the dataset",
        ) from exc

    # Step 2: Validate dataset
    validation = validate_dataset(df)
    if not validation["valid"]:
        logger.error(
            "Sync aborted: dataset validation failed with %d error(s): %s",
            len(validation["errors"]),
            validation["errors"],
        )
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "message": "Dataset validation failed",
                "errors": validation["errors"],
                "warnings": validation["warnings"],
                "total_rows": validation["total_rows"],
            },
        )

    # Step 3: Upsert into Supabase
    try:
        sync_result = sync_dataset_to_supabase(
            df=df,
            dry_run=dry_run,
        )
    except DatasetSyncError as exc:
        logger.error("Sync failed during database upsert: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database synchronization failed",
        ) from exc
    except Exception as exc:
        logger.error("Unexpected error during database upsert: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unexpected database error",
        ) from exc

    total_duration = round(time.perf_counter() - start_time, 2)
    logger.info(
        "Sync completed for administrator %s in %.2fs: %d inserted, %d updated, %d total",
        admin_id,
        total_duration,
        sync_result["inserted"],
        sync_result["updated"],
        sync_result["total"],
    )

    return {
        "success": True,
        "inserted": sync_result["inserted"],
        "updated": sync_result["updated"],
        "total": sync_result["total"],
        "dry_run": sync_result["dry_run"],
        "duration_seconds": total_duration,
        "worksheet": worksheet_name,
    }

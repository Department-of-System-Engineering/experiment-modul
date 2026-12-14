from fastapi import APIRouter, HTTPException, Depends, status
from typing import Annotated
from sqlalchemy.orm import Session
from sqlalchemy import select
from uuid import UUID
from datetime import datetime, timezone
from src.database import get_db
from src.models.session import (
    Session as SessionModel,
    SessionCreate,
    SessionUpdateDemographics,
    SessionResponseCreate,
    SessionORM,
    SessionResponseORM,
    SessionStatus,
)
from src.models.experiment import ExperimentORM

router = APIRouter(prefix="/sessions", tags=["sessions"])

SESSION_NOT_FOUND = "Session not found"

DbSession = Annotated[Session, Depends(get_db)]


@router.get("/", response_model=list[SessionModel])
def get_sessions(db: DbSession):
    """
    Returns all sessions (both in_progress and completed),
    including the experiment name (joined from the experiments table)
    and all linked questionnaire responses.
    Deleted experiments' sessions are also included.
    Results are ordered by start date, newest first.
    """
    rows = db.scalars(
        select(SessionORM).order_by(SessionORM.started_at.desc())
    ).all()
    result = []
    for row in rows:
        session = SessionModel.model_validate(row)
        if row.experiment:
            session.experiment_name = row.experiment.name
        result.append(session)
    return result


@router.get("/{session_id}", response_model=SessionModel, responses={status.HTTP_404_NOT_FOUND: {"description": SESSION_NOT_FOUND}})
def get_session_by_id(session_id: UUID, db: DbSession):
    """
    Returns a single session by its ID, including the experiment name
    and all linked questionnaire responses.
    Raises 404 if the session does not exist.
    """
    row = db.scalar(select(SessionORM).where(SessionORM.id == session_id))
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=SESSION_NOT_FOUND)
    session = SessionModel.model_validate(row)
    if row.experiment:
        session.experiment_name = row.experiment.name
    return session


@router.post("/", response_model=SessionModel, status_code=status.HTTP_201_CREATED, responses={status.HTTP_404_NOT_FOUND: {"description": "Experiment not found"}})
def create_session(experiment_id: UUID, data: SessionCreate, db: DbSession):
    """
    Creates a new session (experiment run) for a given experiment.
    The experiment_id is passed as a query parameter.
    Raises 404 if the experiment does not exist or has been soft deleted.
    Returns the created session with an empty responses list.
    """
    experiment = db.scalar(
        select(ExperimentORM)
        .where(ExperimentORM.id == experiment_id)
        .where(ExperimentORM.deleted_at.is_(None))
    )
    if not experiment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found")

    session = SessionORM(
        experiment_id=experiment_id,
        participant_pseudonym=data.participant_pseudonym,
        language=data.language.value,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.post("/{session_id}/consent", response_model=SessionModel, responses={status.HTTP_404_NOT_FOUND: {"description": f"{SESSION_NOT_FOUND} or consent already confirmed"}})
def confirm_consent(session_id: UUID, db: DbSession):
    """
    Records that the participant has confirmed signing the paper-based consent form.
    Sets paper_consent_confirmed_at to the current timestamp.
    Raises 404 if the session does not exist or consent has already been confirmed.
    """
    session = db.scalar(
        select(SessionORM)
        .where(SessionORM.id == session_id)
        .where(SessionORM.paper_consent_confirmed_at.is_(None))
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{SESSION_NOT_FOUND} or consent already confirmed")
    session.paper_consent_confirmed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(session)
    return session


@router.post("/{session_id}/demographics", response_model=SessionModel, responses={status.HTTP_404_NOT_FOUND: {"description": SESSION_NOT_FOUND}})
def update_demographics(session_id: UUID, data: SessionUpdateDemographics, db: DbSession):
    """
    Saves the demographics_id received from the Participant module
    after the participant completes the demographic form.
    Raises 404 if the session does not exist.
    """
    session = db.scalar(select(SessionORM).where(SessionORM.id == session_id))
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=SESSION_NOT_FOUND)
    session.demographics_id = data.demographics_id
    db.commit()
    db.refresh(session)
    return session


@router.post("/{session_id}/responses", response_model=SessionModel, responses={status.HTTP_404_NOT_FOUND: {"description": f"{SESSION_NOT_FOUND} or already completed"}})
def add_response(session_id: UUID, data: SessionResponseCreate, db: DbSession):
    """
    Records a completed questionnaire response for a session.
    The response_id is received from the Questionnaire Module.
    Raises 404 if the session does not exist or is already completed.
    Returns the updated session with all linked responses.
    """
    session = db.scalar(
        select(SessionORM)
        .where(SessionORM.id == session_id)
        .where(SessionORM.status == SessionStatus.IN_PROGRESS.value)
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{SESSION_NOT_FOUND} or already completed")

    db.add(SessionResponseORM(
        session_id=session_id,
        questionnaire_id=data.questionnaire_id,
        response_id=data.response_id,
    ))
    db.commit()
    db.refresh(session)
    return session


@router.patch("/{session_id}/complete", response_model=SessionModel, responses={status.HTTP_404_NOT_FOUND: {"description": f"{SESSION_NOT_FOUND} or already completed"}})
def complete_session(session_id: UUID, db: DbSession):
    """
    Marks a session as completed by setting its status to 'completed'
    and recording the end timestamp.
    Raises 404 if the session does not exist or is already completed.
    """
    session = db.scalar(
        select(SessionORM)
        .where(SessionORM.id == session_id)
        .where(SessionORM.status == SessionStatus.IN_PROGRESS.value)
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{SESSION_NOT_FOUND} or already completed")
    session.status = SessionStatus.COMPLETED.value
    session.ended_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(session)
    return session
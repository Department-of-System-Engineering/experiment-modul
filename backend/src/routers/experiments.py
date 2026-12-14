from fastapi import APIRouter, HTTPException, Depends, status
from typing import Annotated
from sqlalchemy.orm import Session
from sqlalchemy import select
from uuid import UUID
from datetime import datetime, timezone
from src.database import get_db
from src.models.experiment import (
    Experiment,
    ExperimentCreate,
    ExperimentORM,
    ExperimentQuestionnaireORM,
)

router = APIRouter(prefix="/experiments", tags=["experiments"])

DbSession = Annotated[Session, Depends(get_db)]


@router.get("/", response_model=list[Experiment])
def get_experiments(db: DbSession):
    """
    Returns all non-deleted experiments (templates) with their linked questionnaires.
    Deleted experiments (soft deleted) are excluded via deleted_at IS NULL.
    Results are ordered by creation date, newest first.
    """
    rows = db.scalars(
        select(ExperimentORM)
        .where(ExperimentORM.deleted_at.is_(None))
        .order_by(ExperimentORM.created_at.desc())
    ).all()
    return list(rows)


@router.get("/{experiment_id}", response_model=Experiment, responses={status.HTTP_404_NOT_FOUND: {"description": "Experiment not found"}})
def get_experiment_by_id(experiment_id: UUID, db: DbSession):
    """
    Returns a single non-deleted experiment by its UUID, with linked questionnaires.
    Raises 404 if the experiment does not exist or has been soft deleted.
    """
    row = db.scalar(
        select(ExperimentORM)
        .where(ExperimentORM.id == experiment_id)
        .where(ExperimentORM.deleted_at.is_(None))
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found")
    return row


@router.post("/", response_model=Experiment, status_code=status.HTTP_201_CREATED)
def create_experiment(data: ExperimentCreate, db: DbSession):
    """
    Creates a new experiment (template) with its linked questionnaires.
    Once saved, the experiment cannot be modified — only soft deleted.
    Returns the created experiment with its linked questionnaires.
    """
    experiment = ExperimentORM(
        name=data.name,
        ethics_approval_number=data.ethics_approval_number,
        information_text=data.information_text,
    )
    db.add(experiment)
    db.flush()  # get the generated id before inserting questionnaires

    for q in data.questionnaires:
        db.add(ExperimentQuestionnaireORM(
            experiment_id=experiment.id,
            questionnaire_id=q.questionnaire_id,
            version=q.version,
            occasion=q.occasion.value,
            position=q.position,
        ))

    db.commit()
    db.refresh(experiment)
    return experiment


@router.delete("/{experiment_id}", status_code=status.HTTP_204_NO_CONTENT, responses={status.HTTP_404_NOT_FOUND: {"description": "Experiment not found"}})
def delete_experiment(experiment_id: UUID, db: DbSession):
    """
    Soft deletes an experiment by setting its deleted_at timestamp.
    The experiment data and its completed runs are preserved in the database.
    Raises 404 if the experiment does not exist or is already deleted.
    """
    row = db.scalar(
        select(ExperimentORM)
        .where(ExperimentORM.id == experiment_id)
        .where(ExperimentORM.deleted_at.is_(None))
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experiment not found or already deleted")
    row.deleted_at = datetime.now(timezone.utc)
    db.commit()
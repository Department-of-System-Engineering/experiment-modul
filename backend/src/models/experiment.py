from pydantic import BaseModel, Field
from uuid import UUID, uuid4
from datetime import datetime, timezone
from typing import Optional
from enum import StrEnum
from sqlalchemy import Column, Text, Integer, DateTime, func
from sqlalchemy.dialects.postgresql import UUID as SAUUID
from sqlalchemy import ForeignKey, PrimaryKeyConstraint
from sqlalchemy.orm import relationship
from src.database import Base

# Enums
class ExperimentOccasion(StrEnum):
    """
    Defines when a questionnaire is administered during an experiment.
    - pre: before the main task
    - post: after the main task
    - between_cycles: between repeated cycles of the task
    """
    pre = "pre"
    post = "post"
    between_cycles = "between_cycles"


# --- ORM models (SQLAlchemy) ---
class ExperimentQuestionnaireORM(Base):
    """
    SQLAlchemy ORM model for the experiment_questionnaires table.
    Represents a questionnaire linked to an experiment.
    """
    __tablename__ = "experiment_questionnaires"
    __table_args__ = (
        PrimaryKeyConstraint("experiment_id", "questionnaire_id"),
    )

    experiment_id = Column(SAUUID(as_uuid=True), ForeignKey("experiments.id"), nullable=False)
    questionnaire_id = Column(Text, nullable=False)
    version = Column(Text, nullable=False)
    occasion = Column(Text, nullable=False)
    position = Column(Integer, nullable=False)

class ExperimentORM(Base):
    """
    SQLAlchemy ORM model for the experiments table.
    Represents an experiment (template) with its linked questionnaires.
    """
    __tablename__ = "experiments"

    id = Column(SAUUID(as_uuid=True), primary_key=True, default=uuid4)
    name = Column(Text, nullable=False)
    ethics_approval_number = Column(Text, nullable=False)
    information_text = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    questionnaires = relationship("ExperimentQuestionnaireORM", 
                                  primaryjoin="ExperimentORM.id == ExperimentQuestionnaireORM.experiment_id",
                                  foreign_keys="ExperimentQuestionnaireORM.experiment_id")


# --- Request models (sent by the frontend) ---
class ExperimentQuestionnaireCreate(BaseModel):
    """
    Represents a questionnaire to be linked to an experiment.
    Used in the request body when creating a new experiment.
    The experiment_id is not included here — it is filled in by the backend
    from the parent experiment.
    """
    questionnaire_id: str
    version: str
    occasion: ExperimentOccasion
    position: int

class ExperimentCreate(BaseModel):
    """
    Request model for creating a new experiment (template).
    Once saved, an experiment cannot be modified — only soft deleted.
    """
    name: str
    ethics_approval_number: str
    information_text: Optional[str] = None
    questionnaires: list[ExperimentQuestionnaireCreate] = []


# --- Response models (returned by the backend) ---

class ExperimentQuestionnaire(BaseModel):
    """
    Represents a questionnaire linked to an experiment, as stored in the database.
    Includes the experiment_id foreign key, which is read back from the database.
    """
    experiment_id: UUID
    questionnaire_id: str
    version: str
    occasion: ExperimentOccasion
    position: int

    class Config:
        from_attributes = True

class Experiment(BaseModel):
    """
    Full experiment (template) response model.
    Returned when listing or retrieving experiments.
    - deleted_at is None if the experiment has not been soft deleted
    - questionnaires contains all linked questionnaires in order
    """
    id: UUID # = Field(default_factory=uuid4)
    name: str
    ethics_approval_number: str
    information_text: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    deleted_at: Optional[datetime] = None
    questionnaires: list[ExperimentQuestionnaire] = []

    class Config:
        from_attributes = True
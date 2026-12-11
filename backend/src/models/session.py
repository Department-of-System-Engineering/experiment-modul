from pydantic import BaseModel, Field
from uuid import UUID, uuid4
from datetime import datetime, timezone
from typing import Optional
from enum import StrEnum
from sqlalchemy import Column, PrimaryKeyConstraint, Text, DateTime, func
from sqlalchemy.dialects.postgresql import UUID as SAUUID
from sqlalchemy.orm import relationship
from sqlalchemy import ForeignKey, text
from src.database import Base

# Enums
class SessionLanguage(StrEnum):
    """
    Supported languages for participant-facing screens.
    - hu: Hungarian
    - en: English
    """
    EN = "en"
    HU = "hu"

class SessionStatus(StrEnum):
    """
    Lifecycle status of a session (experiment run).
    - In_progress: the session has been started but not yet completed
    - Completed: the participant has finished all steps
    """
    In_progress = "in_progress"
    Completed = "completed"


# --- ORM models (SQLAlchemy) ---
class SessionResponseORM(Base):
    """
    SQLAlchemy ORM model for the session_responses table.
    Represents a completed questionnaire response linked to a session.
    """
    __tablename__ = "session_responses"
    __table_args__ = (
        PrimaryKeyConstraint("session_id", "questionnaire_id"),
    )
    
    session_id = Column(SAUUID(as_uuid=True), nullable=False)
    questionnaire_id = Column(Text, nullable=False)
    response_id = Column(Text, nullable=False)

class SessionORM(Base):
    """
    SQLAlchemy ORM model for the sessions table.
    Represents a single session (experiment run) with its metadata.
    """
    __tablename__ = "sessions"

    id = Column(SAUUID(as_uuid=True), primary_key=True, default=uuid4)
    experiment_id = Column(SAUUID(as_uuid=True), ForeignKey("experiments.id"), nullable=False)
    experiment = relationship("ExperimentORM", lazy="joined")
    participant_pseudonym = Column(Text, nullable=False)
    language = Column(Text, nullable=False)
    paper_consent_confirmed_at = Column(DateTime(timezone=True), nullable=True)
    demographics_id = Column(Text, nullable=True)
    status = Column(Text, nullable=False, server_default=text("'in_progress'"))
    started_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    ended_at = Column(DateTime(timezone=True), nullable=True)


# --- Request models ---
class SessionCreate(BaseModel):
    """
    Request model for starting a new session.
    The experiment_id is passed as a query parameter, not in the body.
    """
    participant_pseudonym: str
    language: SessionLanguage

class SessionUpdateDemographics(BaseModel):
    """
    Request model for saving the demographics_id received from the Participant module
    after the participant completes the demographic form.
    """
    demographics_id: str

class SessionResponseCreate(BaseModel):
    """
    Request model for recording a completed questionnaire response.
    The response_id is received from the Questionnaire module.
    """
    questionnaire_id: str
    response_id: str


# --- Response models ---
class SessionResponse(BaseModel):
    """
    Represents a single completed questionnaire response linked to a session.
    """
    session_id: UUID
    questionnaire_id: str
    response_id: str

    class Config:
        from_attributes = True

class Session(BaseModel):
    """
    Full session (experiment run) response model.
    Returned when listing or retrieving sessions.
    - paper_consent_confirmed_at is None until the participant confirms consent
    - demographics_id is None until the demographic form is completed
    - ended_at is None while the session is still in progress
    - responses contains all completed questionnaire responses
    """
    id: UUID = Field(default_factory=uuid4)
    experiment_id: UUID
    experiment_name: Optional[str] = None
    participant_pseudonym: str
    language: SessionLanguage
    paper_consent_confirmed_at: Optional[datetime] = None
    demographics_id: Optional[str] = None
    status: SessionStatus = Field(default=SessionStatus.In_progress)
    started_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    ended_at: Optional[datetime] = None
    responses: list[SessionResponse] = []

    class Config:
        from_attributes = True
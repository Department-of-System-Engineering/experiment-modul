from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://postgres:postgres@db:5432/experiment_modul"
)
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

async def init_db():
    """
    Called on application startup in FastAPI lifespan.
    No connection pool initialization is needed with psycopg2,
    as each request opens and closes its own connection.
    """
    pass

async def close_db():
    """
    Called on application shutdown in FastAPI lifespan.
    No cleanup is needed since connections are closed after each request.
    """
    pass

def get_db():
    """
    FastAPI dependency that provides a database session per request.
    The session is always closed after the request, even if an error occurs.
    Used via dependency injection: db: Annotated[Session, Depends(get_db)]
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
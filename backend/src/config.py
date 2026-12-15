from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path

ENV_FILE = Path(__file__).resolve().parent / ".env"

class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg2://postgres:postgres@db:5432/experiment_modul"

    model_config = SettingsConfigDict(env_file=ENV_FILE)

settings = Settings()
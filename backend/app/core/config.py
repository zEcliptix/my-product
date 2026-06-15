from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = Field(default="My Product API", alias="APP_NAME")
    environment: str = Field(default="local", alias="ENVIRONMENT")
    firebase_project_id: str = Field(default="demo-my-product", alias="FIREBASE_PROJECT_ID")
    google_application_credentials: str | None = Field(
        default=None,
        alias="GOOGLE_APPLICATION_CREDENTIALS",
    )
    firebase_auth_emulator_host: str | None = Field(
        default=None,
        alias="FIREBASE_AUTH_EMULATOR_HOST",
    )
    firestore_emulator_host: str | None = Field(
        default=None,
        alias="FIRESTORE_EMULATOR_HOST",
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        populate_by_name=True,
    )

    @property
    def uses_firebase_emulators(self) -> bool:
        return bool(self.firebase_auth_emulator_host or self.firestore_emulator_host)


@lru_cache
def get_settings() -> Settings:
    return Settings()

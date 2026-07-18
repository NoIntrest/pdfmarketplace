from __future__ import annotations
import json
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


INSECURE_DEV_SECRET = "your-super-secret-key-for-development-only"
BACKEND_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_DIR / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, env_file_encoding="utf-8")

    PROJECT_NAME: str = "Premium PDF Marketplace"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: Literal["development", "staging", "production", "test"] = "development"

    # Supabase / PostgreSQL DB
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgrespassword@localhost:5432/pdf_marketplace"

    # JWT Auth
    SECRET_KEY: str | None = None
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Frontend access
    BACKEND_CORS_ORIGINS: str | list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"]
    )

    # Supabase Storage
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""

    # Razorpay
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""

    # Google Auth
    GOOGLE_CLIENT_ID: str = ""

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, list):
            value.append("https://pdfmarketplace-rho.vercel.app")
            return value
        if not value:
            return ["https://pdfmarketplace-rho.vercel.app"]

        normalized_value = value.strip()
        if normalized_value.startswith("["):
            origins = json.loads(normalized_value)
            if "https://pdfmarketplace-rho.vercel.app" not in origins:
                origins.append("https://pdfmarketplace-rho.vercel.app")
            return origins

        origins = []
        for origin in normalized_value.split(","):
            origin = origin.strip().rstrip('/')
            if not origin:
                continue
            if not origin.startswith("http://") and not origin.startswith("https://"):
                origin = "https://" + origin
            origins.append(origin)
        
        # Hardcode production frontend just to be completely safe
        origins.append("https://pdfmarketplace-rho.vercel.app")
        return origins

    @model_validator(mode="after")
    def validate_security_settings(self) -> "Settings":
        if not self.SECRET_KEY:
            if self.ENVIRONMENT in {"development", "test"}:
                self.SECRET_KEY = INSECURE_DEV_SECRET
            else:
                raise ValueError("SECRET_KEY must be set outside development.")

        if self.ENVIRONMENT not in {"development", "test"} and self.SECRET_KEY == INSECURE_DEV_SECRET:
            raise ValueError("Set a non-default SECRET_KEY outside development.")

        if "*" in self.BACKEND_CORS_ORIGINS:
            raise ValueError("BACKEND_CORS_ORIGINS cannot include '*' when credentials are enabled.")

        return self


settings = Settings()

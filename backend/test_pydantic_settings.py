from __future__ import annotations
import os
from pydantic_settings import BaseSettings
from pydantic import Field, field_validator
import json

os.environ["TEST_FIELD"] = "https://example.com"

class Settings(BaseSettings):
    TEST_FIELD: str | list[str] = Field(default_factory=list)

    @field_validator("TEST_FIELD", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if isinstance(value, str):
            return [value]
        return value

try:
    s = Settings()
    print("OK:", s.TEST_FIELD)
except Exception as e:
    import traceback
    traceback.print_exc()

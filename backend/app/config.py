from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    secret_key: SecretStr
    algorithm: str = "HS256"
    token_expires_default_minutes: int = 30
    db_url: str
    admin_pass: SecretStr
    seen_notification_lifespan_days: int = 7


settings = Settings()

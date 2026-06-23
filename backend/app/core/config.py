from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables / .env file."""

    MONGODB_URI: str
    JWT_SECRET: str
    JWT_EXPIRY_HOURS: int = 24
    FRONTEND_URL: str = "http://localhost:5173"
    PORT: int = 8000

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def allowed_origins_list(self) -> list[str]:
        """Split FRONTEND_URL on commas for CORS allowed origins."""
        return [o.strip() for o in self.FRONTEND_URL.split(",") if o.strip()]


settings = Settings()

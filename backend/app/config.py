import os
from dataclasses import dataclass, field


def _b(name: str, default: str = "false") -> bool:
    return os.getenv(name, default).lower() in ("1", "true", "yes")


@dataclass
class Settings:
    env: str = field(default_factory=lambda: os.getenv("RIPPLE_ENV", "development"))
    database_url: str = field(default_factory=lambda: os.getenv("DATABASE_URL", "sqlite:///./ripple.db"))
    jwt_secret: str = field(default_factory=lambda: os.getenv("JWT_SECRET", "dev-only-change-me"))
    encryption_key: str = field(default_factory=lambda: os.getenv("ENCRYPTION_KEY", ""))   # Fernet key
    github_app_id: str = field(default_factory=lambda: os.getenv("GITHUB_APP_ID", ""))
    github_app_private_key: str = field(default_factory=lambda: os.getenv("GITHUB_APP_PRIVATE_KEY", ""))
    github_webhook_secret: str = field(default_factory=lambda: os.getenv("GITHUB_WEBHOOK_SECRET", ""))
    queue_backend: str = field(default_factory=lambda: os.getenv("QUEUE_BACKEND", "inline"))  # inline | celery
    redis_url: str = field(default_factory=lambda: os.getenv("REDIS_URL", "redis://localhost:6379/0"))
    allow_local_repos: bool = field(default_factory=lambda: _b("ALLOW_LOCAL_REPOS"))   # dev/self-hosted only
    cors_origins: list[str] = field(default_factory=lambda: os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","))

    def validate_for_production(self) -> None:
        if self.env == "production":
            missing = [n for n, v in (("JWT_SECRET", self.jwt_secret != "dev-only-change-me"),
                                      ("ENCRYPTION_KEY", bool(self.encryption_key)),
                                      ("GITHUB_WEBHOOK_SECRET", bool(self.github_webhook_secret))) if not v]
            if missing:
                raise RuntimeError(f"Missing required production settings: {', '.join(missing)}")
            if self.allow_local_repos:
                raise RuntimeError("ALLOW_LOCAL_REPOS must be off in production")


settings = Settings()

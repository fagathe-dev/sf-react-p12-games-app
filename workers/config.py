"""Configuration partagée entre workers/ et api/."""
from __future__ import annotations

import os
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
API_DIR = ROOT_DIR / "api"
FRONTEND_DIR = ROOT_DIR / "frontend"
WORKERS_DIR = Path(__file__).resolve().parent
DATA_DIR = WORKERS_DIR / "data"


def load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


def load_shared_env() -> None:
    load_env_file(API_DIR / ".env.local")
    load_env_file(API_DIR / ".env")


def resolve_sqlite_path() -> Path:
    load_shared_env()
    db_url = os.environ.get("DATABASE_URL", "")
    if db_url.startswith("sqlite:///"):
        env = os.environ.get("APP_ENV", "dev")
        raw = (
            db_url.replace("sqlite:///", "", 1)
            .replace("%kernel.project_dir%", str(API_DIR))
            .replace("%kernel.environment%", env)
        )
        return Path(raw)
    return API_DIR / "var" / "data_dev.db"

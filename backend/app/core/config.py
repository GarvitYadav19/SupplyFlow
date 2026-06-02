import os
from dotenv import load_dotenv

# Load environmental configurations
load_dotenv()

class Settings:
    PROJECT_NAME: str = "SupplyFlow API"
    PROJECT_VERSION: str = "1.0.0"
    
    # DB URL - default to sqlite in workspace root if not defined
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./inventory.db"
    )
    
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-futu-glow-key-2026")
    PORT: int = int(os.getenv("PORT", 8000))
    
    # CORS - comma-separated origins; use * only for local dev
    _origins_raw = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost,http://127.0.0.1"
    )
    ALLOWED_ORIGINS: list = [
        origin.strip() for origin in _origins_raw.split(",") if origin.strip()
    ]

settings = Settings()

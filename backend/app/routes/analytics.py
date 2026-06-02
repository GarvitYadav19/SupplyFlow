from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas import schemas
from app.services.services import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("", response_model=schemas.DashboardStats)
def get_dashboard_statistics(db: Session = Depends(get_db)):
    return AnalyticsService.get_dashboard_stats(db)

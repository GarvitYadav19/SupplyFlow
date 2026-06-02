from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.schemas import schemas
from app.services.services import CustomerService

router = APIRouter(prefix="/customers", tags=["Customers"])

@router.post("", response_model=schemas.CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(get_db)):
    return CustomerService.create(db, customer)

@router.get("", response_model=List[schemas.CustomerResponse])
def get_customers(
    search: Optional[str] = Query(None, description="Search by Name or Email"),
    db: Session = Depends(get_db)
):
    return CustomerService.get_all(db, search)

@router.get("/{id}", response_model=schemas.CustomerResponse)
def get_customer(id: int, db: Session = Depends(get_db)):
    return CustomerService.get_by_id(db, id)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(id: int, db: Session = Depends(get_db)):
    CustomerService.delete(db, id)
    return None

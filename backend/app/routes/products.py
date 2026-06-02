from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.schemas import schemas
from app.services.services import ProductService

router = APIRouter(prefix="/products", tags=["Products"])

@router.post("", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    return ProductService.create(db, product)

@router.get("", response_model=List[schemas.ProductResponse])
def get_products(
    search: Optional[str] = Query(None, description="Search by Name or SKU"),
    category: Optional[str] = Query(None, description="Filter by Category"),
    db: Session = Depends(get_db)
):
    return ProductService.get_all(db, search, category)

@router.get("/{id}", response_model=schemas.ProductResponse)
def get_product(id: int, db: Session = Depends(get_db)):
    return ProductService.get_by_id(db, id)

@router.put("/{id}", response_model=schemas.ProductResponse)
def update_product(id: int, product: schemas.ProductUpdate, db: Session = Depends(get_db)):
    return ProductService.update(db, id, product)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(id: int, db: Session = Depends(get_db)):
    ProductService.delete(db, id)
    return None

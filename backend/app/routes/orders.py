from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.schemas import schemas
from app.services.services import OrderService

router = APIRouter(prefix="/orders", tags=["Orders"])

def map_order_to_response(order) -> schemas.OrderResponse:
    items = []
    for item in order.items:
        items.append(schemas.OrderItemResponse(
            id=item.id,
            product_id=item.product_id,
            product_name=item.product.name if item.product else "Deleted Product",
            product_sku=item.product.sku if item.product else "DELETED",
            quantity=item.quantity,
            price=item.price
        ))
    return schemas.OrderResponse(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer.name if order.customer else "Deleted Customer",
        customer_email=order.customer.email if order.customer else "deleted@customer.com",
        total_amount=order.total_amount,
        status=order.status,
        created_at=order.created_at,
        updated_at=order.updated_at,
        items=items
    )

@router.post("", response_model=schemas.OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order: schemas.OrderCreate, db: Session = Depends(get_db)):
    db_order = OrderService.create(db, order)
    return map_order_to_response(db_order)

@router.get("", response_model=List[schemas.OrderResponse])
def get_orders(db: Session = Depends(get_db)):
    orders = OrderService.get_all(db)
    return [map_order_to_response(o) for o in orders]

@router.get("/{id}", response_model=schemas.OrderResponse)
def get_order(id: int, db: Session = Depends(get_db)):
    db_order = OrderService.get_by_id(db, id)
    return map_order_to_response(db_order)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_order(id: int, db: Session = Depends(get_db)):
    OrderService.delete(db, id)
    return None

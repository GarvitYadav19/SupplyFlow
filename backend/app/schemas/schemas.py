from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import List, Optional
from datetime import datetime

# ====================================================
# PRODUCT SCHEMAS
# ====================================================
class ProductBase(BaseModel):
    sku: str = Field(..., description="Unique Stock Keeping Unit code", min_length=3, max_length=50)
    name: str = Field(..., min_length=1, max_length=200)
    price: float = Field(..., gt=0.0, description="Product price must be greater than zero")
    quantity: int = Field(..., ge=0, description="Stock count must be zero or positive")
    category: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None

    @field_validator("sku")
    @classmethod
    def validate_sku(cls, v: str) -> str:
        v = v.strip().upper()
        if not v.isalnum() and not "-" in v and not "_" in v:
            raise ValueError("SKU must contain only alphanumeric characters, dashes, or underscores")
        return v

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    sku: Optional[str] = Field(None, min_length=3, max_length=50)
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    price: Optional[float] = Field(None, gt=0.0)
    quantity: Optional[int] = Field(None, ge=0)
    category: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None

    @field_validator("sku")
    @classmethod
    def validate_sku(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        v = v.strip().upper()
        if not v.isalnum() and not "-" in v and not "_" in v:
            raise ValueError("SKU must contain only alphanumeric characters, dashes, or underscores")
        return v

class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ====================================================
# CUSTOMER SCHEMAS
# ====================================================
class CustomerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    email: EmailStr = Field(..., description="Unique customer email address")
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=300)

class CustomerCreate(CustomerBase):
    pass

class CustomerResponse(CustomerBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ====================================================
# ORDER ITEM SCHEMAS
# ====================================================
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0, description="Must order at least 1 item")

class OrderItemResponse(BaseModel):
    id: int
    product_id: Optional[int]
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    quantity: int
    price: float

    class Config:
        from_attributes = True


# ====================================================
# ORDER SCHEMAS
# ====================================================
class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItemCreate] = Field(..., min_length=1, description="Order must contain at least one item")

class OrderResponse(BaseModel):
    id: int
    customer_id: int
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    total_amount: float
    status: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True


# ====================================================
# DASHBOARD STATS SCHEMAS
# ====================================================
class RevenueTrendItem(BaseModel):
    name: str  # Month or date label
    revenue: float

class CategoryShareItem(BaseModel):
    name: str
    value: int

class DashboardStats(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    total_revenue: float
    low_stock_count: int
    low_stock_products: List[ProductResponse]
    revenue_trends: List[RevenueTrendItem]
    category_shares: List[CategoryShareItem]

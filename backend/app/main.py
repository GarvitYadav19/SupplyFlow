from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.core.config import settings
from app.database.session import engine, Base, get_db
from app.models import models
from app.routes import products, customers, orders, analytics
from datetime import datetime, timedelta
import random

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description="Futuristic SaaS Inventory & Order Management System API"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom IntegrityError Handler (e.g. unique constraint SKU/Email failures)
@app.exception_handler(IntegrityError)
def integrity_exception_handler(request: Request, exc: IntegrityError):
    detail = str(exc.orig)
    if "unique" in detail.lower() or "integrity" in detail.lower():
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": "Database integrity constraint violation. Unique field already exists."}
        )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal database operation failed."}
    )

# Include Routers
app.include_router(products.router, prefix="/api")
app.include_router(customers.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.PROJECT_VERSION,
        "documentation": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/api/seed", status_code=status.HTTP_200_OK)
def seed_database(db: Session = Depends(get_db)):
    """
    Seeding Endpoint:
    Populates the database with stunning realistic high-tech components, premium enterprise clients,
    and historical orders to show high-fidelity analytics and metric layouts on bootup.
    """
    # 1. Clear existing database tables
    db.query(models.OrderItem).delete()
    db.query(models.Order).delete()
    db.query(models.Customer).delete()
    db.query(models.Product).delete()
    db.commit()

    # 2. Add Premium Futuristic Products (prices in INR)
    tech_products = [
        {"sku": "QPU-V8X", "name": "Vortex Quantum Core CPU", "price": 399000.0, "quantity": 12, "category": "Quantum Compute", "description": "8-Qubit superconducting processing array with integrated absolute-zero cryocooling controller."},
        {"sku": "MEM-HYP", "name": "Hyper-Flux Quantum Register", "price": 104000.0, "quantity": 25, "category": "Quantum Compute", "description": "High coherence time quantum memory module with entangling gates buffer."},
        {"sku": "SPS-A1", "name": "Aether Glass VR System", "price": 154000.0, "quantity": 8, "category": "Spatial Compute", "description": "Lightweight dual 8K micro-OLED ocular headset with retinal projection arrays and real-time lidar scanning."},
        {"sku": "CAM-HOL", "name": "Holo-Matrix Spatial Camera", "price": 258000.0, "quantity": 5, "category": "Spatial Compute", "description": "16-lens optical volumetric capture array for ultra-precise environment depth map construction."},
        {"sku": "NEU-SYN", "name": "Synapse-X Brain-Machine Link", "price": 199000.0, "quantity": 4, "category": "Cyber-Neural", "description": "Non-invasive skull-band sensor harnessing high-fidelity EEG telemetry mapping neural focus vectors directly."},
        {"sku": "PWR-SOL", "name": "Solaris Micro-Fusion Battery", "price": 70500.0, "quantity": 30, "category": "Energy Matrix", "description": "Compact deuterium-fueled solid-state cell with safe modular output interface up to 5kW continuous power."},
        {"sku": "CELL-LW", "name": "Lithium-Whisper Lightweight Cell", "price": 12500.0, "quantity": 150, "category": "Energy Matrix", "description": "Flexible ultra-thin anode cell designed for wearable cybernetics and ambient sensor deployment."}
    ]
    
    db_products = []
    for item in tech_products:
        p = models.Product(**item)
        db.add(p)
        db_products.append(p)
    db.flush()

    # 3. Indian enterprise customers
    clients = [
        {"name": "Priya Sharma", "email": "priya.sharma@techventures.in", "phone": "+91 98765 43210", "address": "5th Block, Koramangala, Bengaluru, Karnataka 560034"},
        {"name": "Arjun Mehta", "email": "arjun@nexushardware.in", "phone": "+91 98201 44567", "address": "Bandra Kurla Complex, Mumbai, Maharashtra 400051"},
        {"name": "Ananya Reddy", "email": "ananya@aetherlabs.in", "phone": "+91 98490 33221", "address": "HITEC City, Madhapur, Hyderabad, Telangana 500081"},
        {"name": "Rohit Kapoor", "email": "rohit@vortexenergy.in", "phone": "+91 98108 77654", "address": "Connaught Place, New Delhi, Delhi 110001"}
    ]
    
    db_customers = []
    for item in clients:
        c = models.Customer(**item)
        db.add(c)
        db_customers.append(c)
    db.flush()

    # 4. Add Realistic Past Orders
    # Today is June 2nd, 2026. Let's create orders spaced over the last 6 months
    today = datetime.now()
    
    # Order 1: January 2026 (Priya)
    order1 = models.Order(
        customer_id=db_customers[0].id,
        total_amount=1176500.0,
        status="completed",
        created_at=today - timedelta(days=140)
    )
    db.add(order1)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order1.id, product_id=db_products[0].id, quantity=2, price=399000.0),
        models.OrderItem(order_id=order1.id, product_id=db_products[2].id, quantity=2, price=154000.0),
        models.OrderItem(order_id=order1.id, product_id=db_products[5].id, quantity=1, price=70500.0)
    ])
    
    # Order 2: March 2026 (Arjun)
    order2 = models.Order(
        customer_id=db_customers[1].id,
        total_amount=1738000.0,
        status="completed",
        created_at=today - timedelta(days=80)
    )
    db.add(order2)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order2.id, product_id=db_products[0].id, quantity=3, price=399000.0),
        models.OrderItem(order_id=order2.id, product_id=db_products[1].id, quantity=4, price=104000.0),
        models.OrderItem(order_id=order2.id, product_id=db_products[6].id, quantity=10, price=12500.0)
    ])

    # Order 3: May 2026 (Ananya)
    order3 = models.Order(
        customer_id=db_customers[2].id,
        total_amount=1481000.0,
        status="completed",
        created_at=today - timedelta(days=20)
    )
    db.add(order3)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order3.id, product_id=db_products[3].id, quantity=4, price=258000.0),
        models.OrderItem(order_id=order3.id, product_id=db_products[2].id, quantity=2, price=154000.0),
        models.OrderItem(order_id=order3.id, product_id=db_products[5].id, quantity=2, price=70500.0)
    ])
    
    # Order 4: Current week (Rohit)
    order4 = models.Order(
        customer_id=db_customers[3].id,
        total_amount=1100000.0,
        status="completed",
        created_at=today - timedelta(days=2)
    )
    db.add(order4)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order4.id, product_id=db_products[4].id, quantity=3, price=199000.0),
        models.OrderItem(order_id=order4.id, product_id=db_products[0].id, quantity=1, price=399000.0),
        models.OrderItem(order_id=order4.id, product_id=db_products[1].id, quantity=1, price=104000.0)
    ])

    db.commit()
    return {"message": "Stunning mock tech startup database seeded successfully!"}

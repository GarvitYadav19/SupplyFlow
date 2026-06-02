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

    # 2. Add Premium Futuristic Products
    tech_products = [
        # Quantum Compute Category
        {"sku": "QPU-V8X", "name": "Vortex Quantum Core CPU", "price": 4800.0, "quantity": 12, "category": "Quantum Compute", "description": "8-Qubit superconducting processing array with integrated absolute-zero cryocooling controller."},
        {"sku": "MEM-HYP", "name": "Hyper-Flux Quantum Register", "price": 1250.0, "quantity": 25, "category": "Quantum Compute", "description": "High coherence time quantum memory module with entangling gates buffer."},
        
        # Spatial Compute Category
        {"sku": "SPS-A1", "name": "Aether Glass VR System", "price": 1850.0, "quantity": 8, "category": "Spatial Compute", "description": "Lightweight dual 8K micro-OLED ocular headset with retinal projection arrays and real-time lidar scanning."},
        {"sku": "CAM-HOL", "name": "Holo-Matrix Spatial Camera", "price": 3100.0, "quantity": 5, "category": "Spatial Compute", "description": "16-lens optical volumetric capture array for ultra-precise environment depth map construction."},
        
        # Cyber-Neural
        {"sku": "NEU-SYN", "name": "Synapse-X Brain-Machine Link", "price": 2400.0, "quantity": 4, "category": "Cyber-Neural", "description": "Non-invasive skull-band sensor harnessing high-fidelity EEG telemetry mapping neural focus vectors directly."},
        
        # Energy Matrix
        {"sku": "PWR-SOL", "name": "Solaris Micro-Fusion Battery", "price": 850.0, "quantity": 30, "category": "Energy Matrix", "description": "Compact deuterium-fueled solid-state cell with safe modular output interface up to 5kW continuous power."},
        {"sku": "CELL-LW", "name": "Lithium-Whisper Lightweight Cell", "price": 150.0, "quantity": 150, "category": "Energy Matrix", "description": "Flexible ultra-thin anode cell designed for wearable cybernetics and ambient sensor deployment."}
    ]
    
    db_products = []
    for item in tech_products:
        p = models.Product(**item)
        db.add(p)
        db_products.append(p)
    db.flush()

    # 3. Add Premium Corporate Customers
    clients = [
        {"name": "Aveline Dupont", "email": "aveline@lux-neuro.io", "phone": "+33 7 98 44 21", "address": "Quai de la Mégisserie, Paris, FR"},
        {"name": "Markus Thorne", "email": "markus@nexus-heavy.com", "phone": "+1 415 889 001", "address": "120 Vercel Blvd, San Francisco, CA, USA"},
        {"name": "Evelyn Kross", "email": "kross@aether-labs.tech", "phone": "+49 89 203040", "address": "Stiglmaierplatz 5, Munich, DE"},
        {"name": "Zion Vane", "email": "zion@vortex-energy.co.uk", "phone": "+44 20 7946 09", "address": "Wapping Wall, Wapping, London, UK"}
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
    
    # Order 1: January 2026 (Aveline)
    order1 = models.Order(
        customer_id=db_customers[0].id,
        total_amount=13900.0,
        status="completed",
        created_at=today - timedelta(days=140)
    )
    db.add(order1)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order1.id, product_id=db_products[0].id, quantity=2, price=4800.0), # QPU
        models.OrderItem(order_id=order1.id, product_id=db_products[2].id, quantity=2, price=1850.0), # Aether Glass
        models.OrderItem(order_id=order1.id, product_id=db_products[5].id, quantity=1, price=850.0)    # Solaris Battery
    ])
    
    # Order 2: March 2026 (Markus)
    order2 = models.Order(
        customer_id=db_customers[1].id,
        total_amount=20900.0,
        status="completed",
        created_at=today - timedelta(days=80)
    )
    db.add(order2)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order2.id, product_id=db_products[0].id, quantity=3, price=4800.0), # QPU
        models.OrderItem(order_id=order2.id, product_id=db_products[1].id, quantity=4, price=1250.0), # Hyper Flux
        models.OrderItem(order_id=order2.id, product_id=db_products[6].id, quantity=10, price=150.0)  # Lithium Cells
    ])

    # Order 3: May 2026 (Evelyn)
    order3 = models.Order(
        customer_id=db_customers[2].id,
        total_amount=16300.0,
        status="completed",
        created_at=today - timedelta(days=20)
    )
    db.add(order3)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order3.id, product_id=db_products[3].id, quantity=4, price=3100.0), # Holo Cam
        models.OrderItem(order_id=order3.id, product_id=db_products[2].id, quantity=2, price=1850.0), # Aether Glass
        models.OrderItem(order_id=order3.id, product_id=db_products[5].id, quantity=2, price=850.0)    # Solaris Battery
    ])
    
    # Order 4: Current Week (Zion)
    order4 = models.Order(
        customer_id=db_customers[3].id,
        total_amount=13300.0,
        status="completed",
        created_at=today - timedelta(days=2)
    )
    db.add(order4)
    db.flush()
    db.add_all([
        models.OrderItem(order_id=order4.id, product_id=db_products[4].id, quantity=3, price=2400.0), # Synapse Link
        models.OrderItem(order_id=order4.id, product_id=db_products[0].id, quantity=1, price=4800.0), # QPU
        models.OrderItem(order_id=order4.id, product_id=db_products[1].id, quantity=1, price=1250.0)  # Hyper Flux
    ])

    db.commit()
    return {"message": "Stunning mock tech startup database seeded successfully!"}

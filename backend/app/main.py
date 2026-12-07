
from fastapi import FastAPI
from sqlalchemy import text
from app.database import engine
from app.schemas.user import UserRegister
from app.routes.users import router as users_router
from app.routes.books import router as books_router
from app.routes.borrowings import router as borrowings_router
from app.routes.orders import router as orders_router
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="Libri API",
    description="Backend API for Libri Online Library Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://libri-frontend:5173",
        "http://libri-frontend:80",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users_router)
app.include_router(books_router)
app.include_router(borrowings_router)
app.include_router(orders_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to Libri API",
        "status": "running"
    }


@app.get("/db-health")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "database": "connected",
            "status": "healthy"
        }

    except Exception as error:
        return {
            "database": "disconnected",
            "error": str(error)
        }

@app.post("/test-register")
def test_register(user: UserRegister):
    return {
        "message": "Validation successful",
        "user": user
    }
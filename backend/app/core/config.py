import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./laundry.db")
SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me-in-production-0123456789")
JWT_SECRET = SECRET_KEY  # alias kept for code written against the US-7 name
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "480"))
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

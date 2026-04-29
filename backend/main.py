from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import interactions, agent
from app.db.database import create_tables
 
app = FastAPI(title="AI-First CRM HCP API", version="1.0.0")
 
@app.on_event("startup")
def on_startup():
    create_tables()
 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
 
app.include_router(interactions.router, prefix="/api/interactions", tags=["Interactions"])
app.include_router(agent.router, prefix="/api/agent", tags=["Agent"])
 
@app.get("/")
def root():
    return {"message": "CRM HCP API is running"}

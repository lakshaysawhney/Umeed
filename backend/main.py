import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from arq import create_pool
from arq.connections import RedisSettings

from db import (
    init_db, 
    REDIS_HOST, 
    REDIS_PORT, 
    REDIS_PASSWORD,
    REDIS_SSL
)
from routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    
    ssl_bool = REDIS_SSL.lower() in ("true", "1", "yes") if isinstance(REDIS_SSL, str) else bool(REDIS_SSL)
    
    app.state.redis_pool = await create_pool(RedisSettings(
        host=REDIS_HOST,
        port=REDIS_PORT,
        password=REDIS_PASSWORD,
        ssl=ssl_bool
    ))
    
    yield
    
    await app.state.redis_pool.close()


app = FastAPI(
    title="Umeed Backend API",
    description="FastAPI service for Umeed: AI and VR powered product for Special Needs Childern",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("outputs", exist_ok=True)
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")

app.include_router(router)
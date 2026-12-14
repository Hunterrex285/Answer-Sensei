from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.extraction import router as extraction_router


app = FastAPI(
    title="VedaAI Assessment Extraction API",
    description="API for extracting questions and answers from assessment documents.",
    version="0.1.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(
    extraction_router,
    prefix="/api",
)


@app.get("/health")
async def health_check():
    return {"status": "ok"}
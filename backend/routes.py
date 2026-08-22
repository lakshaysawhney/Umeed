import os
import asyncio
from fastapi import APIRouter, HTTPException, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from db import get_db
from schemas import Job
from models import SwapRequest

router = APIRouter()


@router.post("/jobs", status_code=202)
async def create_job(req: SwapRequest, request: Request, db: AsyncSession = Depends(get_db)):
    new_job = Job(
        source_image=req.source_image,
        target_video=req.target_video,
        settings={}
    )
    db.add(new_job)
    await db.commit()
    await db.refresh(new_job)

    await request.app.state.redis_pool.enqueue_job("swap_face_task", new_job.id)
    print(f"[API] Job {new_job.id} enqueued successfully.")

    return {
        "job_id": new_job.id,
        "status": new_job.status,
        "created_at": new_job.created_at
    }


@router.get("/jobs/{job_id}")
async def get_job_status(
    job_id: str,
    request: Request,
    wait: bool = Query(False),
    db: AsyncSession = Depends(get_db)
):
    job = await db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if wait and job.status in ["pending", "processing"]:
        timeout_seconds = 30
        poll_interval = 1.0
        
        for _ in range(int(timeout_seconds / poll_interval)):
            if await request.is_disconnected():
                print(f"[API] Client disconnected early for Job: {job_id}")
                return
            
            db.expire_all()
            job = await db.get(Job, job_id)
            
            if job.status in ["completed", "failed"]:
                break
                
            await asyncio.sleep(poll_interval)

    return {
        "job_id": job.id,
        "status": job.status,
        "output_video": f"/outputs/{os.path.basename(job.output_video)}" if job.output_video else None,
        "error_message": job.error_message,
        "created_at": job.created_at,
        "updated_at": job.updated_at
    }

import os
import asyncio
from fastapi import APIRouter, HTTPException, Depends, Query, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from db import get_db
from schemas import Job, VideoJob
from models import (
    SwapRequest,
    VideoGenerateRequest,
    VideoJobSubmitResponse,
    VideoJobResponse,
    KieCallbackPayload,
)
from video_pipeline import extract_result_url, download_video_async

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


@router.post("/videos", status_code=202, response_model=VideoJobSubmitResponse)
async def create_video_job(
    req: VideoGenerateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    if request.app.state.redis_pool is None:
        raise HTTPException(status_code=503, detail="Redis queue is not available")

    settings = req.model_dump(exclude_none=True)
    settings.pop("model", None)

    new_job = VideoJob(
        model=req.model,
        prompt=req.prompt,
        settings=settings
    )
    db.add(new_job)
    await db.commit()
    await db.refresh(new_job)

    await request.app.state.redis_pool.enqueue_job("generate_video_task", new_job.id)
    print(f"[API] VideoJob {new_job.id} ({new_job.model}) enqueued successfully.")

    return {
        "job_id": new_job.id,
        "model": new_job.model,
        "status": new_job.status,
        "created_at": new_job.created_at
    }


@router.get("/videos/{job_id}", response_model=VideoJobResponse)
async def get_video_job_status(
    job_id: str,
    request: Request,
    wait: bool = Query(False),
    db: AsyncSession = Depends(get_db)
):
    job = await db.get(VideoJob, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Video job not found")

    if wait and job.status in ["pending", "processing"]:
        timeout_seconds = 30
        poll_interval = 1.0

        for _ in range(int(timeout_seconds / poll_interval)):
            if await request.is_disconnected():
                print(f"[API] Client disconnected early for VideoJob: {job_id}")
                break

            db.expire_all()
            job = await db.get(VideoJob, job_id)

            if job.status in ["completed", "failed"]:
                break

            await asyncio.sleep(poll_interval)

    return {
        "job_id": job.id,
        "model": job.model,
        "status": job.status,
        "external_task_id": job.external_task_id,
        "output_video": f"/outputs/{os.path.basename(job.output_video)}" if job.output_video else None,
        "remote_video_url": job.remote_video_url,
        "error_message": job.error_message,
        "created_at": job.created_at,
        "updated_at": job.updated_at
    }


@router.post("/videos/callback")
async def video_generation_callback(
    payload: KieCallbackPayload,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(VideoJob).where(VideoJob.external_task_id == payload.data.taskId)
    )
    job = result.scalar_one_or_none()
    if not job:
        print(f"[API] Received Kie.ai callback for unknown taskId: {payload.data.taskId}")
        return {"code": 200, "msg": "success"}

    if job.status in ["completed", "failed"]:
        return {"code": 200, "msg": "success"}

    if payload.data.state == "success":
        remote_url = extract_result_url(payload.data.model_dump())
        job.remote_video_url = remote_url
        if remote_url:
            try:
                job.output_video = await download_video_async(
                    remote_url,
                    output_video=(job.settings or {}).get("output_video"),
                    job_id=job.id,
                )
            except Exception as exc:
                print(f"[API] Warning: failed to download video in callback for VideoJob {job.id}: {exc}")
        job.status = "completed"
        print(f"[API] VideoJob {job.id} marked completed via callback (taskId={payload.data.taskId}).")
    else:
        fail_code = payload.data.failCode or "unknown"
        fail_msg = payload.data.failMsg or payload.msg or "Video generation failed"
        job.status = "failed"
        job.error_message = f"Kling generation failed (code={fail_code}): {fail_msg}"
        print(f"[API] VideoJob {job.id} marked failed via callback (taskId={payload.data.taskId}): {job.error_message}")

    await db.commit()
    return {"code": 200, "msg": "success"}


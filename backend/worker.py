import asyncio
from arq.connections import RedisSettings
from db import async_session, REDIS_HOST, REDIS_PORT, REDIS_PASSWORD, REDIS_SSL
from schemas import Job
from pipeline import swap_face_async

async def swap_face_task(ctx, job_id: str):
    print(f"[Worker] Starting face swap task for Job ID: {job_id}")
    
    async with async_session() as db:
        job = await db.get(Job, job_id)
        if not job:
            print(f"[Worker] Error: Job {job_id} not found in database.")
            return
        
        job.status = "processing"
        await db.commit()
        
        source = job.source_image
        target = job.target_video
        settings = job.settings or {}

    try:
        output_path = await swap_face_async(
            source_image=source,
            target_video=target,
            output_video=settings.get("output_video")
        )
        
        async with async_session() as db:
            db_job = await db.get(Job, job_id)
            if db_job:
                db_job.status = "completed"
                db_job.output_video = output_path
                await db.commit()
                print(f"[Worker] Success: Job {job_id} completed successfully. Output: {output_path}")

    except Exception as e:
        error_msg = str(e)
        print(f"[Worker] Failure: Job {job_id} failed. Error: {error_msg}")
        
        async with async_session() as db:
            db_job = await db.get(Job, job_id)
            if db_job:
                db_job.status = "failed"
                db_job.error_message = error_msg
                await db.commit()

class WorkerSettings:
    functions = [swap_face_task]
    redis_settings = RedisSettings(
        host=REDIS_HOST,
        port=REDIS_PORT,
        password=REDIS_PASSWORD,
        ssl=REDIS_SSL.lower() in ("true", "1", "yes") if isinstance(REDIS_SSL, str) else bool(REDIS_SSL)
    )

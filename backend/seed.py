import asyncio
from db import init_db, async_session
from schemas import Job

async def seed_data():
    print("[Seed] Initializing database tables...")
    await init_db()
    print("[Seed] Database tables created successfully.")
    
    print("[Seed] Seeding a test job into the database...")
    async with async_session() as db:
        sample_job = Job(
            source_image="data/itsme.png",
            target_video="data/bday.mp4",
            status="pending",
            settings={
                "processors": ["face_swapper", "face_enhancer"],
                "execution_providers": ["coreml"],
                "video_encoder": "h264_videotoolbox",
                "video_quality": 80,
                "video_preset": "veryfast"
            }
        )
        db.add(sample_job)
        await db.commit()
        await db.refresh(sample_job)
        
        print("\n" + "="*50)
        print(f"Success! Test job seeded successfully.")
        print(f"Job ID: {sample_job.id}")
        print(f"Source Image: {sample_job.source_image}")
        print(f"Target Video: {sample_job.target_video}")
        print("="*50)
        print("\nTo process this job using the worker:")
        print(f"1. Make sure your Redis and Worker are running.")
        print(f"2. You can manually queue this job ID in ARQ or run the worker to process it.")

if __name__ == "__main__":
    asyncio.run(seed_data())

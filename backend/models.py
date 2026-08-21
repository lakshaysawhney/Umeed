from datetime import datetime
from typing import Optional
from pydantic import BaseModel, field_validator

class SwapRequest(BaseModel):
    source_image: str
    target_video: str
    output_video: Optional[str] = None

    @field_validator("output_video")
    @classmethod
    def validate_output_video(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if not v:
                return None
            if not v.endswith(".mp4"):
                raise ValueError("output_video must end with the '.mp4' extension")
        return v

class JobSubmitResponse(BaseModel):
    job_id: str
    status: str
    created_at: datetime

class JobResponse(BaseModel):
    job_id: str
    status: str
    output_video: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime

import re
from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator, model_validator

KLING_KEYFRAME_MODEL = "kling-4.0/flash-keyframe-to-video"
KLING_REFERENCE_MODEL = "kling-4.0/flash-reference-to-video"

KlingFlashModel = Literal[
    "kling-4.0/flash-keyframe-to-video",
    "kling-4.0/flash-reference-to-video",
]
KlingAspectRatio = Literal["auto", "16:9", "9:16", "1:1", "21:9", "4:3", "3:4"]
KlingElementTag = Literal["character", "animal", "prop", "costume", "scene", "effect", "others"]

_HTTP_URL_RE = re.compile(r"^https?://")
_ELEMENT_NAME_RE = re.compile(r"^[\u4e00-\u9fa5A-Za-z0-9_]{1,20}$")
_RESERVED_ELEMENT_NAME_RE = re.compile(
    r"^(?:(?:image|video|keyframe|object|audio)_\d+|first_frame|last_frame)$",
    re.IGNORECASE,
)


def _validate_http_url(url: str, field_name: str) -> str:
    url = url.strip()
    if not _HTTP_URL_RE.match(url):
        raise ValueError(f"{field_name} must be an http:// or https:// URL")
    return url


def _validate_mp4_filename(v: Optional[str]) -> Optional[str]:
    if v is not None:
        v = v.strip()
        if not v:
            return None
        if not v.endswith(".mp4"):
            raise ValueError("output_video must end with the '.mp4' extension")
    return v


class SwapRequest(BaseModel):
    source_image: str
    target_video: str
    output_video: Optional[str] = None

    @field_validator("output_video")
    @classmethod
    def validate_output_video(cls, v: Optional[str]) -> Optional[str]:
        return _validate_mp4_filename(v)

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


class KlingElement(BaseModel):
    name: str
    type: Literal["image", "video"] = "image"
    image_urls: Optional[List[str]] = None
    video_url: Optional[str] = None
    tag: Optional[KlingElementTag] = None
    description: Optional[str] = Field(default=None, max_length=100)
    voice_url: Optional[str] = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        if not _ELEMENT_NAME_RE.match(v):
            raise ValueError(
                "Element name must be 1-20 characters of Chinese characters, letters, digits, or underscores"
            )
        if _RESERVED_ELEMENT_NAME_RE.match(v):
            raise ValueError(
                f"Element name '{v}' is reserved (image_N, video_N, keyframe_N, object_N, audio_N, first_frame, last_frame)"
            )
        return v

    @field_validator("voice_url")
    @classmethod
    def validate_voice_url(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            return _validate_http_url(v, "voice_url")
        return v

    @model_validator(mode="after")
    def validate_element_type_fields(self) -> "KlingElement":
        if self.type == "image":
            if self.video_url is not None:
                raise ValueError("video_url cannot be used when element type is 'image'")
            if not self.image_urls or not (2 <= len(self.image_urls) <= 4):
                raise ValueError("Image element requires 2 to 4 image_urls")
            self.image_urls = [_validate_http_url(u, "image_urls") for u in self.image_urls]
            if self.voice_url is not None and self.tag is not None and self.tag != "character":
                raise ValueError("voice_url on an image element requires tag to be 'character' or omitted")
        else:
            if self.image_urls is not None:
                raise ValueError("image_urls cannot be used when element type is 'video'")
            if not self.video_url:
                raise ValueError("Video element requires video_url")
            self.video_url = _validate_http_url(self.video_url, "video_url")
            if self.tag is not None and self.tag != "character":
                raise ValueError("Video elements only support tag='character'")
        return self


class VideoGenerateRequest(BaseModel):
    model: Optional[KlingFlashModel] = None
    prompt: str = Field(..., min_length=1, max_length=8000)
    duration: int = Field(default=5, ge=3, le=20)
    resolution: Literal["720p"] = "720p"
    aspect_ratio: Optional[KlingAspectRatio] = None

    # Keyframe-to-video field
    first_frame_url: Optional[str] = None

    # Reference-to-video fields
    image_urls: Optional[List[str]] = None
    video_urls: Optional[List[str]] = None
    keep_original_sound: Optional[bool] = None
    elements: Optional[List[KlingElement]] = None

    # Optional callback & local output naming
    callback_url: Optional[str] = None
    output_video: Optional[str] = None

    @field_validator("first_frame_url")
    @classmethod
    def validate_first_frame_url(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            return _validate_http_url(v, "first_frame_url")
        return v

    @field_validator("callback_url")
    @classmethod
    def validate_callback_url(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            return _validate_http_url(v, "callback_url")
        return v

    @field_validator("output_video")
    @classmethod
    def validate_output_video(cls, v: Optional[str]) -> Optional[str]:
        return _validate_mp4_filename(v)

    @model_validator(mode="after")
    def validate_model_payload(self) -> "VideoGenerateRequest":
        has_ref_fields = any([
            self.image_urls is not None and len(self.image_urls) > 0,
            self.video_urls is not None and len(self.video_urls) > 0,
            self.elements is not None and len(self.elements) > 0,
            self.keep_original_sound is not None,
        ])

        if self.model is None:
            self.model = KLING_REFERENCE_MODEL if has_ref_fields else KLING_KEYFRAME_MODEL

        if self.model == KLING_KEYFRAME_MODEL:
            if has_ref_fields:
                raise ValueError(
                    "image_urls, video_urls, elements, and keep_original_sound are only supported by "
                    f"'{KLING_REFERENCE_MODEL}'"
                )
            if self.aspect_ratio == "auto":
                raise ValueError(f"aspect_ratio='auto' is not supported by '{KLING_KEYFRAME_MODEL}'")
        else:
            if self.first_frame_url is not None:
                raise ValueError(f"first_frame_url is only supported by '{KLING_KEYFRAME_MODEL}'")

            images = self.image_urls or []
            videos = self.video_urls or []
            elements = self.elements or []

            if len(images) > 10:
                raise ValueError("image_urls supports at most 10 URLs")
            if len(videos) > 5:
                raise ValueError("video_urls supports at most 5 URLs")
            if len(elements) > 7:
                raise ValueError("elements supports at most 7 items")

            if self.image_urls is not None:
                self.image_urls = [_validate_http_url(u, "image_urls") for u in images]
            if self.video_urls is not None:
                self.video_urls = [_validate_http_url(u, "video_urls") for u in videos]

            seen_names = set()
            video_element_count = 0
            for elem in elements:
                lower_name = elem.name.lower()
                if lower_name in seen_names:
                    raise ValueError(f"Duplicate element name (case-insensitive): '{elem.name}'")
                seen_names.add(lower_name)
                if elem.type == "video":
                    video_element_count += 1

            if video_element_count > 3:
                raise ValueError("At most 3 video elements are allowed")
            if len(videos) + video_element_count > 5:
                raise ValueError("Reference videos plus video elements cannot exceed 5 in total")
            if len(images) + len(videos) + len(elements) > 15:
                raise ValueError("image_urls, video_urls, and elements combined cannot exceed 15 items")

        return self


class VideoJobSubmitResponse(BaseModel):
    job_id: str
    model: str
    status: str
    created_at: datetime


class VideoJobResponse(BaseModel):
    job_id: str
    model: str
    status: str
    external_task_id: Optional[str] = None
    output_video: Optional[str] = None
    remote_video_url: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class KieCallbackData(BaseModel):
    taskId: str
    model: str
    state: Literal["success", "fail"]
    param: Optional[str] = None
    resultJson: Optional[str] = None
    failCode: Optional[str] = None
    failMsg: Optional[str] = None
    costTime: Optional[int] = None
    completeTime: Optional[int] = None
    createTime: Optional[int] = None
    updateTime: Optional[int] = None
    creditsConsumed: Optional[float] = None


class KieCallbackPayload(BaseModel):
    code: int
    msg: str
    data: KieCallbackData


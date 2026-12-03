import asyncio
import hashlib
import os
from typing import Literal
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

try:
    import edge_tts
except ImportError:
    edge_tts = None

router = APIRouter(prefix="/api/tts", tags=["tts"])

CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tts_cache")
os.makedirs(CACHE_DIR, exist_ok=True)

VoiceRole = Literal["teacher", "peer_female", "peer_male"]

# Language metadata exposed to frontend & VR clients
LANGUAGES = [
    {"code": "hinglish", "label": "Hinglish", "native": "Hinglish (Hindi + English)", "bcp47": "hi-IN"},
    {"code": "en", "label": "English (India)", "native": "English (India)", "bcp47": "en-IN"},
    {"code": "hi", "label": "Hindi", "native": "हिन्दी", "bcp47": "hi-IN"},
    {"code": "pa", "label": "Punjabi", "native": "ਪੰਜਾਬੀ", "bcp47": "pa-IN"},
    {"code": "mr", "label": "Marathi", "native": "मराठी", "bcp47": "mr-IN"},
    {"code": "ta", "label": "Tamil", "native": "தமிழ்", "bcp47": "ta-IN"},
    {"code": "te", "label": "Telugu", "native": "తెలుగు", "bcp47": "te-IN"},
    {"code": "bn", "label": "Bengali", "native": "বাংলা", "bcp47": "bn-IN"},
    {"code": "gu", "label": "Gujarati", "native": "ગુજરાતી", "bcp47": "gu-IN"},
    {"code": "kn", "label": "Kannada", "native": "ಕನ್ನಡ", "bcp47": "kn-IN"},
]

# Neural Indian voices per language & speaker role
VOICE_MAP: dict[str, dict[VoiceRole, str]] = {
    "en": {
        "teacher": "en-IN-NeerjaNeural",
        "peer_female": "en-IN-NeerjaExpressiveNeural",
        "peer_male": "en-IN-PrabhatNeural",
    },
    "hinglish": {
        "teacher": "hi-IN-SwaraNeural",
        "peer_female": "hi-IN-SwaraNeural",
        "peer_male": "hi-IN-MadhurNeural",
    },
    "hi": {
        "teacher": "hi-IN-SwaraNeural",
        "peer_female": "hi-IN-SwaraNeural",
        "peer_male": "hi-IN-MadhurNeural",
    },
    "pa": {
        "teacher": "hi-IN-SwaraNeural",
        "peer_female": "hi-IN-SwaraNeural",
        "peer_male": "hi-IN-MadhurNeural",
    },
    "mr": {
        "teacher": "mr-IN-AarohiNeural",
        "peer_female": "mr-IN-AarohiNeural",
        "peer_male": "mr-IN-ManoharNeural",
    },
    "ta": {
        "teacher": "ta-IN-PallaviNeural",
        "peer_female": "ta-IN-PallaviNeural",
        "peer_male": "ta-IN-ValluvarNeural",
    },
    "te": {
        "teacher": "te-IN-ShrutiNeural",
        "peer_female": "te-IN-ShrutiNeural",
        "peer_male": "te-IN-MohanNeural",
    },
    "bn": {
        "teacher": "bn-IN-TanishaaNeural",
        "peer_female": "bn-IN-TanishaaNeural",
        "peer_male": "bn-IN-BashkarNeural",
    },
    "gu": {
        "teacher": "gu-IN-DhwaniNeural",
        "peer_female": "gu-IN-DhwaniNeural",
        "peer_male": "gu-IN-NiranjanNeural",
    },
    "kn": {
        "teacher": "kn-IN-SapnaNeural",
        "peer_female": "kn-IN-SapnaNeural",
        "peer_male": "kn-IN-GaganNeural",
    },
}

FALLBACK_VOICES: dict[VoiceRole, str] = {
    "teacher": "hi-IN-SwaraNeural",
    "peer_female": "hi-IN-SwaraNeural",
    "peer_male": "hi-IN-MadhurNeural",
}


class TtsRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=600)
    lang: str = Field(default="hinglish")
    role: VoiceRole = Field(default="teacher")


class WarmItem(BaseModel):
    text: str = Field(..., min_length=1, max_length=600)
    role: VoiceRole = Field(default="teacher")


class WarmRequest(BaseModel):
    lang: str = Field(default="hinglish")
    items: list[WarmItem] = Field(default_factory=list)


def _cache_path(text: str, voice: str, rate: str, pitch: str) -> str:
    key = hashlib.sha256(f"{voice}|{rate}|{pitch}|{text}".encode("utf-8")).hexdigest()
    return os.path.join(CACHE_DIR, f"{key}.mp3")


@router.get("/languages")
async def list_languages():
    return {"languages": LANGUAGES}


async def _synthesize_to_cache(text: str, lang: str, role: VoiceRole) -> str:
    if edge_tts is None:
        raise HTTPException(status_code=503, detail="edge-tts package is not installed")

    clean_text = text.strip()
    voices = VOICE_MAP.get(lang.lower().strip(), VOICE_MAP["hinglish"])
    voice = voices.get(role, FALLBACK_VOICES[role])
    rate = "-10%"
    pitch = "+2Hz" if role != "peer_male" else "+0Hz"

    out_path = _cache_path(clean_text, voice, rate, pitch)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 0:
        return out_path

    tmp_path = f"{out_path}.{os.getpid()}.tmp"
    try:
        communicate = edge_tts.Communicate(clean_text, voice=voice, rate=rate, pitch=pitch)
        await communicate.save(tmp_path)
        os.replace(tmp_path, out_path)
        return out_path
    except Exception:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        fallback_voice = FALLBACK_VOICES[role]
        fallback_path = _cache_path(clean_text, fallback_voice, rate, pitch)
        if os.path.exists(fallback_path) and os.path.getsize(fallback_path) > 0:
            return fallback_path
        try:
            communicate = edge_tts.Communicate(clean_text, voice=fallback_voice, rate=rate, pitch=pitch)
            await communicate.save(tmp_path)
            os.replace(tmp_path, fallback_path)
            return fallback_path
        except Exception as exc:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
            raise HTTPException(status_code=502, detail=f"TTS synthesis failed: {exc}") from exc


@router.post("/warm")
async def warm_speech(req: WarmRequest):
    sem = asyncio.Semaphore(6)

    async def _warm_one(item: WarmItem):
        async with sem:
            try:
                await _synthesize_to_cache(item.text, req.lang, item.role)
            except Exception:
                pass

    await asyncio.gather(*[_warm_one(it) for it in req.items[:60]])
    return {"warmed": len(req.items[:60])}


@router.post("")
async def synthesize_speech(req: TtsRequest):
    out_path = await _synthesize_to_cache(req.text, req.lang, req.role)
    return FileResponse(out_path, media_type="audio/mpeg")

import os
import sys
import json
import time
import asyncio
import argparse
from typing import Any, Awaitable, Callable, Dict, Optional

import httpx
from dotenv import load_dotenv

from models import KLING_KEYFRAME_MODEL, KLING_REFERENCE_MODEL

load_dotenv()

KIE_API_BASE_URL = os.getenv("KIE_API_BASE_URL", "https://api.kie.ai").rstrip("/")
CREATE_TASK_PATH = "/api/v1/jobs/createTask"
RECORD_INFO_PATH = "/api/v1/jobs/recordInfo"


def _get_api_key(api_key: Optional[str] = None) -> str:
    key = api_key or os.getenv("KIE_API_KEY")
    if not key:
        raise RuntimeError("KIE_API_KEY environment variable is not set")
    return key


def _get_headers(api_key: Optional[str] = None) -> Dict[str, str]:
    return {
        "Authorization": f"Bearer {_get_api_key(api_key)}",
        "Content-Type": "application/json",
    }


def build_kie_payload(model: str, settings: Dict[str, Any]) -> Dict[str, Any]:
    """Build a strict Kie.ai createTask request payload matching the Kling 4.0 Flash OpenAPI spec."""
    input_data: Dict[str, Any] = {
        "prompt": settings["prompt"],
        "duration": settings.get("duration", 5),
        "resolution": settings.get("resolution", "720p"),
    }

    if settings.get("aspect_ratio") is not None:
        input_data["aspect_ratio"] = settings["aspect_ratio"]

    if model == KLING_KEYFRAME_MODEL:
        if settings.get("first_frame_url"):
            input_data["first_frame_url"] = settings["first_frame_url"]
    elif model == KLING_REFERENCE_MODEL:
        if settings.get("image_urls") is not None:
            input_data["image_urls"] = settings["image_urls"]
        if settings.get("video_urls") is not None:
            input_data["video_urls"] = settings["video_urls"]
        if settings.get("keep_original_sound") is not None:
            input_data["keep_original_sound"] = settings["keep_original_sound"]
        if settings.get("elements") is not None:
            cleaned_elements = []
            for elem in settings["elements"]:
                cleaned = {k: v for k, v in elem.items() if v is not None}
                cleaned_elements.append(cleaned)
            input_data["elements"] = cleaned_elements
    else:
        raise ValueError(f"Unsupported Kling 4.0 Flash model: {model}")

    payload: Dict[str, Any] = {
        "model": model,
        "input": input_data,
    }

    callback_url = settings.get("callback_url") or os.getenv("KIE_CALLBACK_URL")
    if callback_url:
        payload["callBackUrl"] = callback_url

    return payload


def extract_result_url(task_data: Dict[str, Any]) -> Optional[str]:
    """Extract the first generated video URL from Kie.ai recordInfo / callback data."""
    result_json = task_data.get("resultJson")
    if isinstance(result_json, str) and result_json.strip():
        try:
            parsed = json.loads(result_json)
            urls = parsed.get("resultUrls") if isinstance(parsed, dict) else None
            if urls:
                return urls[0]
        except json.JSONDecodeError:
            pass
    elif isinstance(result_json, dict):
        urls = result_json.get("resultUrls")
        if urls:
            return urls[0]

    response_obj = task_data.get("response")
    if isinstance(response_obj, dict):
        urls = response_obj.get("resultUrls")
        if urls:
            return urls[0]

    return None


async def create_kling_task(
    payload: Dict[str, Any],
    api_key: Optional[str] = None,
    base_url: Optional[str] = None,
    client: Optional[httpx.AsyncClient] = None,
) -> str:
    url = f"{(base_url or KIE_API_BASE_URL).rstrip('/')}{CREATE_TASK_PATH}"
    headers = _get_headers(api_key)

    async def _send(http_client: httpx.AsyncClient) -> Dict[str, Any]:
        resp = await http_client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        return resp.json()

    if client is not None:
        body = await _send(client)
    else:
        async with httpx.AsyncClient(timeout=60.0) as http_client:
            body = await _send(http_client)

    code = body.get("code")
    if code != 200:
        raise RuntimeError(f"Kie.ai createTask failed (code={code}): {body.get('msg', 'Unknown error')}")

    task_id = (body.get("data") or {}).get("taskId")
    if not task_id:
        raise RuntimeError(f"Kie.ai createTask did not return taskId: {body}")

    return task_id


async def get_kling_task_details(
    task_id: str,
    api_key: Optional[str] = None,
    base_url: Optional[str] = None,
    client: Optional[httpx.AsyncClient] = None,
) -> Dict[str, Any]:
    url = f"{(base_url or KIE_API_BASE_URL).rstrip('/')}{RECORD_INFO_PATH}"
    headers = _get_headers(api_key)

    async def _send(http_client: httpx.AsyncClient) -> Dict[str, Any]:
        resp = await http_client.get(url, headers=headers, params={"taskId": task_id})
        resp.raise_for_status()
        return resp.json()

    if client is not None:
        body = await _send(client)
    else:
        async with httpx.AsyncClient(timeout=60.0) as http_client:
            body = await _send(http_client)

    code = body.get("code")
    if code != 200:
        raise RuntimeError(f"Kie.ai recordInfo failed (code={code}): {body.get('msg', 'Unknown error')}")

    data = body.get("data")
    if not isinstance(data, dict):
        raise RuntimeError(f"Kie.ai recordInfo returned empty data for taskId={task_id}")

    return data


async def download_video_async(
    video_url: str,
    output_video: Optional[str] = None,
    job_id: Optional[str] = None,
    client: Optional[httpx.AsyncClient] = None,
) -> str:
    root_dir = os.path.dirname(os.path.abspath(__file__))
    outputs_dir = os.path.join(root_dir, "outputs")
    os.makedirs(outputs_dir, exist_ok=True)

    if output_video:
        filename = os.path.basename(output_video)
    else:
        suffix = job_id or str(int(time.time()))
        filename = f"kling_{suffix}.mp4"

    abs_output = os.path.abspath(os.path.join(outputs_dir, filename))

    async def _stream_to_file(http_client: httpx.AsyncClient) -> None:
        async with http_client.stream("GET", video_url) as resp:
            resp.raise_for_status()
            with open(abs_output, "wb") as f:
                async for chunk in resp.aiter_bytes(chunk_size=65536):
                    f.write(chunk)

    if client is not None:
        await _stream_to_file(client)
    else:
        async with httpx.AsyncClient(follow_redirects=True, timeout=180.0) as http_client:
            await _stream_to_file(http_client)

    print(f"[VideoPipeline] Downloaded generated video to: {abs_output}")
    return abs_output


async def generate_video_async(
    model: str,
    settings: Dict[str, Any],
    job_id: str,
    on_task_created: Optional[Callable[[str], Awaitable[None]]] = None,
    poll_timeout: int = 900,
    initial_poll_interval: float = 3.0,
    max_poll_interval: float = 15.0,
    api_key: Optional[str] = None,
    base_url: Optional[str] = None,
    client: Optional[httpx.AsyncClient] = None,
) -> Dict[str, Any]:
    """Submit a Kling 4.0 Flash video task to Kie.ai, poll until completion, and download the output MP4."""
    payload = build_kie_payload(model, settings)
    print(f"[VideoPipeline] Submitting task to Kie.ai ({model}) for Job {job_id}...")

    async def _run(http_client: httpx.AsyncClient) -> Dict[str, Any]:
        task_id = await create_kling_task(payload, api_key=api_key, base_url=base_url, client=http_client)
        print(f"[VideoPipeline] Kie.ai task created: {task_id} (Job {job_id})")

        if on_task_created is not None:
            await on_task_created(task_id)

        deadline = time.monotonic() + poll_timeout
        interval = initial_poll_interval

        while True:
            task_data = await get_kling_task_details(
                task_id, api_key=api_key, base_url=base_url, client=http_client
            )
            state = task_data.get("state")

            if state == "success":
                remote_url = extract_result_url(task_data)
                if not remote_url:
                    raise RuntimeError(f"Kie.ai task {task_id} succeeded without resultUrls")

                output_path = await download_video_async(
                    remote_url,
                    output_video=settings.get("output_video"),
                    job_id=job_id,
                    client=http_client,
                )
                return {
                    "task_id": task_id,
                    "output_video": output_path,
                    "remote_video_url": remote_url,
                    "cost_time": task_data.get("costTime"),
                    "credits_consumed": task_data.get("creditsConsumed"),
                }

            if state == "fail":
                fail_code = task_data.get("failCode") or "unknown"
                fail_msg = task_data.get("failMsg") or "Video generation failed"
                raise RuntimeError(f"Kling generation failed (code={fail_code}): {fail_msg}")

            if time.monotonic() >= deadline:
                raise TimeoutError(
                    f"Timed out waiting for Kie.ai task {task_id} after {poll_timeout}s (last state={state})"
                )

            await asyncio.sleep(interval)
            interval = min(interval * 1.5, max_poll_interval)

    if client is not None:
        return await _run(client)

    async with httpx.AsyncClient(follow_redirects=True, timeout=180.0) as http_client:
        return await _run(http_client)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Kie.ai Kling 4.0 Flash Video Generation Pipeline")
    parser.add_argument("-p", "--prompt", required=True, help="Video generation prompt")
    parser.add_argument(
        "-m",
        "--model",
        default=KLING_KEYFRAME_MODEL,
        choices=[KLING_KEYFRAME_MODEL, KLING_REFERENCE_MODEL],
        help="Kling 4.0 Flash model variant",
    )
    parser.add_argument("--first-frame", dest="first_frame_url", help="Optional first frame URL (keyframe model)")
    parser.add_argument("-d", "--duration", type=int, default=5, help="Duration in seconds (3-20)")
    parser.add_argument("--aspect-ratio", dest="aspect_ratio", help="Output aspect ratio")
    parser.add_argument("-o", "--output", dest="output_video", help="Optional output .mp4 filename")

    args = parser.parse_args()
    cli_settings = {
        "prompt": args.prompt,
        "duration": args.duration,
        "resolution": "720p",
        "aspect_ratio": args.aspect_ratio,
        "first_frame_url": args.first_frame_url,
        "output_video": args.output_video,
    }

    try:
        res = asyncio.run(generate_video_async(args.model, cli_settings, job_id="cli"))
        print(f"[Success] Video generated: {res['output_video']} (remote: {res['remote_video_url']})")
    except Exception as ex:
        print(f"Video pipeline error: {ex}", file=sys.stderr)
        sys.exit(1)

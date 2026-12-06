#!/usr/bin/env python3
"""Generate one Arabic narration WAV with Gemini 3.8 Flash TTS.

The API key is read only from GEMINI_API_KEY (GitHub Actions secret).
No key or request body is written to disk or printed.
"""
from __future__ import annotations

import base64
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

MODEL = "gemini-3.8-flash-tts"
ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
STYLE = (
    "Warm, calm, gentle storyteller; unhurried pacing; clear, natural "
    "Modern Standard Arabic pronunciation; reassuring teacher-like delivery "
    "with soft, expressive pauses."
)
ALLOWED_VOICES = {"Algieba", "Aoede", "Callirrhoe", "Kore"}


def extract_audio(response: dict) -> bytes:
    direct = response.get("output_audio")
    if isinstance(direct, dict) and direct.get("data"):
        encoded = direct["data"]
    else:
        encoded = None
        for step in response.get("steps", []):
            if step.get("type") != "model_output":
                continue
            for part in step.get("content", []):
                if part.get("type") == "audio" and part.get("data"):
                    encoded = part["data"]
        if not encoded:
            raise RuntimeError("Gemini returned no audio data.")
    try:
        audio = base64.b64decode(encoded, validate=True)
    except Exception as exc:
        raise RuntimeError("Gemini returned invalid audio encoding.") from exc
    if len(audio) < 44 or audio[:4] != b"RIFF" or audio[8:12] != b"WAVE":
        raise RuntimeError("The response was not a valid WAV audio file.")
    return audio


def main() -> int:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    text = os.environ.get("NARRATION_TEXT", "").strip()
    filename = os.environ.get("OUTPUT_FILENAME", "arabic-narration").strip()
    voice = os.environ.get("TTS_VOICE", "Algieba").strip()
    free_tier_confirmed = os.environ.get("CONFIRM_FREE_TIER", "").lower() == "true"

    if not free_tier_confirmed:
        print("Generation stopped: confirm that the API key belongs to a Free Tier project with billing disabled.", file=sys.stderr)
        return 2
    if not api_key:
        print("Missing GitHub Actions secret: GEMINI_API_KEY", file=sys.stderr)
        return 2
    if not text:
        print("No narration text was supplied.", file=sys.stderr)
        return 2
    if len(text) > 12000:
        print("Text is too long for one generation. Split it into shorter passages.", file=sys.stderr)
        return 2
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,63}", filename):
        print("Filename must use 1-64 English letters, digits, hyphens or underscores.", file=sys.stderr)
        return 2
    if voice not in ALLOWED_VOICES:
        print("Unsupported voice selection.", file=sys.stderr)
        return 2

    payload = {
        "model": MODEL,
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [{
                    "type": "speech_metadata",
                    "style": STYLE,
                }],
            }],
        }],
        "response_format": {"type": "audio"},
        "generation_config": {
            "speech_config": [{"voice": voice}],
        },
    }

    request = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=240) as result:
            response = json.loads(result.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        message = ""
        try:
            error_data = json.loads(exc.read().decode("utf-8"))
            message = error_data.get("error", {}).get("message", "")
        except Exception:
            pass
        print(f"Gemini API request failed (HTTP {exc.code}). {message}".strip(), file=sys.stderr)
        return 1
    except urllib.error.URLError as exc:
        print(f"Could not reach Gemini API: {exc.reason}", file=sys.stderr)
        return 1
    except (TimeoutError, json.JSONDecodeError) as exc:
        print(f"Gemini API response could not be processed: {exc}", file=sys.stderr)
        return 1

    try:
        audio = extract_audio(response)
    except RuntimeError as exc:
        print(str(exc), file=sys.stderr)
        return 1

    output_dir = Path("generated-audio")
    output_dir.mkdir(parents=True, exist_ok=True)
    wav_path = output_dir / f"{filename}.wav"
    transcript_path = output_dir / f"{filename}.txt"
    wav_path.write_bytes(audio)
    transcript_path.write_text(text + "\n", encoding="utf-8")
    print(f"Generated {wav_path} ({len(audio)} bytes) using {MODEL} / {voice}.")
    print("The WAV and matching transcript are ready in the workflow artifact.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

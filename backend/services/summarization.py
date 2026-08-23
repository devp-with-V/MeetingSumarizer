import json
import re
import httpx
from backend.config import OPENROUTER_API_KEY, OPENROUTER_BASE_URL, OPENROUTER_MODEL

SUMMARIZE_PROMPT = """You are an expert meeting analyst. Given the following meeting transcript, extract:
1. A concise summary (2-3 sentences)
2. Key decisions made (bulleted list, as strings)
3. Action items (each with: "task", "owner" (person name or "Unknown"), "deadline" (date string or "Not specified"))

Respond ONLY in valid JSON with exactly these keys: "summary", "key_decisions", "action_items".
Do NOT include any markdown code fences or extra text outside the JSON.

Transcript:
{transcript}"""


def summarize_transcript(transcript: str) -> dict:
    """
    Call OpenRouter LLM to summarize transcript.
    Returns dict with keys: summary, key_decisions, action_items
    """
    if not OPENROUTER_API_KEY:
        raise ValueError("OPENROUTER_API_KEY is not set in environment variables.")

    prompt = SUMMARIZE_PROMPT.format(transcript=transcript)

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://meeting-summarizer.local",
        "X-Title": "Meeting Summarizer",
    }

    payload = {
        "model": OPENROUTER_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.3,
    }

    with httpx.Client(timeout=120.0) as client:
        response = client.post(
            f"{OPENROUTER_BASE_URL}/chat/completions",
            headers=headers,
            json=payload,
        )
        response.raise_for_status()

    data = response.json()
    content = data["choices"][0]["message"]["content"].strip()

    # Strip markdown fences if model includes them
    content = re.sub(r"^`(?:json)?\s*", "", content)
    content = re.sub(r"\s*`$", "", content)

    result = json.loads(content)
    return {
        "summary": result.get("summary", ""),
        "key_decisions": result.get("key_decisions", []),
        "action_items": result.get("action_items", []),
    }

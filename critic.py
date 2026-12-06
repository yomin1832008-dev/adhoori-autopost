"""Second-opinion "fresh viewer" review of a queued reel, by Gemini (free tier).

Runs inside notify.py before the preview email. It only adds a score and notes to the
email; it never blocks or changes a post. Without GEMINI_API_KEY it does nothing.
"""
import json
import os
import time

PROMPT = """You are a harsh short-form video editor and a typical Pakistani/Indian Instagram Reels viewer
who has never seen this channel. Watch this Hindi/Urdu cartoon fable reel.

Our numbers: viewers leave after 19-26 seconds on average, and reels stall at ~1,300 views.
Judge it the way the Reels/Shorts test audience would. Reply ONLY with JSON:
{"hook_3s": 1-10, "would_keep_watching_at_10s": 1-10, "clear_story": 1-10, "pacing": 1-10,
 "ending_payoff": 1-10, "would_send_to_someone": 1-10, "overall": 1-10,
 "first_swipe_second": <second where a bored viewer most likely swipes, number>,
 "biggest_problem": "<one sentence>", "one_fix": "<one concrete change>",
 "who_would_you_send_it_to": "<one short phrase or 'nobody'>"}"""


PREFERRED = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"]


def _models(client):
    """Free-tier flash models, newest first (each has its own small daily quota)."""
    want = os.environ.get("GEMINI_MODEL", "").strip()
    if want:
        return [want]
    try:
        names = {m.name.split("/")[-1] for m in client.models.list()}
    except Exception:
        names = set()
    picked = [m for m in PREFERRED if not names or m in names]
    extra = sorted([n for n in names if n.startswith("gemini-") and "flash" in n and n not in PREFERRED
                    and not any(x in n for x in ("image", "tts", "live", "audio", "exp", "2.", "1."))], reverse=True)
    return (picked + extra)[:6] or PREFERRED


def review(video_path, limit_s=150):
    """Never lets the preview email wait more than limit_s seconds."""
    import threading
    box = {}
    t = threading.Thread(target=lambda: box.update(r=_review(video_path)), daemon=True)
    t.start()
    t.join(limit_s)
    if "r" in box:
        return box["r"]
    return {"error": f"Gemini did not answer within {limit_s} s (free quota used up or model busy)"} if os.environ.get("GEMINI_API_KEY") else None


def _review(video_path):
    key = os.environ.get("GEMINI_API_KEY")
    if not key or not os.path.exists(video_path):
        return None
    try:
        from google import genai
        client = genai.Client(api_key=key)
        f = client.files.upload(file=str(video_path))
        for _ in range(60):
            f = client.files.get(name=f.name)
            if str(getattr(f.state, "name", f.state)) != "PROCESSING":
                break
            time.sleep(3)
        data, last = None, None
        models = _models(client)
        for model in models + models:  # quota is per model; busy models get a second try after a pause
            if data is not None:
                break
            if last is not None and model == models[0]:
                time.sleep(20)
            try:
                r = client.models.generate_content(model=model, contents=[f, PROMPT],
                                                   config={"response_mime_type": "application/json"})
                data = json.loads(r.text)
                data["model"] = model
            except Exception as e:
                last = e
                import sys
                print(f"[critic] {model}: {str(e)[:160]}", file=sys.stderr)
                if not any(c in str(e) for c in ("429", "RESOURCE_EXHAUSTED", "404", "503", "UNAVAILABLE", "500")):
                    raise
        if data is None:
            raise last
        try:
            client.files.delete(name=f.name)
        except Exception:
            pass
        return data
    except Exception as e:  # never block a post on the critic
        return {"error": str(e)[:300]}


def markdown(data):
    if not data:
        return []
    if "error" in data:
        return ["", f"**Gemini viewer test:** skipped ({data['error'][:150]})"]
    flag = " ⚠️ weak, consider `/fix`" if (data.get("overall") or 0) < 7 or (data.get("hook_3s") or 0) < 7 else ""
    return ["", f"**Gemini viewer test ({data.get('model', '')}): {data.get('overall', '?')}/10{flag}**",
            f"- Hook (3 s): {data.get('hook_3s', '?')}/10 · still watching at 10 s: {data.get('would_keep_watching_at_10s', '?')}/10"
            f" · likely swipe at: {data.get('first_swipe_second', '?')} s",
            f"- Story: {data.get('clear_story', '?')}/10 · pacing: {data.get('pacing', '?')}/10 · ending: {data.get('ending_payoff', '?')}/10"
            f" · would send: {data.get('would_send_to_someone', '?')}/10 ({data.get('who_would_you_send_it_to', '')})",
            f"- Biggest problem: {data.get('biggest_problem', '')}",
            f"- One fix: {data.get('one_fix', '')}"]


if __name__ == "__main__":  # manual test: python critic.py path/to/video.mp4
    import sys
    print(json.dumps(review(sys.argv[1]), indent=2, ensure_ascii=False))
# x 19:41:06

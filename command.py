"""Handle owner commands on a reel preview issue (COUNCIL §9).

/stop /fix <note>   hold the reel on this issue
/approve            post this reel at the next 30-min post check
/idea <text>        Pitch D for the next Arena
/status /lessons    answered right away from state/
/report /run /bank  queued for the next daily council run (13:41 PKT)
"""
import datetime as dt
import json
import os
import re
from pathlib import Path

import gh

ROOT = Path(__file__).resolve().parent
FEEDBACK = ROOT / "learning" / "feedback.md"
STATE = ROOT / "state"
NOW = dt.datetime.now(dt.timezone.utc)


def _folder(issue):
    slug = re.search(r"<!-- slug:(.+?) -->", issue.get("body") or "")
    return (ROOT / "queue" / slug.group(1)) if slug else None


def _requests():
    p = STATE / "requests.json"
    try:
        return json.loads(p.read_text())
    except Exception:
        return {"run": False, "bank": 0, "report": False}


def _save_requests(r):
    STATE.mkdir(exist_ok=True)
    (STATE / "requests.json").write_text(json.dumps(r, indent=2) + "\n")


def hold(issue, action, note):
    folder = _folder(issue)
    if not folder:
        return "Could not find which post this is."
    post_path = folder / "post.json"
    if not post_path.exists():
        return "This post is not in the queue any more (it may already be posted)."
    cfg = json.loads(post_path.read_text())
    cfg["approved"] = False
    cfg["hold"] = {"action": action, "note": note, "at": NOW.isoformat()}
    post_path.write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n")
    FEEDBACK.parent.mkdir(exist_ok=True)
    with FEEDBACK.open("a", encoding="utf-8") as f:
        topic = cfg.get("meta", {}).get("topic", folder.name)
        f.write(f"- {dt.date.today()} /{action} on \"{topic}\": {note or '(no reason given)'}\n")
    if action == "stop":
        gh.close(issue["number"])
        return "Held. This reel will not be posted."
    return f"Held for a fix: \"{note}\". The next production run will remake it (top-priority FIX LIST item)."


def approve(issue):
    folder = _folder(issue)
    post_path = folder / "post.json" if folder else None
    if not post_path or not post_path.exists():
        return "This post is not in the queue any more (it may already be posted)."
    cfg = json.loads(post_path.read_text())
    cfg["approved"] = True
    cfg.pop("hold", None)
    cfg["post_after"] = NOW.replace(microsecond=0).isoformat()
    post_path.write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n")
    return "Approved. It goes out at the next post check (within about 30 minutes)."


def idea(text):
    if not text:
        return "Write the idea after /idea, e.g. `/idea pyasa kauwa, but the stones belonged to someone`."
    STATE.mkdir(exist_ok=True)
    with (STATE / "IDEA_INBOX.md").open("a", encoding="utf-8") as f:
        f.write(f"- {dt.date.today()} PITCH D from Usama: {text}\n")
    return "Added as Pitch D for the next Arena."


def status():
    try:
        s = json.loads((STATE / "state.json").read_text())
    except Exception:
        return "No state yet."
    lines = ["```", "──────── COUNCIL STATE ────────"]
    for k in ["cycle", "phase", "idea", "fallback", "revision", "open_issues", "experiment", "median_10", "next_action", "updated"]:
        v = s.get(k)
        if isinstance(v, (dict, list)):
            v = json.dumps(v, ensure_ascii=False)
        lines.append(f"{k + ':':<14}{v}")
    lines += ["───────────────────────────────", "```"]
    r = _requests()
    if r.get("run") or r.get("bank") or r.get("report"):
        lines.append(f"Queued for the next run: {json.dumps(r)}")
    return "\n".join(lines)


def lessons():
    p = STATE / "LESSONS.md"
    if not p.exists():
        return "No lessons yet."
    items = [l for l in p.read_text(encoding="utf-8").splitlines() if re.match(r"^\d+\.", l)]
    return "\n".join(items[:10]) or "No lessons yet."


def queue_request(kind):
    r = _requests()
    if kind == "bank":
        r["bank"] = int(r.get("bank", 0)) + 1
    else:
        r[kind] = True
    _save_requests(r)
    what = {"run": "a full cycle", "bank": "one extra reserve reel", "report": "the 7-day report"}[kind]
    return f"Queued: {what}. The next daily council run (13:41 PKT) does it; a run cannot be started instantly from here."


def main():
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    comment, issue = event["comment"], event["issue"]
    if comment["user"]["login"].lower() != os.environ["GITHUB_REPOSITORY_OWNER"].lower():
        return
    body = comment["body"].strip()
    first = body.splitlines()[0].strip() if body else ""
    m = re.match(r"^/?(stop|fix|approve|idea|status|lessons|report|run|bank)\b[:\s-]*(.*)$", first, re.I)
    if not m:
        return
    action, note = m.group(1).lower(), m.group(2).strip()
    if action == "idea" and len(body.splitlines()) > 1:
        note = (note + " " + " ".join(body.splitlines()[1:])).strip()
    if action in ("stop", "fix"):
        reply = hold(issue, action, note)
    elif action == "approve":
        reply = approve(issue)
    elif action == "idea":
        reply = idea(note)
    elif action == "status":
        reply = status()
    elif action == "lessons":
        reply = lessons()
    else:
        reply = queue_request(action)
    gh.comment(issue["number"], reply)


if __name__ == "__main__":
    main()

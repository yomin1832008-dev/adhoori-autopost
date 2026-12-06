"""Rebuild analytics/reels.csv from learning/analytics.json + post meta (Loop Keeper input)."""
import csv, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COLS = ["date", "platform", "title", "source_story", "hook_type", "length_s", "views", "reach",
        "hold_3s", "avg_watch_pct", "likes", "comments", "shares", "saves", "follows", "link"]


def iso_len(d):
    m = re.match(r"PT(?:(\d+)M)?(?:(\d+)S)?", d or "")
    return (int(m.group(1) or 0) * 60 + int(m.group(2) or 0)) if m else None


def metas():
    out = []
    for p in list(ROOT.glob("posted/*/post.json")) + list(ROOT.glob("queue/*/post.json")):
        try:
            out.append(json.loads(p.read_text()))
        except Exception:
            pass
    return out


def main():
    a = json.loads((ROOT / "learning/analytics.json").read_text()).get("account", {})
    rows, yt_len = [], {}
    for v in a.get("youtube", []):
        L = iso_len(v.get("duration"))
        yt_len[v.get("published", "")[:10]] = L
        rows.append({"date": v.get("published", "")[:10], "platform": "youtube", "title": v.get("title", ""),
                     "length_s": L, "views": v.get("viewCount"), "likes": v.get("likeCount"),
                     "comments": v.get("commentCount"), "hold_3s": "n/a", "avg_watch_pct": "n/a",
                     "follows": "n/a", "link": "https://youtube.com/shorts/" + v.get("id", "")})
    ms = metas()
    for m in a.get("instagram", []):
        if "insights" not in m:
            continue
        i = m["insights"]
        date = m.get("timestamp", "")[:10]
        meta = next((x.get("meta", {}) for x in ms if x.get("instagram", {}).get("caption", "")[:40] == m.get("caption", "")[:40]), {})
        L = meta.get("length_s") or yt_len.get(date)
        aw = i.get("ig_reels_avg_watch_time")
        rows.append({"date": date, "platform": "instagram", "title": (m.get("caption") or "").split("\n")[0][:80],
                     "source_story": meta.get("topic", ""), "hook_type": meta.get("hook_type", ""),
                     "length_s": L, "views": i.get("views"), "reach": i.get("reach"), "hold_3s": "n/a",
                     "avg_watch_pct": round(aw / 10 / L) if aw and L else "n/a",
                     "likes": i.get("likes"), "comments": i.get("comments"), "shares": i.get("shares"),
                     "saves": i.get("saved"), "follows": i.get("follows", "n/a"), "link": m.get("permalink", "")})
    rows.sort(key=lambda r: (r["date"], r["platform"]), reverse=True)
    (ROOT / "analytics").mkdir(exist_ok=True)
    with open(ROOT / "analytics/reels.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, COLS)
        w.writeheader()
        for r in rows:
            w.writerow({c: ("" if r.get(c) is None else r.get(c, "")) for c in COLS})
    print(f"{len(rows)} rows")


if __name__ == "__main__":
    main()

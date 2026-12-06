"""Collect performance numbers for posted reels into learning/analytics.json.

The daily production run reads this file to learn which topics, hooks and
time slots work. Missing numbers are skipped, never guessed.
"""
import datetime as dt
import json
import os
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent
POSTED = ROOT / "posted"
OUT = ROOT / "learning" / "analytics.json"
GRAPH = "https://graph.facebook.com/" + os.environ.get("GRAPH_VERSION", "v26.0")


def youtube_stats(ids):
    if not ids or not os.environ.get("YT_REFRESH_TOKEN"):
        return {}
    from post import youtube_client
    out = {}
    yt = youtube_client()
    for i in range(0, len(ids), 50):
        resp = yt.videos().list(part="statistics", id=",".join(ids[i:i + 50])).execute()
        for item in resp.get("items", []):
            s = item.get("statistics", {})
            out[item["id"]] = {k: int(s[k]) for k in ("viewCount", "likeCount", "commentCount") if k in s}
    return out


def instagram_stats(media_id):
    token = os.environ.get("IG_ACCESS_TOKEN")
    if not token or not media_id:
        return {}
    h = {"Authorization": "Bearer " + token}
    data = {}
    r = requests.get(f"{GRAPH}/{media_id}", headers=h,
                     params={"fields": "like_count,comments_count"}, timeout=30).json()
    for k in ("like_count", "comments_count"):
        if k in r:
            data[k] = r[k]
    ins = requests.get(f"{GRAPH}/{media_id}/insights", headers=h,
                       params={"metric": "views,reach,saved,shares"}, timeout=30).json()
    for m in ins.get("data", []):
        vals = m.get("values") or [{}]
        if "value" in vals[0]:
            data[m["name"]] = vals[0]["value"]
    return data


IG_REEL_METRICS = ["views", "reach", "saved", "shares", "likes", "comments", "total_interactions",
                   "ig_reels_avg_watch_time", "ig_reels_video_view_total_time", "follows", "profile_visits"]


def ig_insights(media_id, h):
    """Ask for each metric on its own, so one unsupported metric never hides the others."""
    out = {}
    for m in IG_REEL_METRICS:
        try:
            r = requests.get(f"{GRAPH}/{media_id}/insights", headers=h, params={"metric": m}, timeout=30).json()
        except Exception:
            continue
        for d in r.get("data", []):
            vals = d.get("values") or [{}]
            if "value" in vals[0]:
                out[d["name"]] = vals[0]["value"]
    return out


def instagram_account():
    """Every post on the Instagram account, including reels posted by hand before the autopost existed."""
    token = os.environ.get("IG_ACCESS_TOKEN")
    if not token:
        return []
    from post import ig_user_id
    h = {"Authorization": "Bearer " + token}
    uid = ig_user_id()
    prof = requests.get(f"{GRAPH}/{uid}", headers=h, params={"fields": "username,followers_count,media_count"}, timeout=30).json()
    print("profile:", {k: prof.get(k) for k in ("username", "followers_count", "media_count")})
    url, params, posts = f"{GRAPH}/{uid}/media", {"fields": "id,caption,timestamp,permalink,media_type,media_product_type,like_count,comments_count", "limit": 50}, [{"profile": {k: prof.get(k) for k in ("username", "followers_count", "media_count")}}]
    while url and len(posts) < 200:
        r = requests.get(url, headers=h, params=params, timeout=30).json()
        for p in r.get("data", []):
            p["caption"] = (p.get("caption") or "")[:300]
            p["insights"] = ig_insights(p["id"], h)
            posts.append(p)
        url, params = r.get("paging", {}).get("next"), None
    return posts


def youtube_account():
    """Every upload on the YouTube channel with its numbers, title, length and privacy."""
    if not os.environ.get("YT_REFRESH_TOKEN"):
        return []
    from post import youtube_client
    yt = youtube_client()
    ch = yt.channels().list(part="contentDetails,statistics", mine=True).execute()["items"][0]
    uploads = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    ids, token = [], None
    while len(ids) < 200:
        resp = yt.playlistItems().list(part="contentDetails", playlistId=uploads, maxResults=50, pageToken=token).execute()
        ids += [i["contentDetails"]["videoId"] for i in resp.get("items", [])]
        token = resp.get("nextPageToken")
        if not token:
            break
    out = []
    for i in range(0, len(ids), 50):
        resp = yt.videos().list(part="snippet,statistics,contentDetails,status", id=",".join(ids[i:i + 50])).execute()
        for v in resp.get("items", []):
            s = v.get("statistics", {})
            out.append({"id": v["id"], "title": v["snippet"]["title"], "published": v["snippet"]["publishedAt"],
                        "duration": v["contentDetails"].get("duration"), "privacy": v["status"].get("privacyStatus"),
                        **{k: int(s[k]) for k in ("viewCount", "likeCount", "commentCount") if k in s}})
    return out


def main():
    rows = []
    for folder in sorted(p for p in POSTED.iterdir() if p.is_dir()) if POSTED.exists() else []:
        if folder.name.startswith("test-"):
            continue
        cfg = json.loads((folder / "post.json").read_text())
        state = json.loads((folder / "status.json").read_text()) if (folder / "status.json").exists() else {}
        rows.append({"slug": folder.name, "cfg": cfg, "state": state})
    yt_ids = [r["state"]["youtube"]["id"] for r in rows if r["state"].get("youtube", {}).get("id")]
    try:
        yts = youtube_stats(yt_ids)
    except Exception as e:  # keep going without YouTube numbers
        print("YouTube stats skipped:", e)
        yts = {}
    report = []
    for r in rows:
        meta, st = r["cfg"].get("meta", {}), r["state"]
        entry = {
            "slug": r["slug"],
            "topic": meta.get("topic"),
            "hook": meta.get("hook"),
            "genre": meta.get("genre"),
            "slot": meta.get("slot"),
            "posted_at": (st.get("instagram") or st.get("youtube") or {}).get("at"),
            "youtube": yts.get(st.get("youtube", {}).get("id"), {}),
        }
        try:
            entry["instagram"] = instagram_stats(st.get("instagram", {}).get("id"))
        except Exception as e:
            print("Instagram stats skipped for", r["slug"], e)
            entry["instagram"] = {}
        report.append(entry)
    account = {}
    for name, fn in (("instagram", instagram_account), ("youtube", youtube_account)):
        try:
            account[name] = fn()
        except Exception as e:  # keep going; a missing platform is reported, not guessed
            print(f"{name} account stats skipped:", str(e)[:300])
            account[name] = []
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"updated": dt.datetime.now(dt.timezone.utc).isoformat(),
                               "posts": report, "account": account}, indent=2, ensure_ascii=False) + "\n")
    print(f"account: {len(account['instagram'])} Instagram posts, {len(account['youtube'])} YouTube uploads")
    print(f"analytics for {len(report)} posts")


if __name__ == "__main__":
    main()
# stats refresh 2026-12-06T18:52:15Z
# stats refresh 2 19:00:58

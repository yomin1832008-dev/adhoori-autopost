"""Check which accounts the secrets reach, without posting anything. Prints usernames and channel names only, never tokens."""
import os
import post

ok = True
if os.environ.get("IG_ACCESS_TOKEN"):
    try:
        uid = post.ig_user_id()
        info = post.graph("GET", uid, fields="username")
        print(f"Instagram OK: token reaches @{info.get('username', '?')} (id {uid})")
        try:
            media = post.graph("GET", f"{uid}/media", fields="id", limit=1)["data"]
            if media:
                ins = post.graph("GET", f"{media[0]['id']}/insights", metric="views")
                print("Instagram insights OK:", [d.get("name") for d in ins.get("data", [])])
        except Exception as e:
            print("Instagram insights FAILED:", post.redact(e)[:400])
        if info.get("username") != "emostryl":
            print("WARNING: this is not @emostryl. Wrong token in IG_ACCESS_TOKEN.")
            ok = False
    except Exception as e:
        print("Instagram FAILED:", post.redact(e)[:400]); ok = False
else:
    print("Instagram: IG_ACCESS_TOKEN not set")
if os.environ.get("YT_REFRESH_TOKEN"):
    try:
        yt = post.youtube_client()
        ch = yt.channels().list(part="snippet", mine=True).execute()["items"][0]["snippet"]["title"]
        print(f"YouTube OK: token reaches channel '{ch}'")
    except Exception as e:
        print("YouTube FAILED:", post.redact(e)[:400]); ok = False
else:
    print("YouTube: secrets not set yet (posts will skip YouTube)")
raise SystemExit(0 if ok else 1)
# checked 2026-12-06T17:30:46Z
# 18:54:04

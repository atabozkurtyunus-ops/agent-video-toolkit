#!/usr/bin/env python3
"""Follow @amazonhome for "Lohnt sich das?": what it posted, and the same product on amazon.de.

Reads only public data and posts nothing. The posts are read through the Instagram Graph API's Business Discovery
(the owner's own token), the products through amazon.de's public search. Nothing of Amazon's post is reused: the
caption only tells which product it was; the Reel about it is our own (brands/lohnt-sich-das/copy.md, "Images").

    uv run channels/lohnt-sich-das/amazonhome_watch.py posts [--hours 30] [--account amazonhome]
    uv run channels/lohnt-sich-das/amazonhome_watch.py search "Dyson Cyclone V10" [--n 5]

Environment: INSTAGRAM_ACCESS_TOKEN, INSTAGRAM_USER_ID, INSTAGRAM_API ("facebook" for a Facebook Login token).
Prints JSON. A day's routine reads the captions, picks the post whose product fits the channel (Deko, Haushalt,
Technik, a named product), searches it, and checks the hit really is the same product before using the link.
"""
import argparse
import datetime as dt
import html
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse

TAG = "lohntsichda04-21"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


def curl(url, headers=()):
    cmd = ["curl", "-sL", "--compressed", "--max-time", "40", "-A", UA]
    for h in headers:
        cmd += ["-H", h]
    r = subprocess.run(cmd + [url], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"request failed ({r.returncode}): {url.split('?')[0]}")
    return r.stdout


def posts(account, hours):
    token, uid = os.environ.get("INSTAGRAM_ACCESS_TOKEN"), os.environ.get("INSTAGRAM_USER_ID")
    if not token or not uid:
        sys.exit("INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_USER_ID must be set")
    host = "graph.facebook.com" if os.environ.get("INSTAGRAM_API") == "facebook" else "graph.instagram.com"
    fields = (f"business_discovery.username({account})"
              "{username,media.limit(12){id,timestamp,caption,media_type,permalink}}")
    q = urllib.parse.urlencode({"fields": fields, "access_token": token})
    d = json.loads(curl(f"https://{host}/v21.0/{uid}?{q}"))
    if "error" in d:
        sys.exit(f"Instagram API: {d['error'].get('message')}")
    since = dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=hours)
    out = []
    for m in d["business_discovery"].get("media", {}).get("data", []):
        t = dt.datetime.strptime(m["timestamp"], "%Y-%m-%dT%H:%M:%S%z")
        if t >= since:
            out.append({"timestamp": m["timestamp"], "type": m["media_type"], "permalink": m["permalink"],
                        "caption": (m.get("caption") or "").strip()})
    return {"account": account, "since": since.isoformat(timespec="minutes"), "posts": out}


def search(query, n):
    url = "https://www.amazon.de/s?" + urllib.parse.urlencode({"k": query})
    # amazon.de sometimes answers an automated search with a captcha or a short "Tut uns Leid" page:
    # wait and try again, and if it keeps refusing, say so (the owner can then send the link from the app)
    for wait in (0, 20, 60):
        time.sleep(wait)
        h = curl(url, ["Accept-Language: de-DE,de;q=0.9", "Cookie: i18n-prefs=EUR; lc-acbde=de_DE"])
        if "s-search-result" in h:
            break
    else:
        return {"query": query, "results": [], "blocked": True,
                "note": "amazon.de refused the automated search three times; ask the owner for the product link."}
    hits, seen = [], set()
    for m in re.finditer(r'data-asin="([A-Z0-9]{10})"[^>]*data-component-type="s-search-result"', h):
        asin = m.group(1)
        if asin in seen:
            continue
        seen.add(asin)
        seg = h[m.start():m.start() + 9000]
        t = re.search(r'<h2[^>]*aria-label="([^"]+)"', seg) or re.search(r"<h2[^>]*>.*?<span[^>]*>(.*?)</span>", seg, re.S)
        title = html.unescape(re.sub("<[^>]+>", "", t.group(1))).strip() if t else ""
        sponsored = "Gesponsert" in seg[:4000] or "AdHolder" in seg[:600]
        hits.append({"asin": asin, "title": title, "sponsored": sponsored,
                     "link": f"https://www.amazon.de/dp/{asin}?tag={TAG}"})
        if len(hits) >= n:
            break
    return {"query": query, "results": hits,
            "note": "Prices on this machine follow a US delivery address: ask the owner for the price."}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("posts", help="the account's posts of the last hours")
    p.add_argument("--hours", type=float, default=30)
    p.add_argument("--account", default="amazonhome")
    s = sub.add_parser("search", help="a product name on amazon.de, with partner links")
    s.add_argument("query")
    s.add_argument("--n", type=int, default=5)
    a = ap.parse_args()
    res = posts(a.account, a.hours) if a.cmd == "posts" else search(a.query, a.n)
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()

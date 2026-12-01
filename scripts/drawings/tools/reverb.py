# Listings for a query (public Reverb API), then each one's photos: python3 -I reverb.py "<query>" [how many listings]
import json, subprocess, sys, urllib.parse, time
q = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 8
def get(url):
    out = subprocess.run(["curl", "-s", "-m", "40", "-H", "Accept: application/hal+json", "-H", "Accept-Version: 3.0", "-A", "fingering-chart-drawing-check/1.0", url], capture_output=True, text=True).stdout
    try: return json.loads(out)
    except Exception: return {}
d = get("https://api.reverb.com/api/listings?per_page=40&query=" + urllib.parse.quote(q))
seen = 0
for l in d.get("listings", []):
    if seen >= n: break
    one = get("https://api.reverb.com/api/listings/%s" % l.get("id")); time.sleep(1)
    ph = one.get("photos", [])
    if len(ph) < 4: continue
    seen += 1
    print(l.get("id"), "|", (l.get("title") or "")[:90], "|", len(ph))
    for p in ph[:16]: print("   ", p.get("_links", {}).get("full", {}).get("href"))

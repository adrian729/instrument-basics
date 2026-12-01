# A drawing's photo, from Wikimedia Commons at a given width, into tmp/drawings/<name>/ (its own folder; tmp/ isn't committed):
# python3 -I scripts/drawings/tools/fetch.py <name> "<File name on Commons>" <width>
import json, subprocess, urllib.parse, os, sys, time
name, f, width = sys.argv[1], sys.argv[2], sys.argv[3]
UA = "fingering-chart-drawing-check/1.0"
api = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=size%7Curl&iiurlwidth=" + width + "&titles=" + urllib.parse.quote("File:" + f)
for attempt in range(4):
    out = subprocess.run(["curl", "-s", "-m", "40", "-A", UA, api], capture_output=True, text=True).stdout
    try:
        info = next(iter(json.loads(out)["query"]["pages"].values()))["imageinfo"][0]; break
    except Exception:
        time.sleep(3 + 3 * attempt)
else:
    sys.exit("no info for " + name + ": " + out[:200])
url = info.get("thumburl") or info["url"]
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tmp", "drawings", name); os.makedirs(d, exist_ok=True)
ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ".jpg"
dest = os.path.join(d, "photo" + ext)
for attempt in range(4):
    r = subprocess.run(["curl", "-s", "-m", "120", "-A", UA, "-o", dest, "-w", "%{http_code}", url], capture_output=True, text=True).stdout
    if r == "200": break
    time.sleep(4 + 4 * attempt)
print(name, "photo", info["width"], info["height"], "thumb", info.get("thumbwidth"), info.get("thumbheight"), r, dest, os.path.getsize(dest))

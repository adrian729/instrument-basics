# Download pictures into refs/<name>/ as 01.jpg, 02.jpg...: python3 -I grab.py <name> <url>...
import subprocess, sys, os, time
name = sys.argv[1]; d = os.path.join("refs", name); os.makedirs(d, exist_ok=True)
for n, u in enumerate(sys.argv[2:], 1):
    ext = ".png" if ".png" in u.lower() else ".jpg"
    dest = os.path.join(d, "%02d%s" % (n, ext))
    r = subprocess.run(["curl", "-sL", "-m", "60", "-A", "fingering-chart-drawing-check/1.0", "-o", dest, "-w", "%{http_code}", u], capture_output=True, text=True).stdout
    print(n, r, os.path.getsize(dest) if os.path.exists(dest) else 0); time.sleep(0.6)

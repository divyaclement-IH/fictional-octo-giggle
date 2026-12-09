"""Export the Phase 1 stimuli to Research/stimuli/phase1/{v2a,v2b,v2c}/.

Run from anywhere:
    uv run --with playwright==1.65.3 python -I demos/quality-study/export.py
    ... export.py --check-only   (file checks only: exist, 750px wide, fresh)
    ... export.py --block-fonts  (diagnostic: must FAIL the font check)

Writes list.png and card-1.png ... card-5.png per format (18 files, 750px
wide at 2x), then checks them. Exits non-zero if any check fails.
"""
import functools
import glob
import http.server
import os
import socketserver
import struct
import sys
import threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "Research", "stimuli", "phase1")
FORMATS = ["v2a", "v2b", "v2c"]
VIEWS = [("list", "view=list")] + [("card-%d" % n, "view=card&pos=%d" % n) for n in range(1, 6)]
PORT = 8765
# document.fonts.check() is true even with no Figtree face at all, so look for
# a loaded Figtree face instead.
FONT_LOADED_JS = """() => [...document.fonts].some(f =>
    f.family.replace(/["']/g, '') === 'Figtree' && f.status === 'loaded')"""


def out_path(fmt, name):
    return os.path.join(OUT, fmt, name + ".png")


def png_width(path):
    with open(path, "rb") as f:
        head = f.read(24)
    return struct.unpack(">I", head[16:20])[0]


def browser_path():
    # Reuse the headless shell md-to-pdf installed; None lets Playwright pick.
    found = sorted(glob.glob(os.path.expanduser(
        "~/Library/Caches/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell")))
    return found[-1] if found else None


def export(page_checks):
    from playwright.sync_api import sync_playwright

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=browser_path())
            page = browser.new_page(viewport={"width": 375, "height": 812}, device_scale_factor=2)
            if "--block-fonts" in sys.argv:  # diagnostic: proves the font check catches a missing font
                page.route("**/fonts.css", lambda route: route.abort())
            for fmt in FORMATS:
                os.makedirs(os.path.join(OUT, fmt), exist_ok=True)
                for name, query in VIEWS:
                    url = "http://127.0.0.1:%d/demos/quality-study/?format=%s&%s" % (PORT, fmt, query)
                    page.goto(url)
                    page.wait_for_selector('body[data-ready="1"]')
                    page_checks.append(("%s/%s font" % (fmt, name), page.evaluate(FONT_LOADED_JS)))
                    if fmt == "v2a":
                        gaps = page.evaluate("""() => [...document.querySelectorAll('.band-labels')].map(row => {
                            const r = [...row.children].map(el => el.getBoundingClientRect());
                            return r[0].right + 4 <= r[1].left && r[1].right + 4 <= r[2].left; })""")
                        page_checks.append(("%s/%s labels clear" % (fmt, name), all(gaps) and len(gaps) > 0))
                    if "--block-fonts" not in sys.argv:  # never overwrite stimuli in the diagnostic
                        page.locator(".screen").screenshot(path=out_path(fmt, name))
            browser.close()
    finally:
        srv.shutdown()


def check(page_checks):
    failures = []
    js_mtime = os.path.getmtime(os.path.join(HERE, "stimuli.js"))
    files = [out_path(f, n) for f in FORMATS for n, _ in VIEWS]
    for path in files:
        rel = os.path.relpath(path, ROOT)
        if not os.path.exists(path):
            failures.append("missing " + rel)
            continue
        if png_width(path) != 750:
            failures.append("%s is %dpx wide, not 750" % (rel, png_width(path)))
        if os.path.getmtime(path) <= js_mtime:
            failures.append(rel + " is older than stimuli.js")
    failures += ["failed: " + name for name, ok in page_checks if not ok]
    for f in failures:
        print("FAIL", f)
    if failures:
        sys.exit(1)
    print("OK %d files" % len(files))


if __name__ == "__main__":
    checks = []
    if "--check-only" not in sys.argv:
        export(checks)
    check(checks)

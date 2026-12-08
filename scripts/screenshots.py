"""Capture the README screenshots from the production build.

Run after `npm run build`:  python3 scripts/screenshots.py
Uses Playwright's bundled Chromium (or CHROME=/path/to/chrome). Writes PNGs to ./screenshots.
"""
import functools
import http.server
import os
import socketserver
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8790
SHOTS = [
    ("portfolio-home", "/", 1440, 900),
    ("design-system", "/system", 1440, 900),
    ("kova-dashboard", "/app/fintech/home", 1440, 900),
    ("loam-product", "/app/ecommerce/product/p1", 1440, 900),
    ("pulseboard-overview", "/app/saas/overview", 1440, 900),
    ("halo-dashboard", "/app/healthcare/dashboard", 1440, 900),
    ("tandem-board", "/app/productivity/board", 1440, 900),
    ("mobile-loam", "/app/ecommerce/home", 390, 844),
    ("mobile-pulseboard", "/app/saas/overview", 390, 844),
    ("mobile-halo", "/app/healthcare/book", 390, 844),
    ("mobile-tandem", "/app/productivity/calendar", 390, 844),
]


def main():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(ROOT, "dist"))
    handler.log_message = lambda *a: None
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    out = os.path.join(ROOT, "screenshots")
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        kwargs = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
        browser = p.chromium.launch(**kwargs)
        for name, route, w, h in SHOTS:
            page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1 if w > 1000 else 2)
            page.goto(f"http://127.0.0.1:{PORT}/#{route}")
            page.wait_for_load_state("networkidle")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(1200)
            page.screenshot(path=os.path.join(out, f"{name}.png"))
            page.close()
            print("saved", name)
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()

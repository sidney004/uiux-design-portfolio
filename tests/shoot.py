"""Screenshot helper: python3 tests/shoot.py <out_dir> <route>[@w x h] ...

Serves ./dist, opens each route in headless Chrome, saves a PNG and reports
console errors (Google Fonts network failures are ignored when offline).
"""
import functools, http.server, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "dist")


def serve(port=8766):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    handler.log_message = lambda *a: None
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    httpd = serve()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for spec in sys.argv[2:]:
            route, _, size = spec.partition("@")
            w, h = (int(x) for x in (size or "1440x900").replace("full", "").split("x"))
            ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
            pg = ctx.new_page()
            errs = []
            pg.on("console", lambda m: m.type == "error" and "fonts.g" not in m.text and "ERR_NAME" not in m.text and "net::" not in m.text and errs.append(m.text))
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(f"http://127.0.0.1:8766/#{route}")
            pg.wait_for_timeout(1300)
            name = (route.strip("/").replace("/", "_") or "home") + f"_{w}"
            pg.screenshot(path=os.path.join(out, name + ".png"), full_page="full" in size or False)
            print(f"{name}: {'OK' if not errs else 'ERRORS ' + ' | '.join(errs)}")
            ctx.close()
        b.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()

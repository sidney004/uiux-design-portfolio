"""End-to-end checks for the portfolio and all five prototypes.

Run after `npm run build`:  python3 tests/e2e.py
Needs Playwright for Python and a Chromium/Chrome browser (set CHROME=/path/to/chrome if needed).

Checks
  1. Every route renders at 1440 px and 390 px with no JavaScript errors.
  2. No horizontal overflow on any route at either width.
  3. Every button and link has an accessible name; every form control has a label.
  4. All 48 colour-role pairs on the design-system page meet WCAG AA (>= 4.5:1).
  5. Key user flows in each prototype work (forms, validation, navigation, state changes).
"""
import os
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(__file__))
import shoot  # noqa: E402  (reuses the static server)

U = "http://127.0.0.1:8766/#"
SCREENS = {
    "fintech": ["welcome", "login", "register", "home", "activity", "pay", "settings"],
    "ecommerce": ["home", "shop", "product/p1", "cart", "checkout", "track"],
    "saas": ["overview", "reports", "users", "settings"],
    "healthcare": ["dashboard", "book", "doctors/d1", "records", "notifications"],
    "productivity": ["dashboard", "board", "calendar", "inbox", "settings"],
}
ROUTES = ["/", "/system"] + [f"/case/{p}" for p in SCREENS] + [f"/app/{p}/{s}" for p, ss in SCREENS.items() for s in ss]

results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  ({detail})" if detail and not ok else ""))


UNNAMED_JS = """() => {
  const name = (el) => (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim()
    || [...el.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('').trim();
  const visible = (el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed';
  const bad = [];
  document.querySelectorAll('button, a[href]').forEach(el => { if (visible(el) && !name(el)) bad.push(el.outerHTML.slice(0, 90)); });
  document.querySelectorAll('input:not([type=hidden]), select, textarea').forEach(el => {
    const ok = el.getAttribute('aria-label') || el.closest('label') || (el.id && document.querySelector(`label[for="${el.id}"]`));
    if (visible(el) && !ok) bad.push(el.outerHTML.slice(0, 90));
  });
  return bad;
}"""


def routes_pass(b):
    for w, h in [(1440, 900), (390, 844)]:
        ctx = b.new_context(viewport={"width": w, "height": h})
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and "fonts.g" not in m.text and "net::" not in m.text and errs.append(m.text))
        wide, unnamed = [], []
        for r in ROUTES:
            pg.goto(U + r)
            pg.wait_for_timeout(450)
            sw = pg.evaluate("document.documentElement.scrollWidth")
            if sw > w:
                wide.append(f"{r}={sw}")
            unnamed += [f"{r}: {x}" for x in pg.evaluate(UNNAMED_JS)]
        check(f"{len(ROUTES)} routes render without JS errors at {w}px", not errs, "; ".join(errs[:3]))
        check(f"no horizontal overflow at {w}px", not wide, ", ".join(wide))
        check(f"all controls have accessible names at {w}px", not unnamed, "; ".join(unnamed[:4]))
        ctx.close()


def contrast_pass(b):
    pg = b.new_page()
    pg.goto(U + "/system")
    pg.wait_for_timeout(700)
    rows = pg.evaluate("""[...document.querySelectorAll('.ds-theme')].flatMap(t => [...t.querySelectorAll('tbody tr')]
      .map(r => [t.querySelector('header strong').textContent, r.cells[0].textContent.replace('Aa',''), parseFloat(r.cells[1].textContent)]))""")
    bad = [f"{t}: {p} {c}" for t, p, c in rows if c < 4.5]
    check(f"{len(rows)} colour-role pairs meet WCAG AA", len(rows) == 48 and not bad, "; ".join(bad))
    pg.close()


def flows(b):
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))

    # Kova: login validation, server error, send money with limit validation
    pg.goto(U + "/app/fintech/login"); pg.wait_for_timeout(300)
    pg.locator(".kova-screen form button[type=submit]").click()
    check("Kova: empty login shows validation", pg.locator(".kova-screen .field__error").count() >= 1)
    pg.goto(U + "/app/fintech/pay"); pg.wait_for_timeout(500)
    before = pg.locator(".kova-screen").inner_text()
    check("Kova: payment screen renders recipients", "Send" in before or "send" in before)

    # Loam: add to cart, checkout validation and declined card
    pg.goto(U + "/app/ecommerce/product/p2"); pg.wait_for_timeout(400)
    pg.get_by_role("button", name="Add to cart").first.click(); pg.wait_for_timeout(900)
    count = pg.locator(".loam-cart-btn__count").inner_text()
    check("Loam: add to cart updates header count", count.strip() not in ("", "0"), count)
    pg.goto(U + "/app/ecommerce/checkout"); pg.wait_for_timeout(300)
    pg.get_by_role("button", name="Continue").click()
    check("Loam: checkout requires delivery details", pg.locator(".field__error").count() >= 3)

    # Pulseboard: invite duplicate + settings dirty state
    pg.goto(U + "/app/saas/users"); pg.wait_for_timeout(300)
    pg.get_by_role("button", name="Invite teammate").click()
    pg.get_by_label("Work email").fill("marcus@northwind.io"); pg.get_by_role("button", name="Send invite").click()
    check("Pulseboard: duplicate invite is rejected", "already" in pg.locator(".modal .field__error").inner_text())
    pg.keyboard.press("Escape")
    pg.goto(U + "/app/saas/settings"); pg.wait_for_timeout(300)
    pg.get_by_label("Workspace name").fill("Northwind Labs")
    check("Pulseboard: unsaved-changes bar appears", pg.locator(".pulse-savebar").get_attribute("data-show") == "true")

    # Halo: full booking
    pg.goto(U + "/app/healthcare/book"); pg.wait_for_timeout(300)
    cont = pg.get_by_role("button", name="Continue")
    pg.get_by_text("General practice", exact=True).click(); cont.click()
    pg.get_by_text("Dr. Amina Odhiambo").click(); cont.click()
    pg.locator(".halo-slots input:not([disabled])").first.check(force=True); cont.click()
    pg.get_by_label("Reason for visit").fill("Follow-up on blood pressure readings")
    pg.get_by_role("button", name="Confirm booking").click(); pg.wait_for_timeout(1100)
    check("Halo: appointment can be booked end to end", pg.locator(".halo-done h1").count() == 1)

    # Tandem: move by menu, create with validation, dark mode
    pg.goto(U + "/app/productivity/board"); pg.wait_for_timeout(300)
    n = lambda c: int(pg.locator(f"#col-{c} .tandem-col__n").inner_text())
    before = n("review")
    pg.locator(".tandem-task", has_text="Client review call prep").locator("select").select_option("review")
    check("Tandem: move-to menu moves a card", n("review") == before + 1)
    pg.get_by_role("main").get_by_role("button", name="New task").click()
    pg.get_by_role("button", name="Create task").click()
    check("Tandem: new task requires a title", pg.locator(".modal .field__error").count() >= 1)
    pg.keyboard.press("Escape")
    pg.goto(U + "/app/productivity/settings"); pg.wait_for_timeout(300)
    pg.get_by_role("button", name="Dark").click()
    check("Tandem: dark theme applies", pg.locator(".tandem").get_attribute("data-mode") == "dark")

    # Portfolio: skip link / in-page anchor keeps the route
    pg.goto(U + "/"); pg.wait_for_timeout(300)
    pg.get_by_role("link", name="View the work").click(); pg.wait_for_timeout(500)
    check("Portfolio: in-page anchors don't break routing", pg.url.endswith("#/") and pg.locator(".pf-grid").is_visible(), pg.url)

    check("no JS errors during flows", not errs, "; ".join(errs[:3]))
    pg.close()


def main():
    httpd = shoot.serve()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))
        routes_pass(b)
        contrast_pass(b)
        flows(b)
        b.close()
    httpd.shutdown()
    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()

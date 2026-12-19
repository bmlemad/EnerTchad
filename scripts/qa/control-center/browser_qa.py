"""Synthetic report screenshot and responsive contract. No network outside file URI."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

OUT=Path("artifacts/control-center")
REPORT=(OUT/"report.html").resolve()
rows=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for width,height in ((390,844),(768,1024),(1440,936)):
        for theme in ("light","dark"):
            row={"width":width,"theme":theme,"passed":False}
            ctx=browser.new_context(viewport={"width":width,"height":height},color_scheme=theme,service_workers="block")
            traffic=[]; errors=[]
            def block(route):
                if route.request.url.startswith("file:"):
                    route.continue_()
                else:
                    traffic.append(route.request.url);route.abort()
            ctx.route("**/*",block)
            p=ctx.new_page();p.on("pageerror",lambda e:errors.append(str(e)))
            try:
                p.goto(REPORT.as_uri(),wait_until="load")
                expect(p.get_by_role("heading",name="Digital Control Center")).to_be_visible()
                expect(p.locator("[data-metric]")).to_have_count(10)
                expect(p.locator("[data-metric=mail]")).to_contain_text("Non vérifié")
                expect(p.locator("[data-metric=revision]")).to_contain_text("Incident")
                expect(p.locator("[data-metric=dns]")).to_contain_text("Preuve périmée")
                expect(p.locator("[data-metric=qa]")).to_contain_text("À surveiller")
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                columns=p.locator(".summary").evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(/\\s+/).length")
                assert columns==({390:2,768:3,1440:5}[width]), columns
                assert not traffic and not errors
                p.screenshot(path=str(OUT/f"report-{width}-{theme}.png"),full_page=True,animations="disabled")
                row["passed"]=True
            except Exception as e:
                row["error"]=str(e)
                p.screenshot(path=str(OUT/f"failure-{width}-{theme}.png"),full_page=True,animations="disabled")
            finally:
                rows.append(row);ctx.close()
    browser.close()
(OUT/"browser-results.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding="utf-8")
print(f"{sum(r['passed'] for r in rows)}/{len(rows)} browser cases passed.")
raise SystemExit(not all(r["passed"] for r in rows))

"""Verify the actual exported UI with keyboard, theme persistence and OS media
preferences. WebKit uses an iPhone viewport, not a physical iPhone/Safari.
No requests are sent to real commercial backends or analytics."""
import argparse
import asyncio
import json
from pathlib import Path
from playwright.async_api import async_playwright

PAGES = [
    ('home-fr', '/index.html', 'fr'), ('home-en', '/index-en.html', 'en'),
    ('home-ar', '/ar.html', 'ar'), ('galyam', '/achats.html', 'fr'),
    ('atlas', '/atlas/index.html', 'fr'), ('boutique', '/boutique/index.html', 'fr'),
    ('clients', '/boutique/clients.html', 'fr'),
]

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8765')
    ap.add_argument('--engine', choices=['chromium', 'webkit'], default='chromium')
    ap.add_argument('--executable')
    ap.add_argument('--output', default='artifacts/premium-glass/preferences')
    args = ap.parse_args()
    out = Path(args.output) / args.engine
    out.mkdir(parents=True, exist_ok=True)
    results = []

    async with async_playwright() as pw:
        browser = await getattr(pw, args.engine).launch(executable_path=args.executable)
        for label, path, lang in PAGES:
            for theme in ['light', 'dark']:
                r = {'page': label, 'theme': theme, 'engine': args.engine, 'checks': {}, 'errors': []}
                checks = r['checks']
                # Use the browser's real mobile layout, but an emulated device.
                ctx = await browser.new_context(**pw.devices['iPhone 13'], color_scheme=theme,
                                                reduced_motion='reduce', service_workers='block')
                value = json.dumps('1' if theme == 'light' else '0')
                await ctx.add_init_script(f"""(() => {{
                    if (!sessionStorage.getItem('glass-test-initialized')) {{
                        localStorage.setItem('et-plight', {value});
                        localStorage.setItem('et-jlight', {value});
                        sessionStorage.setItem('glass-test-initialized','1');
                    }}
                }})()""")
                page = await ctx.new_page()
                page.on('pageerror', lambda e: r['errors'].append(str(e)))
                await page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(args.base + '/') or route.request.url.startswith('data:') else route.abort())
                try:
                    nav = await page.goto(args.base + path, wait_until='load', timeout=45000)
                    refusal = page.locator('#et-consent .et-choices button').first
                    if await refusal.is_visible(): await refusal.click()
                    checks['http'] = nav.status == 200
                    checks['language'] = (await page.locator('html').get_attribute('lang')).startswith(lang)
                    checks['initialTheme'] = await page.evaluate("document.documentElement.classList.contains('et-plight')") == (theme == 'light')
                    checks['noOverflow'] = await page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                    if lang == 'ar':
                        checks['rtl'] = await page.locator('html').get_attribute('dir') == 'rtl'
                    # Menu operates with keyboard, even when a mouse is not available.
                    toggle = page.locator('#arh-tog' if lang == 'ar' else '#navTog').first
                    if await toggle.is_visible():
                        await page.keyboard.press('Tab')
                        await toggle.focus()
                        checks['keyboardFocus'] = await toggle.evaluate("e => e.matches(':focus-visible')")
                        await toggle.press('Enter')
                        checks['menuOpen'] = await toggle.get_attribute('aria-expanded') == 'true'
                        await page.screenshot(path=str(out / f'{label}-{theme}-menu.png'), animations='disabled')
                        await page.keyboard.press('Escape')
                        checks['menuClosed'] = await toggle.get_attribute('aria-expanded') == 'false'
                        checks['focusReturned'] = await toggle.evaluate('e => e === document.activeElement')
                    else:
                        toggle = page.locator('.et-space-header .et-al-tog summary').first
                        if await toggle.is_visible():
                            await page.keyboard.press('Tab')
                            await toggle.focus()
                            checks['keyboardFocus'] = await toggle.evaluate("e => e.matches(':focus-visible')")
                            await toggle.press('Enter')
                            checks['menuOpen'] = await toggle.evaluate('e => e.parentElement.open')
                            await page.screenshot(path=str(out / f'{label}-{theme}-menu.png'), animations='disabled')
                            await toggle.press('Enter')
                            checks['menuClosed'] = not await toggle.evaluate('e => e.parentElement.open')
                        else:
                            checks['menuAvailable'] = False
                    switch = page.locator('#arh-theme,.et-theme-hdr').first
                    if not await switch.is_visible() and lang == 'ar':
                        await page.locator('#arh-tog').click()
                    if await switch.is_visible():
                        await switch.click()
                        await page.wait_for_timeout(150)
                        checks['themeToggle'] = await page.evaluate("document.documentElement.classList.contains('et-plight')") != (theme == 'light')
                        checks['storedTheme'] = await page.evaluate("localStorage.getItem('et-plight')") == ('0' if theme == 'light' else '1')
                        await page.reload(wait_until='load')
                        checks['themePersistsReload'] = await page.evaluate("document.documentElement.classList.contains('et-plight')") != (theme == 'light')
                    else:
                        checks['themeToggle'] = False
                    await page.screenshot(path=str(out / f'{label}-{theme}-reload.png'), animations='disabled')
                    # Chromium DevTools can emulate the OS transparency preference.
                    if args.engine == 'chromium':
                        await page.set_viewport_size({'width': 1440, 'height': 900})
                        cdp = await ctx.new_cdp_session(page)
                        await cdp.send('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-transparency', 'value': 'reduce'}]})
                        # Apply the OS preference before navigation, as for a user
                        # who has enabled it in system settings. Avoid sampling a
                        # theme/viewport transition in its first animation frame.
                        await page.reload(wait_until='load')
                        await page.wait_for_timeout(400)
                        checks['prefersReducedTransparency'] = await page.evaluate("matchMedia('(prefers-reduced-transparency: reduce)').matches")
                        r['surfaces'] = await page.evaluate("""() => ['#nav','header.arh','.et-utility-bar','#nezBar','.pp-figs','.gp-panel','.atlas-card','.ec-offer'].map(s => {
                            const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null;
                            const c = getComputedStyle(e), bg=c.backgroundColor;
                            return {selector:s,bg,blur:c.backdropFilter,opaque:bg.startsWith('rgb(')||/^rgba\\([^)]*,\\s*1\\)$/.test(bg)};
                        }).filter(Boolean)""")
                        checks['opaqueSurfaces'] = bool(r['surfaces']) and all(s['opaque'] for s in r['surfaces'])
                        checks['noBlur'] = all(s['blur'] == 'none' for s in r['surfaces'])
                        await page.screenshot(path=str(out / f'{label}-{theme}-reduced.png'), animations='disabled')
                except Exception as exc:
                    r['errors'].append(str(exc))
                finally:
                    await ctx.close()
                results.append(r)
                (out / 'results.json').write_text(json.dumps(results, ensure_ascii=False, indent=2))
                print(label, theme, checks, r['errors'], flush=True)
        await browser.close()
    failures = [r for r in results if r['errors'] or not all(r['checks'].values())]
    print(f'{args.engine}: {len(results)} cases; {len(failures)} failed.')
    return bool(failures)

if __name__ == '__main__':
    raise SystemExit(asyncio.run(main()))

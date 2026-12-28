const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com';
const routes = { fr: '/cibles-2030', en: '/cibles-2030-en', ar: '/ar-cibles-2030' };
const groups = [
  ['hse', ['hse','methane','torchage','renouvelables','eau','biodiversite']],
  ['local', ['achats-locaux','emplois-tchadiens','formation']],
  ['gouvernance', ['gouvernance','capital']]
];

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard ${lang} ${width}`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const url = new URL(route + '#donnees-esg', base).href;
      await page.goto(url, { waitUntil: 'load' });
      await page.evaluate(() => document.querySelector('#et-consent')?.remove());
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      const panel = page.locator('#donnees-esg');
      await expect(panel.locator('[data-esg-metric]')).toHaveCount(11);
      await expect(panel.locator('[data-esg-state="0"]')).toHaveCount(4);
      await expect(panel.locator('[data-esg-state="1"]')).toHaveCount(5);
      await expect(panel.locator('[data-esg-state="2"]')).toHaveCount(2);
      const heading = panel.locator('h2');
      await expect(heading).toBeInViewport();
      expect(await heading.evaluate(el =>
        el.getBoundingClientRect().top - document.querySelector('#nav, header.arh').getBoundingClientRect().bottom
      )).toBeGreaterThanOrEqual(0);

      for (const [group, keys] of groups) {
        const cards = panel.locator(`[data-esg-group="${group}"] [data-esg-metric]`);
        expect(await cards.evaluateAll(items => items.map(item => item.dataset.esgMetric))).toEqual(keys);
        for (const card of await cards.all()) {
          const box = await card.boundingBox();
          expect(box.x).toBeGreaterThanOrEqual(-1);
          expect(box.x + box.width).toBeLessThanOrEqual(width + 2);
          const link = card.locator('a');
          await expect(link).toHaveCount(1);
          const href = await link.getAttribute('href');
          if (lang === 'ar' && !href.startsWith('/ar-')) await expect(link).toHaveAttribute('hreflang', 'fr');
          const destination = new URL(href, base);
          const response = await request.get(destination.href);
          expect(response.ok(), href).toBeTruthy();
          if (destination.hash) expect(await response.text(), href).toContain(`id="${destination.hash.slice(1)}"`);
        }
      }

      const other = lang === 'ar' ? 'en' : 'ar';
      const language = panel.locator(`.esg-language a[hreflang="${other}"]`);
      await language.click();
      await expect(page).toHaveURL(new URL(routes[other] + '#donnees-esg', base).href);
      await expect(panel.locator('[data-esg-metric]')).toHaveCount(11);
      const biodiversity = panel.locator('[data-esg-metric="biodiversite"] a');
      const factsheet = new URL(await biodiversity.getAttribute('href'), base);
      await biodiversity.click();
      await expect(page).toHaveURL(factsheet.href);
      await expect(page.locator(factsheet.hash)).toBeVisible();
      await expect(page.locator('#indicateurs-hse-eau [data-esg-backlink]')).toBeVisible();
    });
  }
}

const filterLabels = {
  fr: ['Thème', 'Statut', 'Réinitialiser les filtres', 'Aucun indicateur'],
  en: ['Theme', 'Status', 'Reset filters', 'No indicators'],
  ar: ['الموضوع', 'الحالة', 'إعادة ضبط عوامل التصفية', 'لا توجد مؤشرات']
};
const filterCounts = {
  '': [11, 4, 5, 2],
  hse: [6, 2, 4, 0],
  local: [3, 2, 1, 0],
  gouvernance: [2, 0, 0, 2]
};

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [320, 390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard filters ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL(route + '#donnees-esg', base).href);
      await page.evaluate(() => document.querySelector('#et-consent')?.remove());
      const panel = page.locator('#donnees-esg');
      const [themeLabel, statusLabel, resetLabel, emptyLabel] = filterLabels[lang];
      const theme = panel.getByRole('combobox', { name: themeLabel, exact: true });
      const status = panel.getByRole('combobox', { name: statusLabel, exact: true });
      const reset = panel.getByRole('button', { name: resetLabel });
      const count = panel.locator('[data-esg-count]');
      const empty = panel.locator('[data-esg-empty]');
      const visibleCards = panel.locator('[data-esg-metric]:visible');
      const number = new Intl.NumberFormat(lang);

      await expect(visibleCards).toHaveCount(11);
      await theme.focus();
      await page.keyboard.press('Tab');
      await expect(status).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(reset).toBeFocused();

      for (const control of [theme, status, reset]) {
        const box = await control.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 2);
      }

      for (const [group, counts] of Object.entries(filterCounts)) {
        await theme.selectOption(group);
        for (const [index, state] of ['', '0', '1', '2'].entries()) {
          await status.selectOption(state);
          const expected = counts[index];
          await expect(visibleCards).toHaveCount(expected);
          await expect(count).toHaveText(`${number.format(expected)} / ${number.format(11)}`);
          if (expected === 0) {
            await expect(empty).toBeVisible();
            await expect(empty).toContainText(emptyLabel);
            await expect(panel.locator('[data-esg-group]:visible')).toHaveCount(0);
          } else {
            await expect(empty).toBeHidden();
            for (const card of await visibleCards.all()) {
              if (state) await expect(card.locator('[data-esg-state]')).toHaveAttribute('data-esg-state', state);
              if (group) await expect(card.locator('xpath=../..')).toHaveAttribute('data-esg-group', group);
            }
          }
        }
      }

      await reset.focus();
      await page.keyboard.press('Enter');
      await expect(theme).toHaveValue('');
      await expect(status).toHaveValue('');
      await expect(visibleCards).toHaveCount(11);
      await expect(reset).toBeFocused();
      await expect(panel.locator('[data-esg-group]:visible')).toHaveCount(3);
    });
  }
}


test('forms, anchors and interactive — sustainability dashboard without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const route of Object.values(routes)) {
      await page.goto(new URL(route + '#donnees-esg', base).href);
      const panel = page.locator('#donnees-esg');
      await expect(panel.locator('[data-esg-filters]')).toBeHidden();
      await expect(panel.locator('[data-esg-metric]:visible')).toHaveCount(11);
    }
  } finally {
    await context.close();
  }
});

const { readFile } = require('node:fs/promises');
const indicatorData = [
  require('../assets/data/hse-indicators.json'),
  require('../assets/data/local-content.json')
];
const exportCopy = {
  fr: ['Télécharger le CSV', ['Indicateur', 'Thème', 'Statut', 'Objectif', 'Résultats publiés', 'Méthode', 'Période', 'Sources']],
  en: ['Download CSV', ['Indicator', 'Theme', 'Status', 'Target', 'Published results', 'Method', 'Period', 'Sources']],
  ar: ['تنزيل ملف CSV', ['المؤشر', 'الموضوع', 'الحالة', 'الهدف', 'النتائج المنشورة', 'المنهجية', 'الفترة', 'المصادر']]
};

function parseExport(csv) {
  expect(csv.charCodeAt(0)).toBe(0xfeff);
  const rows = [];
  let row = [];
  const cell = /"((?:[^"]|"")*)"([,]|\r\n)/gy;
  cell.lastIndex = 1;
  while (cell.lastIndex < csv.length) {
    const match = cell.exec(csv);
    expect(match, 'quoted CSV field with a comma or CRLF terminator').not.toBeNull();
    row.push(match[1].replaceAll('""', '"'));
    if (match[2] === '\r\n') {
      rows.push(row);
      row = [];
    }
  }
  expect(row).toEqual([]);
  return rows;
}

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [320, 390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard CSV ${lang} ${width}`, async ({ browser }) => {
      const isMobile = width < 768;
      const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile, hasTouch: isMobile });
      try {
        const page = await context.newPage();
        await page.goto(new URL(route + '#donnees-esg', base).href);
        await page.evaluate(() => document.querySelector('#et-consent')?.remove());
        const panel = page.locator('#donnees-esg');
        const [downloadLabel, headers] = exportCopy[lang];
        const button = panel.getByRole('button', { name: downloadLabel, exact: true });
        await expect(button).toBeEnabled();
        const box = await button.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 2);

        const theme = page.locator('#esg-filter-theme');
        const status = page.locator('#esg-filter-status');
        const cards = panel.locator('[data-esg-metric]:visible');
        const input = Object.assign({}, ...indicatorData.map(data => data[lang].metrics));

        for (const [selectedTheme, selectedStatus, count] of [
          ['', '', 11],
          ['hse', '', 6],
          ['', '2', 2],
          ['local', '0', 2],
          ['local', '2', 0]
        ]) {
          await theme.selectOption(selectedTheme);
          await status.selectOption(selectedStatus);
          await expect(cards).toHaveCount(count);
          if (count === 0) {
            await expect(button).toBeDisabled();
            continue;
          }
          const [download] = await Promise.all([
            page.waitForEvent('download'),
            isMobile ? button.tap() : button.press('Enter')
          ]);
          expect(download.suggestedFilename()).toBe(`enertchad-cibles-2030-${lang}.csv`);
          const rows = parseExport(await readFile(await download.path(), 'utf8'));
          expect(rows.shift()).toEqual(headers);
          expect(rows).toHaveLength(count);

          const expected = await cards.evaluateAll(items => items.map(card => ({
            key: card.dataset.esgMetric,
            title: card.querySelector('h4').textContent,
            theme: card.closest('[data-esg-group]').querySelector('h3').textContent,
            state: card.querySelector('[data-esg-state]').textContent,
            target: card.querySelector('p:nth-of-type(2)').lastChild.textContent.trim()
          })));
          for (const [index, row] of rows.entries()) {
            const { key, title, theme, state, target } = expected[index];
            expect(row).toHaveLength(headers.length);
            expect(row.slice(0, 4)).toEqual([title, theme, state, target]);
            const metric = input[key];
            if (metric) {
              expect(row.slice(4, 7)).toEqual([metric.result, metric.method, metric.period]);
              for (const [, href] of metric.sources) expect(row[7]).toContain(new URL(href, 'https://enertchad.com').href);
            }
            for (const value of row.slice(4)) expect(value.trim()).not.toBe('');
            expect(row[7]).toContain('https://enertchad.com/');
          }
        }

        await panel.locator('[data-esg-reset]').click();
        await expect(button).toBeEnabled();
      } finally {
        await context.close();
      }
    });
  }
}

const pdfLabels = { fr: 'Exporter en PDF', en: 'Export to PDF', ar: 'تصدير إلى PDF' };

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard PDF ${lang} ${width}`, async ({ browser }, testInfo) => {
      const isMobile = width < 768;
      const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile, hasTouch: isMobile });
      try {
        const page = await context.newPage();
        await page.addInitScript(() => {
          window.print = () => { document.documentElement.dataset.qaPrintRequested = 'true'; };
        });
        await page.goto(new URL(route + '#donnees-esg', base).href);
        await page.evaluate(() => document.querySelector('#et-consent')?.remove());
        const panel = page.locator('#donnees-esg');
        const link = panel.getByRole('link', { name: pdfLabels[lang], exact: true });
        const theme = panel.locator('#esg-filter-theme');
        const status = panel.locator('#esg-filter-status');
        await expect(link).toBeEnabled();
        const box = await link.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 2);

        for (const [selectedTheme, selectedStatus, count] of [
          ['', '', 11],
          ['hse', '', 6],
          ['', '2', 2],
          ['local', '0', 2],
          ['local', '2', 0]
        ]) {
          await theme.selectOption(selectedTheme);
          await status.selectOption(selectedStatus);
          const cards = panel.locator('[data-esg-metric]:visible');
          await expect(cards).toHaveCount(count);
          if (count === 0) {
            await expect(link).toBeDisabled();
            expect(await link.getAttribute('href')).toBeNull();
            continue;
          }
          const file = `enertchad-cibles-2030-${lang}-${selectedTheme || 'all'}-${selectedStatus || 'all'}.pdf`;
          await expect(link).toHaveAttribute('href', '/cibles-2030-pdf/' + file);
          const url = page.url();
          const [download] = await Promise.all([
            page.waitForEvent('download'),
            isMobile ? link.tap() : link.press('Enter')
          ]);
          expect(download.suggestedFilename()).toBe(file);
          const pdf = await readFile(await download.path());
          expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
          expect(pdf.subarray(-16).toString()).toContain('%%EOF');
          await expect(page.locator('html')).not.toHaveAttribute('data-qa-print-requested', 'true');
          await expect(page).toHaveURL(url);
          expect(context.pages()).toHaveLength(1);
          await testInfo.attach(`${width}-${file}`, { body: pdf, contentType: 'application/pdf' });
        }

        await panel.locator('[data-esg-reset]').click();
        await expect(link).toBeEnabled();
        await expect(link).toHaveAttribute('href', `/cibles-2030-pdf/enertchad-cibles-2030-${lang}-all-all.pdf`);
      } finally {
        await context.close();
      }
    });
  }
}

const shareCopy = {
  fr: ['Copier le lien', 'Lien copié.', 'Copiez le lien ci-dessous pour partager cette vue.', 'Lien à partager'],
  en: ['Copy link', 'Link copied.', 'Copy the link below to share this view.', 'Link to share'],
  ar: ['نسخ الرابط', 'تم نسخ الرابط.', 'انسخ الرابط أدناه لمشاركة هذا العرض.', 'رابط المشاركة']
};

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard share ${lang} ${width}`, async ({ browser }) => {
      const isMobile = width < 768;
      const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile, hasTouch: isMobile });
      const restored = await browser.newContext({ viewport: { width, height: 900 }, isMobile, hasTouch: isMobile });
      try {
        await context.addInitScript(() => {
          Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: {
              async writeText(value) {
                if (window.qaClipboardDenied) throw new DOMException('Denied', 'NotAllowedError');
                window.qaCopiedLink = value;
              }
            }
          });
        });
        const page = await context.newPage();
        const receiver = await restored.newPage();
        const original = new URL(route + '?qa_tracking=discard#donnees-esg', base);
        await page.goto(original.href);
        await page.evaluate(() => document.querySelector('#et-consent')?.remove());
        const [buttonLabel, copied, manual, linkLabel] = shareCopy[lang];
        const panel = page.locator('#donnees-esg');
        const button = panel.getByRole('button', { name: buttonLabel, exact: true });
        const feedback = panel.locator('[data-esg-share-feedback]');
        const input = panel.getByRole('textbox', { name: linkLabel, exact: true });
        const theme = panel.locator('#esg-filter-theme');
        const status = panel.locator('#esg-filter-status');
        const click = () => isMobile ? button.tap() : button.press('Enter');

        await expect(button).toBeVisible();
        const box = await button.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 2);
        await expect(input).toBeHidden();

        for (const [selectedTheme, selectedStatus, count] of [
          ['', '', 11],
          ['hse', '', 6],
          ['', '2', 2],
          ['local', '0', 2],
          ['local', '2', 0]
        ]) {
          await theme.selectOption(selectedTheme);
          await status.selectOption(selectedStatus);
          const intended = new URL(route, base);
          if (selectedTheme) intended.searchParams.set('theme', selectedTheme);
          if (selectedStatus) intended.searchParams.set('status', selectedStatus);
          intended.hash = 'donnees-esg';

          await click();
          await expect(feedback).toHaveText(copied);
          const link = await page.evaluate(() => window.qaCopiedLink);
          expect(link).toBe(intended.href);
          const current = new URL(page.url());
          expect(current.pathname + current.hash).toBe(original.pathname + original.hash);
          expect(current.searchParams.get('qa_tracking')).toBe('discard');
          expect(current.searchParams.get('theme')).toBe(selectedTheme || null);
          expect(current.searchParams.get('status')).toBe(selectedStatus || null);
          const cards = panel.locator('[data-esg-metric]:visible');
          await expect(cards).toHaveCount(count);
          const expectedKeys = await cards.evaluateAll(items => items.map(item => item.dataset.esgMetric));

          await receiver.goto(link);
          const received = receiver.locator('#donnees-esg');
          await expect(receiver.locator('html')).toHaveAttribute('lang', lang);
          if (lang === 'ar') await expect(receiver.locator('html')).toHaveAttribute('dir', 'rtl');
          await expect(received.locator('#esg-filter-theme')).toHaveValue(selectedTheme);
          await expect(received.locator('#esg-filter-status')).toHaveValue(selectedStatus);
          const visible = received.locator('[data-esg-metric]:visible');
          await expect(visible).toHaveCount(count);
          expect(await visible.evaluateAll(items => items.map(item => item.dataset.esgMetric))).toEqual(expectedKeys);
          if (count === 0) {
            await expect(received.locator('[data-esg-empty]')).toBeVisible();
            await expect(received.locator('[data-esg-pdf]')).toBeDisabled();
          } else {
            await expect(received.locator('[data-esg-pdf]')).toHaveAttribute('href',
              `/cibles-2030-pdf/enertchad-cibles-2030-${lang}-${selectedTheme || 'all'}-${selectedStatus || 'all'}.pdf`);
          }
        }

        await page.evaluate(() => { window.qaClipboardDenied = true; });
        await panel.locator('[data-esg-reset]').click();
        await click();
        await expect(feedback).toHaveText(manual);
        await expect(input).toBeVisible();
        await expect(input).toBeFocused();
        await expect(input).toHaveValue(new URL(route + '#donnees-esg', base).href);
        await theme.selectOption('hse');
        await expect(input).toBeHidden();
        await expect(feedback).toBeEmpty();

        await receiver.goto(new URL(route + '?theme=unknown&status=0#donnees-esg', base).href);
        await expect(receiver.locator('#esg-filter-theme')).toHaveValue('');
        await expect(receiver.locator('#esg-filter-status')).toHaveValue('0');
        await expect(receiver.locator('#donnees-esg [data-esg-metric]:visible')).toHaveCount(4);
      } finally {
        await Promise.all([context.close(), restored.close()]);
      }
    });
  }
}

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard language filters ${lang} ${width}`, async ({ browser }) => {
      const isMobile = width < 768;
      const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile, hasTouch: isMobile });
      try {
        const page = await context.newPage();
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const panel = page.locator('#donnees-esg');
        const theme = panel.locator('#esg-filter-theme');
        const status = panel.locator('#esg-filter-status');
        const indicators = panel.locator('[data-esg-metric]:visible');
        const keys = () => indicators.evaluateAll(items => items.map(item => item.dataset.esgMetric));
        const activate = link => isMobile ? link.tap() : link.press('Enter');

        for (const [other, alternate] of Object.entries(routes).filter(([code]) => code !== lang)) {
          for (const [surface, selectedTheme, selectedStatus, count] of [
            ['header', 'local', '0', 2],
            ['dashboard', 'local', '2', 0]
          ]) {
            const origin = new URL(route + '?theme=hse&status=1&qa_tracking=discard#donnees-esg', base);
            // Deferred dashboard code runs before DOMContentLoaded. Wait for its
            // actual filter state, not unrelated late-loaded page assets.
            await page.goto(origin.href, { waitUntil: 'domcontentloaded' });
            await page.evaluate(() => document.querySelector('#et-consent')?.remove());
            await expect(theme).toHaveValue('hse');
            await expect(status).toHaveValue('1');
            await theme.selectOption(selectedTheme);
            await status.selectOption(selectedStatus);
            await expect(indicators).toHaveCount(count);
            const expectedKeys = await keys();

            const target = new URL(alternate + '#donnees-esg', base);
            target.searchParams.set('theme', selectedTheme);
            target.searchParams.set('status', selectedStatus);
            const href = target.pathname + target.search + target.hash;
            const inDashboard = panel.locator(`.esg-language a[hreflang="${other}"]`);
            await expect(inDashboard).toHaveAttribute('href', href);

            let link = inDashboard;
            if (surface === 'header') {
              if (lang === 'ar') {
                if (isMobile) await page.locator('#arh-tog').tap();
                link = page.locator(`.arh-lang a[lang="${other}"]`);
              } else if (isMobile) {
                await page.locator('#navTog').tap();
                link = page.locator(`.nx-util-m a[href="${href}"]`);
              } else {
                link = page.locator(other === 'ar' ? '#nav .nx-langx' : '#nav .nx-lang');
              }
              await expect(link).toHaveAttribute('href', href);
            }
            await expect(link).toBeVisible();
            await activate(link);
            await expect(page).toHaveURL(target.href);
            await expect(page.locator('html')).toHaveAttribute('lang', other);
            if (other === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
            await expect(theme).toHaveValue(selectedTheme);
            await expect(status).toHaveValue(selectedStatus);
            await expect(indicators).toHaveCount(count);
            expect(await keys()).toEqual(expectedKeys);

            const back = panel.locator(`.esg-language a[hreflang="${lang}"]`);
            const returnUrl = new URL(route + target.search + target.hash, base);
            await expect(back).toHaveAttribute('href', returnUrl.pathname + returnUrl.search + returnUrl.hash);
            await page.evaluate(() => document.querySelector('#et-consent')?.remove());
            await panel.locator('[data-esg-reset]').click();
            await expect(back).toHaveAttribute('href', route + '#donnees-esg');
            await expect(indicators).toHaveCount(11);
          }
        }
      } finally {
        await context.close();
      }
    });
  }
}

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard restore filters ${lang} ${width}`, async ({ browser }) => {
      const isMobile = width < 768;
      const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile, hasTouch: isMobile });
      try {
        const page = await context.newPage();
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const initial = new URL(route + '#donnees-esg', base);
        // A restore test checks initialized DOM state, not the load event of
        // unrelated assets. Keep the same assertions and 30s test timeout.
        await page.goto(initial.href, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => document.querySelector('#et-consent')?.remove());
        const panel = page.locator('#donnees-esg');
        const theme = panel.locator('#esg-filter-theme');
        const status = panel.locator('#esg-filter-status');
        const visible = panel.locator('[data-esg-metric]:visible');
        const pdf = panel.locator('[data-esg-pdf]');
        const activate = link => isMobile ? link.tap() : link.press('Enter');
        const currentMetrics = () => visible.evaluateAll(items => items.map(item => item.dataset.esgMetric));
        await expect(panel.locator('[data-esg-filters]')).toBeVisible();

        await theme.selectOption('local');
        await status.selectOption('0');
        const selection = new URL(initial);
        selection.searchParams.set('theme', 'local');
        selection.searchParams.set('status', '0');
        await expect(page).toHaveURL(selection.href);

        async function expectSelection() {
          await expect(page).toHaveURL(selection.href);
          await expect(theme).toHaveValue('local');
          await expect(status).toHaveValue('0');
          await expect(visible).toHaveCount(2);
          expect(await currentMetrics()).toEqual(['achats-locaux', 'emplois-tchadiens']);
          await expect(pdf).toHaveAttribute('href', `/cibles-2030-pdf/enertchad-cibles-2030-${lang}-local-0.pdf`);
        }

        await page.reload({ waitUntil: 'domcontentloaded' });
        await expectSelection();

        const indicator = panel.locator('[data-esg-metric="achats-locaux"] [data-esg-factsheet]');
        const factsheet = new URL(await indicator.getAttribute('href'), base);
        expect(factsheet.searchParams.get('theme')).toBe('local');
        expect(factsheet.searchParams.get('status')).toBe('0');
        await activate(indicator);
        await expect(page).toHaveURL(factsheet.href);
        await expect(page.locator(factsheet.hash)).toBeVisible();
        await page.goBack({ waitUntil: 'domcontentloaded' });
        await expectSelection();

        await activate(indicator);
        await expect(page).toHaveURL(factsheet.href);
        const backlink = page.locator('#contenu-local [data-esg-backlink]');
        await expect(backlink).toHaveAttribute('href', selection.pathname + selection.search + selection.hash);
        await activate(backlink);
        await expectSelection();
        expect(await currentMetrics()).toEqual(['achats-locaux', 'emplois-tchadiens']);

        await status.selectOption('2');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await expect(theme).toHaveValue('local');
        await expect(status).toHaveValue('2');
        await expect(panel.locator('[data-esg-empty]')).toBeVisible();
        await expect(visible).toHaveCount(0);

        await panel.locator('[data-esg-reset]').click();
        await page.reload({ waitUntil: 'domcontentloaded' });
        await expect(page).toHaveURL(initial.href);
        await expect(theme).toHaveValue('');
        await expect(status).toHaveValue('');
        await expect(visible).toHaveCount(11);
      } finally {
        await context.close();
      }
    });
  }
}

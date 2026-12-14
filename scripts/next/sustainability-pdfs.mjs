import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { sustainabilityReports } from '../../lib/sustainability-dashboard.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arabicFont = await readFile('assets/fonts/NotoSansArabic-arabic.woff2', 'base64');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function reportHtml(report) {
  const dir = report.lang === 'ar' ? 'rtl' : 'ltr';
  const number = new Intl.NumberFormat(report.lang);
  const items = report.rows.map(([title, group, status, target, result, method, period, sources]) => {
    const details = [target, result, method, period].map((value, index) =>
      `<dt>${escape(report.headers[index + 3])}</dt><dd>${escape(value)}</dd>`).join('');
    const links = sources.map(([name, url]) =>
      `<li><a href="${escape(url)}">${escape(name)}<bdi dir="ltr" class="url">${escape(url)}</bdi></a></li>`).join('');
    return `<section><h2>${escape(title)}</h2><p>${escape(group)} · ${escape(status)}</p>
      <dl>${details}<dt>${escape(report.headers[7])}</dt><dd><ul>${links}</ul></dd></dl></section>`;
  }).join('');

  return `<!doctype html>
<html lang="${report.lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<title>${escape(report.title)} · EnerTchad</title>
<style>
  ${dir === 'rtl' ? `@font-face{font-family:ESGArabic;src:url(data:font/woff2;base64,${arabicFont}) format("woff2");font-weight:100 900}` : ''}
  @page{size:A4;margin:14mm 13mm}
  body{margin:0;color:#142332;font:11pt/1.38 Arial,sans-serif;overflow-wrap:anywhere}
  html[dir="rtl"] body{font-family:ESGArabic,Arial,sans-serif;line-height:1.55}
  header{border-block-end:1pt solid #345e62;padding-block-end:9pt;margin-block-end:12pt;break-after:avoid}
  .brand{font-size:11pt;font-weight:700;letter-spacing:.04em}
  h1{margin:4pt 0 6pt;font-size:19pt;line-height:1.35}
  h2{font-size:13pt;line-height:1.35;margin:0 0 5pt;break-after:avoid}
  p{margin:3pt 0}
  section{margin:0 0 10pt;padding:8pt 0 0;border-block-start:.6pt solid #667e8a;break-inside:avoid}
  dl{margin:0}
  dt{font-weight:700;margin-block-start:5pt;break-after:avoid}
  dd{margin:0;orphans:2;widows:2}
  a{color:#134b5a;text-decoration:underline}
  ul{padding-inline-start:15pt;margin:2pt 0 0;font-size:9.5pt}
  .url{display:block;font-family:Arial,sans-serif;font-size:9pt;text-align:start}
  html[dir="rtl"] .url{text-align:right}
</style>
</head>
<body>
<header>
  <p class="brand"><bdi dir="ltr">EnerTchad</bdi></p>
  <h1>${escape(report.title)}</h1>
  <p>${escape(report.filters)}</p>
  <p>${escape(report.countLabel)} <bdi dir="ltr">${number.format(report.rows.length)} / ${number.format(report.total)}</bdi></p>
</header>
<main>${items}</main>
</body>
</html>`;
}

const browser = await chromium.launch({ channel: process.env.CIBLES_PDF_BROWSER || undefined });
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });
  const reports = [...sustainabilityReports()];
  for (const report of reports) {
    const path = resolve('out', report.path.slice(1));
    await mkdir(resolve(path, '..'), { recursive: true });
    await page.setContent(reportHtml(report));
    await page.evaluate(() => document.fonts.ready);
    const document = await page.pdf({ path, preferCSSPageSize: true, tagged: true });
    if (document.subarray(0, 5).toString() !== '%PDF-') throw new Error(`Invalid PDF: ${path}`);
  }
  console.log(`${reports.length} Cibles 2030 PDFs generated.`);
} finally {
  await browser.close();
}

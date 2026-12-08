// 8 décembre 2026 (cycle QA mobile, QA-05) : tout lien vers un fichier dit son format et, pour un fichier du site,
// son poids. scripts/label_document_links.py le fait déjà dans les sources françaises et anglaises pour les PDF,
// XLSX et ICS ; cette étape couvre ce qui lui échappe : blocs ajoutés à la construction, pages arabes, CSV et ZIP,
// et le format des fichiers externes (dont le poids n'est pas connu du site).
import { statSync } from 'node:fs';
import path from 'node:path';

const KIND = { pdf: 'PDF', xlsx: 'XLSX', csv: 'CSV', zip: 'ZIP', ics: 'ICS' };
const NAMES = { PDF: /pdf/i, XLSX: /xlsx|excel|classeur|workbook/i, CSV: /csv/i, ZIP: /zip/i, ICS: /ics|calendrier|calendar|agenda|التقويم/i };
const HAS_SIZE = /\d+(?:[.,]\d+)?[\s  ]?(?:Ko|Mo|KB|MB|kB|octets)\b/;
const LINK = /<a\b([^>]*)>([\s\S]*?)<\/a>/g;
const text = fragment => fragment.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

function sizeLabel(bytes, lang) {
  if (bytes >= 1048576) { const v = (bytes / 1048576).toFixed(1); return lang === 'fr' ? `${v.replace('.', ',')} Mo` : `${v} MB`; }
  return `${Math.max(1, Math.round(bytes / 1024))} ${lang === 'fr' ? 'Ko' : 'KB'}`;
}

// Ajoute le suffixe à la fin du dernier texte du lien (avant une éventuelle flèche finale), balises comprises.
function append(inner, suffix) {
  const parts = inner.split(/(<[^>]+>)/);
  for (let i = parts.length - 1; i >= 0; i--) {
    if (i % 2 === 1 || !parts[i].trim()) continue;
    parts[i] = parts[i].replace(/((?:\s|&nbsp;| )*(?:→|↓|&rarr;|&darr;)?(?:\s|&nbsp;)*)$/, m => suffix + m);
    return parts.join('');
  }
  return inner;
}

export function withDownloadLabels(html, { root = process.cwd(), stat = statSync } = {}) {
  const lang = (html.match(/<html\b[^>]*\blang=["']([a-z]+)/i)?.[1] || 'fr').toLowerCase();
  const bodyStart = html.search(/<body\b/i);
  if (bodyStart < 0) return html;
  const head = html.slice(0, bodyStart), body = html.slice(bodyStart);
  return head + body.replace(LINK, (whole, attrs, inner, offset) => {
    const href = attrs.match(/\bhref\s*=\s*"([^"]*)"/i)?.[1];
    const ext = href?.match(/\.(pdf|xlsx|csv|zip|ics)(?:[?#]|$)/i)?.[1]?.toLowerCase();
    if (!ext || /<img\b/i.test(inner) || /^webcal:/i.test(href)) return whole;
    const kind = KIND[ext], plain = text(inner), named = NAMES[kind].test(plain);
    const internal = href.startsWith('/') && !href.startsWith('//');
    if (!internal) {
      if (!/^https?:\/\//i.test(href) || named) return whole;
      return `<a${attrs}>${append(inner, ` (${kind})`)}</a>`;
    }
    if (HAS_SIZE.test(plain) || HAS_SIZE.test(text(body.slice(offset + whole.length, offset + whole.length + 90)).slice(0, 60))) return whole;
    let bytes;
    try { bytes = stat(path.join(root, decodeURIComponent(href.split(/[?#]/)[0]))).size; } catch { return whole; }
    // En arabe (droite à gauche), « 223 KB » s'afficherait « KB 223 » : la mesure est isolée en sens gauche-droite.
    const raw = sizeLabel(bytes, lang === 'fr' ? 'fr' : 'en');
    const size = lang === 'ar' ? `\u2066${raw}\u2069` : raw;
    const suffix = named ? (/·/.test(plain) ? ` · ${size}` : ` (${size})`) : ` (${kind}, ${size})`;
    return `<a${attrs}>${append(inner, suffix)}</a>`;
  });
}

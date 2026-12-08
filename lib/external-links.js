// 8 décembre 2026 (cycle QA, point QA-16) : tout lien sortant s'ouvre dans un nouvel onglet avec
// rel="noopener noreferrer". Mesure avant : 2 448 liens sortants sur 314 pages portaient rel="noopener" seul,
// et 42 n'avaient pas target="_blank". Les liens internes (enertchad.com, chemins relatifs) ne sont pas touchés.
const INTERNAL = /^https?:\/\/(?:[a-z0-9-]+\.)*enertchad\.com(?:[/:?#]|$)/i;

export function withExternalLinks(html) {
  return html.replace(/<a\b[^>]*>/gi, tag => {
    const href = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const url = href ? (href[1] ?? href[2]) : '';
    if (!/^https?:\/\//i.test(url) || INTERNAL.test(url)) return tag;
    let out = tag;
    const rel = out.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (rel) {
      const tokens = new Set((rel[1] ?? rel[2]).split(/\s+/).filter(Boolean));
      tokens.add('noopener'); tokens.add('noreferrer');
      out = out.replace(rel[0], `rel="${[...tokens].join(' ')}"`);
    } else {
      out = out.replace(/\s*\/?>$/, m => ` rel="noopener noreferrer"${m.includes('/') ? '/>' : '>'}`);
    }
    if (/\btarget\s*=\s*(?:"[^"]*"|'[^']*')/i.test(out)) out = out.replace(/\btarget\s*=\s*(?:"[^"]*"|'[^']*')/i, 'target="_blank"');
    else out = out.replace(/\s*\/?>$/, m => ` target="_blank"${m.includes('/') ? '/>' : '>'}`);
    return out;
  });
}

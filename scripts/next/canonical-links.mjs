import {readFileSync} from 'node:fs';

// Only exact, permanent aliases with a canonical destination. Preserve the
// visitor's query and fragment. Host-specific copies use a different URL space.
export function canonicalAliases(redirects, sitemap) {
  const canonical = new Set([...sitemap.matchAll(/<loc>https:\/\/enertchad\.com([^<]+)<\/loc>/g)].map(m=>m[1]));
  const result = new Map();
  for (const line of redirects.split(/\r?\n/)) {
    const [from,to,status] = line.trim().split(/\s+/);
    if (!from?.startsWith('/') || !to?.startsWith('/') || !/^(?:301|308)!?$/.test(status || '') ||
        /[*:#?]/.test(from) || /[?#]/.test(to) || canonical.has(from) || !canonical.has(to)) continue;
    result.set(from,to);
  }
  return result;
}
export function withCanonicalLinks(html, aliases, file='') {
  if (file.startsWith('_subsites/')) return html;
  // Match only actual anchor attributes, not data-href or rel=canonical/hreflang.
  return html.replace(/<a\b[^>]*\s+href\s*=\s*(["'])(.*?)\1[^>]*>/gi, (tag,quote,href) => {
    const m=href.match(/^((?:https:\/\/enertchad\.com)?)(\/[^?#]*)([?#].*)?$/);
    if (!m || !aliases.has(m[2])) return tag;
    return tag.replace(/(\s+href\s*=\s*)(["'])(.*?)\2/i, (_,prefix,q)=>prefix+q+m[1]+aliases.get(m[2])+(m[3]||'')+q);
  });
}
export const publicAliases = () => canonicalAliases(readFileSync('_redirects','utf8'),readFileSync('sitemap.xml','utf8'));

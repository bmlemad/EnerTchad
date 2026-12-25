// Restrict offline documents to canonical public routes present in the final sitemap.
export function stampPublicCache(source, sitemap) {
  const paths = [...sitemap.matchAll(/<loc>https:\/\/enertchad\.com([^<]+)<\/loc>/g)].map(m => m[1]);
  if (!paths.includes('/') || new Set(paths).size !== paths.length ||
      paths.some(p => !/^\/[A-Za-z0-9_/-]*$/.test(p))) throw new Error('Invalid public sitemap paths for SW');
  const marker = "/* PUBLIC_SITEMAP */ ['/']";
  if (!source.includes(marker)) throw new Error('Missing public cache marker');
  return source.replace(marker, '/* PUBLIC_SITEMAP */ ' + JSON.stringify(paths.sort()));
}

export function withAtlasDirectoryLabels(html) {
  if (!/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com\/atlas\/carte(?:-en)?"[^>]*>/.test(html)) return html;
  return html
    .replace('Libres · ouverts à l’attribution <b>40</b>', 'Libres · <b>38</b> blocs nommés et <b>2</b> parcelles sans nom')
    .replace('Open · available for award <b>40</b>', 'Open · <b>38</b> named blocks and <b>2</b> unnamed parcels');
}

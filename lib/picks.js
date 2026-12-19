// Public links carry only known project slugs in the order chosen by the reader.
// Free text from the search field never goes in the URL or to the server.
export const limit = 6;
export const fold = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
export function parsePicks(raw, projects) {
  if (typeof raw !== 'string' || !raw || raw.length > 180) return [];
  const order = [...new Set(raw.split(','))];
  if (order.length > limit || order.some((id) => !projects.some((p) => p.id === id))) return [];
  return order;
}
export function pickPath(order, en) {
  return '/?' + (en ? 'lang=en&' : '') + 'list=' + order.join(',');
}
export function shiftPick(order, index, step) {
  const pos = index + step;
  if (pos < 0 || pos >= order.length || index < 0 || index >= order.length) return order;
  const copy = order.slice();
  [copy[pos], copy[index]] = [copy[index], copy[pos]];
  return copy;
}
export function shareMeta(meta, order, projects, en) {
  const title = (en ? 'Selected projects' : 'Výber projektov') + ' · Ivan Beneda';
  const description = order.map((id) => projects.find((p) => p.id === id).title).join(' · ');
  const card = { title, description };
  return {
    ...meta,
    ...card,
    openGraph: {
      ...meta.openGraph,
      ...card,
      url: 'https://ivan-beneda.vezen.chatgpt.site' + pickPath(order, en),
    },
    twitter: { ...meta.twitter, ...card },
  };
}

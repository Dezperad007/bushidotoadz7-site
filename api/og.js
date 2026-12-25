export const config = { runtime: 'edge' };
const VARIANTS = [1, 3, 4, 5];
export default async function handler(req) {
  const n = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
  const r = await fetch(new URL(`/assets/og-${n}.jpg`, req.url));
  return new Response(await r.arrayBuffer(), { status: 200, headers: {
    'content-type': 'image/jpeg', 'cache-control': 'no-store, max-age=0', 'x-og-variant': String(n) } });
}

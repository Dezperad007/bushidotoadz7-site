export const config = { runtime: 'edge' };
export default async function handler(req) {
  const n = 1 + Math.floor(Math.random() * 3);
  const r = await fetch(new URL(`/assets/og-${n}.jpg`, req.url));
  return new Response(await r.arrayBuffer(), { status: 200, headers: {
    'content-type': 'image/jpeg', 'cache-control': 'no-store, max-age=0', 'x-og-variant': String(n) } });
}

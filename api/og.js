export const config = { runtime: 'edge' };
export default async function handler(req) {
  const r = await fetch(new URL('/assets/share/home-v1.jpg', req.url));
  return new Response(await r.arrayBuffer(), { status: r.status, headers: {
    'content-type': 'image/jpeg', 'cache-control': 'public, max-age=300, s-maxage=300' } });
}

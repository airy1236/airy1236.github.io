import { buildSearchIndex } from '../lib/content';

export async function GET() {
  const docs = await buildSearchIndex();
  return new Response(JSON.stringify({ v: 1, docs }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}

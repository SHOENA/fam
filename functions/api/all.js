import { readRole, json } from '../../server/lib/auth.js';
import { etagMatches } from '../../server/lib/etag.js';

// 内容の印（ETag）は、保存のたびに進む「版」の番号から作る。
// 変わっていなければ、写真を含む全データを読まずに 304 を返す（処理が軽い）。
export async function onRequestGet({ request, env }) {
  if (!(await readRole(request, env))) return json({ error: 'unauthorized' }, 401);
  const row = await env.DB.prepare(`SELECT v FROM meta WHERE k = 'rev'`).first();
  const tag = `"r${row ? row.v : 0}"`;
  const headers = { 'cache-control': 'no-store', etag: tag };
  if (etagMatches(request.headers.get('if-none-match'), tag)) return new Response(null, { status: 304, headers });

  // 保存済みの文字列をそのままつなぐ（全体を読み込み直して作り直さない）
  const { results } = await env.DB.prepare('SELECT path, data FROM docs ORDER BY path').all();
  const body = '{' + results.map((r) => JSON.stringify(r.path) + ':' + r.data).join(',') + '}';
  return new Response(body, { headers: { 'content-type': 'application/json', ...headers } });
}

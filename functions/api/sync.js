// Cloudflare Pages Function (D1 SQLite 版): 放置于 functions/api/sync.js
// 需要在 Cloudflare Pages 后台 Settings -> Functions -> D1 database bindings 中
// 绑定一个 D1 数据库，Variable name（变量名）设为：DB

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({ error: "未绑定 Cloudflare D1 数据库（变量名需设为 DB）" }), { status: 500, headers: CORS_HEADERS });
    }
    const url = new URL(request.url);
    const key = (url.searchParams.get("key") || "").trim();
    if (key.length < 3 || key.length > 64) {
      return new Response(JSON.stringify({ error: "同步口令长度需在 3-64 字符之间" }), { status: 400, headers: CORS_HEADERS });
    }

    const row = await env.DB.prepare(
      "SELECT data_json, updated_at FROM user_saves WHERE sync_key = ?"
    ).bind(key).first();

    if (!row) {
      return new Response(JSON.stringify({ error: "云端尚未找到该口令的存档" }), { status: 404, headers: CORS_HEADERS });
    }
    return new Response(JSON.stringify({
      ok: true,
      data: JSON.parse(row.data_json),
      updatedAt: row.updated_at
    }), { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: CORS_HEADERS });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({ error: "未绑定 Cloudflare D1 数据库（变量名需设为 DB）" }), { status: 500, headers: CORS_HEADERS });
    }
    const body = await request.json();
    const key = (body.key || "").trim();
    if (key.length < 3 || key.length > 64 || !body.data) {
      return new Response(JSON.stringify({ error: "参数无效" }), { status: 400, headers: CORS_HEADERS });
    }

    const now = Date.now();
    await env.DB.prepare(
      `INSERT INTO user_saves (sync_key, data_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(sync_key) DO UPDATE SET
         data_json = excluded.data_json,
         updated_at = excluded.updated_at`
    ).bind(key, JSON.stringify(body.data), now).run();

    return new Response(JSON.stringify({ ok: true, savedAt: now }), { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: CORS_HEADERS });
  }
}

// Cloudflare Pages Function (D1 SQLite 增强版): 必须命名为 sync.js 并放在 functions/api/sync.js
// 需要在 Cloudflare Pages 后台 Settings -> Bindings 中绑定 D1 数据库，Variable name（变量名）设为：DB

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

async function ensureTable(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS user_saves (
      sync_key TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    )`
  ).run();
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({
        error: "未绑定 Cloudflare D1 数据库！请到 Pages 项目 Settings → Bindings 添加 D1 database，变量名严格填大写 DB，然后点 Deployments → Retry deployment。"
      }), { status: 500, headers: CORS_HEADERS });
    }
    await ensureTable(env.DB);

    const url = new URL(request.url);
    if (url.searchParams.get("ping") === "1") {
      return new Response(JSON.stringify({
        ok: true,
        message: "Cloudflare D1 (SQLite) 连接成功，user_saves 数据表已就绪！"
      }), { status: 200, headers: CORS_HEADERS });
    }

    const key = (url.searchParams.get("key") || "").trim();
    if (key.length < 3 || key.length > 64) {
      return new Response(JSON.stringify({ error: "同步口令长度需在 3-64 字符之间" }), { status: 400, headers: CORS_HEADERS });
    }

    const row = await env.DB.prepare(
      "SELECT data_json, updated_at FROM user_saves WHERE sync_key = ?"
    ).bind(key).first();

    if (!row) {
      return new Response(JSON.stringify({ error: "云端尚未找到该口令的存档，请先点击「上传存档到云端」" }), { status: 404, headers: CORS_HEADERS });
    }
    return new Response(JSON.stringify({
      ok: true,
      data: JSON.parse(row.data_json),
      updatedAt: row.updated_at
    }), { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ error: "数据库执行出错：" + err.message }), { status: 500, headers: CORS_HEADERS });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({
        error: "未绑定 Cloudflare D1 数据库！请到 Pages 项目 Settings → Bindings 添加 D1 database，变量名严格填大写 DB，然后点 Deployments → Retry deployment。"
      }), { status: 500, headers: CORS_HEADERS });
    }
    await ensureTable(env.DB);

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
    return new Response(JSON.stringify({ error: "数据库写入出错：" + err.message }), { status: 500, headers: CORS_HEADERS });
  }
}

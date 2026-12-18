// POOLSTACK AI — preview de link por item (WhatsApp, Telegram etc.)
// /item/321 devolve uma página mínima com título e capa do item e leva a pessoa para /#/item/321.
// Só o nome, o tipo e a capa do item saem daqui; o resto do catálogo continua só para membros.
const SB = "https://knlwnvqkcxnymlfgmumw.supabase.co";
const KEY = "sb_publishable_wF3JW6MZSZyo-hjbY7XCEQ_shnjcczv";
const SITE = "https://poolstackai.com.br";
const PADRAO = SITE + "/img/og.png";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function buscar(id) {
  try {
    const r = await fetch(SB + "/rest/v1/rpc/preview_item", {
      method: "POST",
      headers: { apikey: KEY, "content-type": "application/json" },
      body: JSON.stringify({ p_id: Number(id) }),
    });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j) && j[0] ? j[0] : null;
  } catch (e) {
    return null;
  }
}

export function pagina(id, it) {
  const titulo = it ? it.nome + " · POOLSTACK AI" : "POOLSTACK AI";
  const desc = it
    ? it.tipo + " no catálogo POOLSTACK AI. Acesso por convite."
    : "Explore. Conecte. Crie. Skills • Agents • MCPs • Apps • Open Source";
  const img = it && /^https:\/\/poolmix14\.github\.io\/poolstack-ai\/capas\/\d+\.webp$/.test(it.imagem_url || "") ? it.imagem_url : PADRAO;
  const destino = SITE + "/#/item/" + id;
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:site_name" content="POOLSTACK AI">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/item/${id}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0;url=${destino}">
</head><body style="background:#000;color:#fff;font-family:sans-serif;text-align:center;padding:40px">
<p>Abrindo o POOLSTACK AI… <a style="color:#7dd3fc" href="${destino}">Clique aqui se não abrir</a></p>
</body></html>`;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/item\/(\d{1,6})\/?$/);
    if (!m || (req.method !== "GET" && req.method !== "HEAD")) return env.ASSETS.fetch(req);
    const it = await buscar(m[1]);
    return new Response(req.method === "HEAD" ? null : pagina(m[1], it), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300", "x-robots-tag": "noindex" },
    });
  },
};

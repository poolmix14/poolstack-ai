/* POOLSTACK AI — app
   Todo texto vindo do banco entra no DOM por textContent (sem innerHTML com dados).
   Links externos só http/https, abertos com noopener + noreferrer. */
(() => {
  "use strict";

  const CFG = window.POOLSTACK_CONFIG || {};
  const SITE = (CFG.SITE_URL || (location.origin + location.pathname)).replace(/#.*$/, "");
  const CONFIGURADO = !!(CFG.SUPABASE_URL && CFG.SUPABASE_KEY &&
    !/SEU-PROJETO/.test(CFG.SUPABASE_URL) && !/^COLE/.test(CFG.SUPABASE_KEY));
  const TIPOS = [["Skill", "Skills"], ["Agent", "Agents"], ["MCP", "MCPs"], ["App", "Apps"], ["Open Source", "Open Source"]];
  const COMUNS = ["1234567890", "12345678910", "senha12345", "senha123456", "qwerty1234", "abcdef1234", "password123", "1q2w3e4r5t", "0987654321", "a1b2c3d4e5"];

  const $app = document.getElementById("app");
  const $toast = document.getElementById("toast");

  // ---------- leitura do link antes do Supabase mexer no endereço ----------
  let conviteToken = null;
  let avisoEntrada = null;
  function lerLink() {
    const hs = location.hash.replace(/^#/, "");
    const m = hs.match(/(?:^|[&/])convite=([A-Za-z0-9_-]{16,80})/);
    if (m) {
      conviteToken = m[1];
      try { sessionStorage.setItem("ps_convite", conviteToken); } catch {}
      history.replaceState(null, "", location.pathname + location.search + "#/cadastro");
      return;
    }
    if (/error_description=/.test(hs)) {
      const p = new URLSearchParams(hs);
      const code = p.get("error_code") || "";
      avisoEntrada = /expired/i.test(code + p.get("error_description"))
        ? "Esse link de e-mail expirou. Peça um novo."
        : "Não foi possível usar esse link de e-mail. Peça um novo.";
      history.replaceState(null, "", location.pathname + location.search + "#/entrar");
    }
  }
  lerLink();
  if (!conviteToken) { try { conviteToken = sessionStorage.getItem("ps_convite"); } catch {} }
  function esquecerConvite() { conviteToken = null; try { sessionStorage.removeItem("ps_convite"); } catch {} }

  // ---------- utilidades ----------
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "style") Object.assign(el.style, v);
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, String(v));
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }
  // SVG fixo do próprio app (nunca dados do banco)
  function svg(markup) {
    const t = document.createElement("template");
    t.innerHTML = markup.trim();
    return t.content.firstElementChild;
  }
  const ICO_MARK = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="8" width="52" height="13" rx="2" fill="#93f1f7"/><rect x="6" y="26" width="40" height="13" rx="2" fill="#fff"/><rect x="6" y="44" width="28" height="13" rx="2" fill="#fff" opacity=".55"/></svg>';
  const ICO_LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

  const IC = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICO_CAT = {
    1: IC('<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6"/>'),
    2: IC('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
    3: IC('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
    4: IC('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.6-2-.5-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5Z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>'),
    5: IC('<rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2.5v9L17 14"/>'),
    6: IC('<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/>'),
    7: IC('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
    8: IC('<path d="M4 13v-2a1 1 0 0 1 1-1h2l9-5v14l-9-5H5a1 1 0 0 1-1-1Z"/><path d="M19 9.5a4 4 0 0 1 0 5"/>'),
    9: IC('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>'),
    10: IC('<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2-.5-.5-2 2.5-2.5Z"/>'),
    11: IC('<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>'),
    12: IC('<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M15.5 12h.01M17.5 14h.01"/>'),
    13: IC('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>'),
  };
  const ICO_CAT_PADRAO = IC('<path d="M4 7h16M4 12h16M4 17h10"/>');

  const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const pad = (n, w = 3) => String(n).padStart(w, "0");

  function urlSegura(u) {
    if (!u) return null;
    try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; }
  }
  function hostDe(u) {
    try {
      const x = new URL(u); const host = x.hostname.replace(/^www\./, "");
      if (host === "github.com") { const p = x.pathname.split("/").filter(Boolean).slice(0, 2).join("/"); return p ? "github/" + p : host; }
      return host;
    } catch { return ""; }
  }
  function iconeDe(u) {
    try {
      const x = new URL(u); const host = x.hostname.replace(/^www\./, "");
      if (host === "github.com" || host === "gist.github.com") {
        const dono = x.pathname.split("/").filter(Boolean)[0];
        if (dono && /^[A-Za-z0-9-]{1,39}$/.test(dono)) return "https://github.com/" + dono + ".png?size=80";
      }
      return "https://icons.duckduckgo.com/ip3/" + encodeURIComponent(host) + ".ico";
    } catch { return null; }
  }
  function icone(item, grande) {
    const box = h("span", { class: "ico" + (grande ? " lg" : ""), "aria-hidden": "true" });
    const letra = (item.nome || "?").trim().charAt(0).toUpperCase();
    const src = item.url ? iconeDe(item.url) : null;
    if (src) {
      const img = h("img", { src, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer", width: 36, height: 36 });
      img.addEventListener("error", () => { img.remove(); box.textContent = letra; }, { once: true });
      img.addEventListener("load", () => { if (img.naturalWidth < 8) { img.remove(); box.textContent = letra; } }, { once: true });
      box.append(img);
    } else box.textContent = letra;
    return box;
  }
  // Imagem de capa: vem do README do projeto, carregada direto da origem.
  function capa(item, cls) {
    const src = urlSegura(item.imagem_url);
    if (!src || !/^https:/.test(src)) return null;
    const img = h("img", { src, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
    const box = h("span", { class: cls, "aria-hidden": "true" }, img);
    img.addEventListener("error", () => box.remove(), { once: true });
    return box;
  }
  const fmtData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
  const fmtHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });
  function quando(iso) {
    const d = new Date(iso); const hoje = new Date();
    const dias = Math.floor((new Date(hoje.toDateString()) - new Date(d.toDateString())) / 86400000);
    if (dias === 0) return "hoje, " + fmtHora.format(d);
    if (dias === 1) return "ontem";
    if (dias < 7) return dias + " dias atrás";
    return fmtData.format(d).replace(/\./g, "");
  }
  let toastT;
  function toast(msg) {
    $toast.textContent = msg; $toast.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => $toast.classList.remove("on"), 2600);
  }
  async function copiar(txt) {
    try { await navigator.clipboard.writeText(txt); toast("Copiado"); }
    catch { const t = h("textarea", { class: "sr" }); t.value = txt; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); toast("Copiado"); }
  }
  // texto com links http(s) clicáveis (sem innerHTML)
  function comLinks(texto) {
    const frag = document.createDocumentFragment();
    const re = /https?:\/\/[^\s<>"')\]]+/g;
    let ult = 0, m;
    while ((m = re.exec(texto))) {
      let u = m[0].replace(/[.,;:!?]+$/, "");
      if (m.index > ult) frag.append(texto.slice(ult, m.index));
      const seg = urlSegura(u);
      frag.append(seg ? h("a", { href: seg, target: "_blank", rel: "noopener noreferrer", class: "lnk", text: u }) : u);
      ult = m.index + u.length;
    }
    if (ult < texto.length) frag.append(texto.slice(ult));
    return frag;
  }
  async function baixarProtegido(arq, btn) {
    const antes = btn.textContent; btn.disabled = true; btn.textContent = "Preparando…";
    try {
      const { data: ses } = await S.sb.auth.getSession();
      const r = await fetch(CFG.SUPABASE_URL + "/functions/v1/baixar", { method: "POST",
        headers: { "Content-Type": "application/json", apikey: CFG.SUPABASE_KEY, Authorization: "Bearer " + (ses.session?.access_token || "") },
        body: JSON.stringify({ arquivo_id: arq.id }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) return toast(j.erro || "Não foi possível baixar agora.");
      const a = h("a", { href: j.url, rel: "noopener" }); document.body.append(a); a.click(); a.remove();
      toast("Download iniciado. O link vale por 5 minutos.");
    } catch { toast("Não foi possível baixar agora."); }
    finally { btn.disabled = false; btn.textContent = antes; }
  }
  async function baixar(path, nome, btn) {
    const antes = btn.textContent; btn.disabled = true; btn.textContent = "Preparando…";
    const { data, error } = await S.sb.storage.from("arquivos").createSignedUrl(path, 120, { download: nome || true });
    btn.disabled = false; btn.textContent = antes;
    if (error || !data?.signedUrl) return toast("Não foi possível baixar agora.");
    S.sb.rpc("registra_trafego", { tipo: "download", caminho: path }).then(() => {}, () => {});
    const a = h("a", { href: data.signedUrl, rel: "noopener" }); document.body.append(a); a.click(); a.remove();
  }
  function nomeArquivoSeguro(n) { return (n || "arquivo").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9._-]+/g, "-").slice(0, 120); }

  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

  function forca(p) {
    if (!p) return 0;
    let n = 0;
    if (p.length >= 10) n++;
    if (p.length >= 14) n++;
    if (/[a-zA-Z]/.test(p) && /\d/.test(p)) n++;
    if (/[^a-zA-Z0-9]/.test(p) || (/[a-z]/.test(p) && /[A-Z]/.test(p))) n++;
    return Math.max(1, n);
  }
  function problemaSenha(p, apelido) {
    if (p.length < 10) return "Use pelo menos 10 caracteres.";
    if (!/[a-zA-Z]/.test(p) || !/\d/.test(p)) return "Misture letras e números.";
    if (apelido && apelido.length >= 3 && p.toLowerCase().includes(apelido.toLowerCase())) return "A senha não pode conter o apelido.";
    if (COMUNS.includes(p.toLowerCase())) return "Essa senha é muito comum. Escolha outra.";
    return null;
  }
  function campoSenha(id, rotulo, opts = {}) {
    const input = h("input", { id, class: "input", type: "password", autocomplete: opts.auto || "current-password", required: true, maxlength: 128 });
    const olho = h("button", { type: "button", "aria-controls": id, "aria-pressed": "false", text: "Mostrar",
      onclick: () => { const vis = input.type === "password"; input.type = vis ? "text" : "password"; olho.textContent = vis ? "Ocultar" : "Mostrar"; olho.setAttribute("aria-pressed", String(vis)); } });
    const meter = opts.medidor ? h("div", { class: "meter", "data-n": "0", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i")) : null;
    if (meter) input.addEventListener("input", () => meter.dataset.n = String(forca(input.value)));
    const label = h("label", { class: "field", for: id }, h("span", { text: rotulo }), h("div", { class: "pw" }, input, olho), meter,
      opts.dica ? h("small", { text: opts.dica }) : null);
    return { label, input };
  }
  function campo(id, rotulo, attrs = {}, dica) {
    const tag = attrs.tag || "input"; delete attrs.tag;
    const el = h(tag, { id, class: tag === "textarea" ? "textarea" : tag === "select" ? "select" : "input", ...attrs });
    return { label: h("label", { class: "field", for: id }, h("span", { text: rotulo }), el, dica ? h("small", { text: dica }) : null), el };
  }

  // ---------- estado ----------
  const S = {
    sb: null, sessao: null, perfil: null,
    cats: [], itens: [], porId: new Map(), atual: [], carregado: false, adminItens: null,
    f: { q: "", tipo: "", cat: null, ordem: "az" }, limite: 60,
    vista: null, recuperando: false, publico: null, pendentes: 0,
  };

  // ---------- Supabase ----------
  if (CONFIGURADO) {
    S.sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
    });
    S.sb.auth.onAuthStateChange((ev, sessao) => {
      if (ev === "PASSWORD_RECOVERY") { S.recuperando = true; S.sessao = sessao; setTimeout(() => go("/nova-senha"), 0); }
      if (ev === "SIGNED_OUT") { S.sessao = null; S.perfil = null; S.carregado = false; S.itens = []; S.adminItens = null; setTimeout(() => go("/entrar"), 0); }
      if (ev === "TOKEN_REFRESHED" || ev === "SIGNED_IN") S.sessao = sessao;
    });
  }

  async function carregarPerfil() {
    const uid = S.sessao?.user?.id; if (!uid) return null;
    const { data } = await S.sb.from("perfis").select("id,apelido,email,papel,ativo,aprovado,criado_em,trocar_senha").eq("id", uid).maybeSingle();
    return data;
  }
  const COLS = "id,nome,categoria_id,subcategoria,tipo,url,gancho,descricao,observacoes,arquivo_local,arquivo_path,imagem_url,imagem_leve,galeria,publicado,criado_em,atualizado_em";
  async function carregarDados() {
    const todos = [];
    for (let de = 0; ; de += 1000) {
      const { data, error } = await S.sb.from("itens").select(COLS).order("id").range(de, de + 999);
      if (error) throw error;
      todos.push(...data); if (data.length < 1000) break;
    }
    const [c, a, av, ad] = await Promise.all([
      S.sb.from("categorias").select("id,nome,ordem").order("ordem").order("nome"),
      S.sb.from("atualizacoes").select("id,item_id,tipo,titulo,texto,em").order("em", { ascending: false }).order("id", { ascending: false }).limit(200),
      S.sb.from("avaliacoes").select("item_id,estrelas,ganho7,issues,existe,saude,motivo,decolando,manual,nota,conferido_em").limit(5000),
      S.sb.from("arquivos_download").select("id,item_id,nome,tamanho_mb,versao").order("id"),
    ]);
    S.arqs = ad.error ? [] : ad.data;
    S.aval = new Map(av.error ? [] : av.data.map((v) => [v.item_id, v]));
    if (c.error) throw c.error; if (a.error) throw a.error;
    S.cats = c.data; S.atual = a.data;
    const nomeCat = new Map(S.cats.map((x) => [x.id, x.nome]));
    S.itens = todos.map((x) => ({ ...x, cat: nomeCat.get(x.categoria_id) || "Sem categoria",
      _n: norm(x.nome), _b: norm([x.nome, x.gancho, x.descricao, x.observacoes, x.url, nomeCat.get(x.categoria_id), x.subcategoria, x.tipo].join(" ")) }));
    S.porId = new Map(S.itens.map((x) => [x.id, x]));
    await carregarFav();
    S.carregado = true;
    try { // estimativa de tráfego para o monitor de limites (Admin → Limites)
      const bytes = new Blob([JSON.stringify([todos, c.data, a.data, av.data])]).size;
      S.sb.rpc("registra_trafego", { tipo: "catalogo", bytes }).then(() => {}, () => {});
    } catch { /* */ }
  }
  async function carregarAdminItens(forcar) {
    if (S.adminItens && !forcar) return S.adminItens;
    const { data, error } = await S.sb.rpc("itens_admin");
    if (error) throw error;
    S.adminItens = new Map(data.map((x) => [x.id, x]));
    return S.adminItens;
  }
  const ehAdmin = () => S.perfil?.papel === "admin";

  async function atualizaPendentes(avisar) {
    if (!ehAdmin()) return;
    const [{ data }, aj] = await Promise.all([S.sb.rpc("pendentes"), S.sb.rpc("pedidos_abertos")]);
    const nAj = aj.data || 0, mudouAj = nAj !== S.pedidos; S.pedidos = nAj;
    const n = (data || 0) + nAj, mudou = n !== S.pendentes;
    S.pendentes = n;
    document.querySelectorAll("[data-pendentes]").forEach((b) => { b.textContent = n || ""; b.hidden = !n;
      b.setAttribute("aria-label", n + " pendências no painel de membros"); });
    document.querySelectorAll("[data-admin-link]").forEach((a) => a.setAttribute("href", "#/admin" + (n ? "/membros" : "")));
    document.querySelectorAll("[data-pend-tab]").forEach((b) => { b.textContent = n ? " (" + n + ")" : ""; });
    const nCad = n - nAj;
    if (nAj && (avisar || mudouAj)) toast(nAj === 1 ? "1 usuário com problema para entrar mandou mensagem" : nAj + " usuários com problema para entrar mandaram mensagem");
    else if (nCad && (avisar || mudou)) toast(nCad === 1 ? "1 cadastro aguardando sua aprovação" : nCad + " cadastros aguardando sua aprovação");
    carregarNotifs();
  }

  // ---------- monitor dos limites do plano grátis do Supabase ----------
  const LIM = [
    ["mau", "Usuários ativos", "neste ciclo", (n) => n.toLocaleString("pt-BR")],
    ["banco", "Banco de dados", "tamanho total", fmtBytes],
    ["arquivos", "Arquivos (ZIPs)", "armazenamento", fmtBytes],
    ["trafego", "Tráfego", "estimado · neste ciclo", fmtBytes],
  ];
  function fmtBytes(b) {
    b = Number(b) || 0;
    if (b < 1024 * 1024) return (b / 1024).toFixed(0) + " KB";
    if (b < 1024 ** 3) return (b / 1024 / 1024).toFixed(b < 10 * 1024 * 1024 ? 1 : 0).replace(".", ",") + " MB";
    return (b / 1024 ** 3).toFixed(2).replace(".", ",") + " GB";
  }
  const pctUso = (u, k) => Math.min(100, (Number(u[k]) || 0) / u.limites[k] * 100);
  async function checaLimites() {
    const { data: u, error } = await S.sb.rpc("uso_atual");
    if (error || !u) return;
    S.uso = u;
    const altos = LIM.map(([k, nome]) => [nome, pctUso(u, k)]).filter(([, p]) => p >= 80).sort((a, b) => b[1] - a[1]);
    S.limNivel = !altos.length ? "" : altos[0][1] >= 95 ? "critico" : "alto";
    document.querySelectorAll("[data-limite]").forEach((b) => { b.hidden = !S.limNivel; b.dataset.nivel = S.limNivel; });
    if (!altos.length) return;
    let ja = false; try { ja = sessionStorage.getItem("ps_lim_aviso") === "1"; sessionStorage.setItem("ps_lim_aviso", "1"); } catch { /* */ }
    if (!ja) toast("Atenção: " + altos.map(([n, p]) => n.toLowerCase() + " em " + Math.round(p) + "%").join(", ") + " do limite grátis do Supabase.");
  }

  // Limite de 2 aparelhos por conta: se esta sessão foi encerrada no servidor
  // (a conta entrou num 3º aparelho, ou o admin desconectou), sai e explica.
  async function checaSessao() {
    if (!S.sessao) return false;
    const { data, error } = await S.sb.rpc("sessao_valida");
    if (error || data !== false) return true;
    avisoEntrada = "Você foi desconectado porque esta conta entrou em outro aparelho. Cada conta pode ficar conectada em no máximo 2 aparelhos (ex.: PC e celular). Se não foi você, troque a senha.";
    S.perfil = null;
    await S.sb.auth.signOut({ scope: "local" });
    return false;
  }

  // ---------- roteador ----------
  const PUBLICAS = ["/entrar", "/cadastro", "/esqueci", "/ajuda", "/nova-senha"];
  function go(path) { if (location.hash !== "#" + path) location.hash = path; else rota(); }
  function caminho() { const p = location.hash.replace(/^#/, ""); return p.startsWith("/") ? p : "/"; }

  async function rota() {
    if (/convite=/.test(location.hash)) {
      lerLink();
      if (S.sessao && conviteToken) { toast("Você já está conectado. Saia para usar o convite."); esquecerConvite(); history.replaceState(null, "", "#/"); }
    }
    const p = caminho();
    if (!CONFIGURADO) return telaConfig();
    if (S.recuperando && p !== "/nova-senha") return go("/nova-senha");
    if (!S.sessao) {
      if (!PUBLICAS.includes(p)) return go("/entrar");
      if (p === "/cadastro") return telaCadastro();
      if (p === "/esqueci") return telaEsqueci();
      if (p === "/ajuda") return telaAjuda();
      if (p === "/nova-senha") return go("/entrar");
      return telaEntrar();
    }
    if (p === "/nova-senha") return telaNovaSenha();
    if (!S.perfil) {
      S.perfil = await carregarPerfil();
      if (!S.perfil || !S.perfil.ativo || !S.perfil.aprovado) {
        avisoEntrada = !S.perfil || !S.perfil.ativo ? "Seu acesso está desativado. Fale com o administrador."
          : "Seu cadastro está aguardando a aprovação do administrador. Tente de novo depois.";
        S.perfil = null;
        await S.sb.auth.signOut();
        return;
      }
      // conta criada pelo admin ou senha resetada: cria a senha nova antes de tudo
      if (S.perfil.trocar_senha) { S.recuperando = true; S.obrigaSenha = true; return go("/nova-senha"); }
      if (!(await checaSessao())) return;
      if (!S.timerSessao) {
        S.timerSessao = setInterval(checaSessao, 60000);
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checaSessao(); });
      }
      if (ehAdmin()) { atualizaPendentes(true); checaLimites(); if (!S.timerPend) S.timerPend = setInterval(() => atualizaPendentes(false), 60000); }
      else carregarNotifs();
      if (!S.timerPres) {
        const aviso = () => { S.sb.rpc("presenca").then(() => {}, () => {}); };
        aviso(); S.timerPres = setInterval(aviso, 45000);
        document.addEventListener("visibilitychange", () => { if (!document.hidden) aviso(); });
      }
      if (!S.timerNot) {
        S.timerNot = setInterval(() => { if (!document.hidden) carregarNotifs(); }, 10000);
        document.addEventListener("visibilitychange", () => { if (!document.hidden) carregarNotifs(); });
      }
    }
    if (PUBLICAS.includes(p)) return go("/");
    if (!S.carregado) {
      $app.replaceChildren(h("div", { class: "loading" }, h("img", { class: "load-logo", src: "img/pilha.webp", alt: "", width: "120", height: "101" }), h("span", { text: "carregando o catálogo…" })));
      try { await carregarDados(); } catch (e) { console.error(e); return erroTela("Não foi possível carregar o catálogo. Verifique a conexão e tente de novo."); }
    }
    const m = p.match(/^\/item\/(\d+)$/);
    if (p === "/" || m) {
      if (S.vista !== "catalogo") telaCatalogo();
      if (m) abrirItem(Number(m[1])); else fecharDrawer(true);
      return;
    }
    fecharDrawer(true);
    if (p === "/recentes") return telaRecentes();
    if (p === "/favoritos") return telaFavoritos();
    if (p === "/conta") return telaConta();
    { const mm = p.match(/^\/mensagem\/(\d+)$/); if (mm) return telaMensagem(Number(mm[1])); }
    if (p.startsWith("/admin")) return ehAdmin() ? telaAdmin(p.split("/")[2] || "ferramentas", p.split("/")[3]) : go("/");
    go("/");
  }
  window.addEventListener("hashchange", rota);

  function erroTela(msg) {
    S.vista = "erro";
    $app.replaceChildren(shell(null, h("div", { class: "wrap page" }, h("div", { class: "notice bad", text: msg }),
      h("div", { class: "form-actions", style: { marginTop: "16px" } }, h("button", { class: "btn btn-ghost", onclick: () => location.reload(), text: "Tentar de novo" })))));
  }

  // ---------- telas públicas ----------
  function arteEntrada() {
    const idx = h("ol", { class: "gate-index", "aria-label": "Categorias do catálogo" });
    const num = h("p", { class: "mono muted", text: "acesso por convite" });
    const pintar = (d) => {
      if (!d) return;
      num.textContent = `${d.itens} ferramentas · ${d.categorias.length} categorias · acesso por convite`;
      idx.replaceChildren(...d.categorias.map((c) => h("li", null, c.nome, h("b", { text: pad(c.n) }))));
    };
    if (S.publico) pintar(S.publico);
    else if (S.sb) S.sb.rpc("numeros_publicos").then(({ data }) => { if (data) { S.publico = data; pintar(data); } });
    return h("section", { class: "gate-art" },
      h("div", { class: "enter gate-top" },
        h("a", { class: "gate-brand", href: "#/entrar", "aria-label": "PoolStack AI" },
          logoAscii(),
          h("img", { class: "gb-texto", src: "img/logo-texto.webp?v=202611301312", alt: "PoolStack AI", width: "900", height: "141", decoding: "async" })),
        h("h1", { class: "gate-tag", "data-esticar": "150" }, "Explore. Conecte. ", h("span", { text: "Crie." })),
        h("p", { class: "gate-kinds", text: "Skills • Agents • MCPs • Apps • Open Source" })),
      h("div", { class: "gate-bottom" }, idx, h("div", { class: "gate-foot" }, num, h("p", { class: "mono muted", text: "Pool Tecnologia" }))));
  }
  // logo normal com flutuação, brilho e faíscas (CSS)
  function logoAnimada(extra) {
    return h("span", { class: "gb-icone " + (extra || ""), "aria-hidden": "true" }, h("span", { class: "m-glow" }),
      h("span", { class: "m-tw t1" }), h("span", { class: "m-tw t2" }), h("span", { class: "m-tw t3" }),
      h("img", { src: "img/logo-icone.webp", alt: "", width: "520", height: "532", decoding: "async" }));
  }
  // logo desenhada em caracteres coloridos (estilo ascii-diorama, sem Three.js)
  function logoAscii(extra) {
    const img = h("img", { src: "img/logo-icone.webp", alt: "", width: "520", height: "532", decoding: "async" });
    const cv = h("canvas", { class: "gb-ascii", "aria-hidden": "true" });
    const box = h("span", { class: "gb-icone" + (extra ? " " + extra : "") }, h("span", { class: "m-glow" }), img, cv);
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const RAMPA = " .:-=+*#%@";
    const iniciar = () => {
      const iw = img.naturalWidth, ih = img.naturalHeight; if (!iw) return;
      const COLS = Math.max(28, Math.min(58, Math.round((box.clientWidth || 200) / 4.6)));
      const rows = Math.round(COLS * ih / iw * 0.62);
      const oc = document.createElement("canvas"); oc.width = COLS; oc.height = rows;
      const ox = oc.getContext("2d", { willReadFrequently: true }); ox.drawImage(img, 0, 0, COLS, rows);
      const px = ox.getImageData(0, 0, COLS, rows).data, cel = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < COLS; x++) {
        const i = (y * COLS + x) * 4, a = px[i + 3] / 255; if (a < .22) continue;
        const r = px[i], g = px[i + 1], b = px[i + 2], l = Math.max(r, g, b) / 255;
        // classe da superfície: laranja vira "água" (~ -), branco vira brilho (* +), azul vira pedra (= #)
        const cls = r > 170 && b < 120 ? "~=#~" : (r + g + b) / 3 > 215 ? "@*#@" : null;
        cel.push({ x, y, r, g, b, a, l, cls, f: Math.random() * 6.28 });
      }
      box.classList.add("ascii-on");
      const ctx = cv.getContext("2d");
      let W = 0, H = 0, cw = 0, chh = 0;
      const medir = () => { const dpr = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = W * ih / iw;
        cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cw = W / COLS; chh = H / rows; ctx.font = `700 ${(chh * 1.15).toFixed(1)}px ui-monospace, Menlo, monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; };
      medir();
      const quadro = (t) => {
        ctx.clearRect(0, 0, W, H);
        const s = t / 1000, sweep = Math.sin(s * .5) * (quieto ? .03 : .06), onda = (s * .35 % 1.4) - .2;
        for (const c of cel) {
          const ny = c.y / rows, scan = Math.max(0, 1 - Math.abs(ny - onda) * 9);
          const luz = Math.min(1, c.l + scan * .35 + Math.sin(s * 2 + c.f) * .05);
          let ch = c.cls ? c.cls[(Math.floor(s * 3 + c.f) & 3)] : RAMPA[Math.min(9, 3 + Math.floor(luz * 7))];
          if (Math.random() < .004) ch = RAMPA[1 + (Math.random() * 9 | 0)];
          const k = 1.05 + scan * .45;
          ctx.globalAlpha = Math.min(1, .25 + c.a * .9);
          ctx.fillStyle = `rgb(${Math.min(255, c.r * k) | 0},${Math.min(255, c.g * k) | 0},${Math.min(255, c.b * k) | 0})`;
          const dx = (c.y - rows / 2) * chh * sweep;  // câmera "balançando" (inclinação)
          ctx.fillText(ch, (c.x + .5) * cw + dx, (c.y + .5) * chh);
        }
        ctx.globalAlpha = 1;
      };
      let ult = 0;
      const loop = (t) => {
        if (!cv.isConnected) return;
        if (!document.hidden && t - ult > 40) { ult = t; quadro(t); }
        requestAnimationFrame(loop);
      };
      addEventListener("resize", () => { if (cv.isConnected) medir(); });
      requestAnimationFrame(loop);
    };
    if (img.complete) requestAnimationFrame(iniciar); else img.addEventListener("load", iniciar, { once: true });
    return box;
  }
  // estica "Explore. Conecte. Crie." de ponta a ponta do bloco (elementos com data-esticar)
  function ajustaTag() {
    document.querySelectorAll("[data-esticar]").forEach((t) => {
      const fit = () => { const w = t.parentElement.clientWidth; if (!w || !t.isConnected) return;
        t.style.fontSize = "100px"; const sw = t.scrollWidth || 1;
        t.style.fontSize = Math.min(+t.dataset.esticar || 150, Math.floor(100 * w / sw * 0.98)) + "px"; };
      fit(); requestAnimationFrame(fit); setTimeout(fit, 400);
      if (document.fonts) document.fonts.ready.then(fit);
      if (window.ResizeObserver && !t._ro) { let ultW = 0; t._ro = new ResizeObserver(() => { const w = t.parentElement && t.parentElement.clientWidth; if (w && w !== ultW) { ultW = w; fit(); } }); t._ro.observe(t.parentElement); }
    });
  }
  function telaPublica(painel) {
    S.vista = "publica";
    document.title = "POOLSTACK AI — Explore. Conecte. Crie.";
    $app.replaceChildren(h("main", { class: "gate" }, arteEntrada(), h("section", { class: "gate-panel" }, painel)));
    ajustaTag();
  }

  function telaConfig() {
    telaPublica(h("div", { class: "form enter" },
      h("h2", { text: "Falta configurar" }),
      h("p", { class: "lead", text: "Abra o arquivo config.js e cole a URL e a chave publishable do seu projeto Supabase. O passo a passo está no LEIA-ME." })));
  }

  function telaEntrar() {
    const usuario = campo("usuario", "Apelido", { type: "text", autocomplete: "username", autocapitalize: "none", spellcheck: "false", required: true, maxlength: 254 }, "Também aceita o e-mail cadastrado.");
    const senha = campoSenha("senha", "Senha");
    const err = h("p", { class: "err", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Entrar" });
    const form = h("form", { class: "form enter login", novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      const u = usuario.el.value.trim(), s = senha.input.value;
      if (!u || !s) { err.textContent = "Preencha apelido e senha."; return; }
      btn.disabled = true; btn.textContent = "Entrando…";
      try {
        const r = await fetch(CFG.SUPABASE_URL + "/functions/v1/login", {
          method: "POST", headers: { "Content-Type": "application/json", apikey: CFG.SUPABASE_KEY },
          body: JSON.stringify({ usuario: u, senha: s }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.access_token) throw new Error(j.erro || "Não foi possível entrar agora.");
        const { data, error } = await S.sb.auth.setSession({ access_token: j.access_token, refresh_token: j.refresh_token });
        if (error) throw error;
        S.sessao = data.session; senha.input.value = "";
        go("/");
      } catch (ex) {
        err.textContent = ex.message === "Failed to fetch" ? "Sem conexão com o servidor." : ex.message;
        btn.disabled = false; btn.textContent = "Entrar";
      }
    } },
      h("h2", { text: "Entrar" }),
      h("p", { class: "lead", text: "Catálogo fechado de ferramentas de IA. Entre com o apelido que você cadastrou." }),
      avisoEntrada ? h("div", { class: "notice bad", text: avisoEntrada }) : null,
      usuario.label, senha.label, err,
      h("div", { class: "form-actions" }, btn, h("a", { class: "btn btn-quiet", href: "#/esqueci", text: "Esqueci minha senha" })),
      h("p", { class: "muted", style: { fontSize: "13px", marginTop: "18px" }, text: "Ainda não tem conta? O acesso é só por convite: abra o link que você recebeu." }));
    avisoEntrada = null;
    telaPublica(form);
    usuario.el.focus();
  }

  async function telaCadastro() {
    if (!conviteToken) {
      return telaPublica(h("div", { class: "form enter" }, h("h2", { text: "Convite necessário" }),
        h("p", { class: "lead", text: "Para criar uma conta, abra o link de convite que você recebeu." }),
        h("a", { class: "btn btn-ghost", href: "#/entrar", text: "Ir para o login" })));
    }
    telaPublica(h("div", { class: "loading", style: { minHeight: "200px" } }, "conferindo convite…"));
    const { data: v } = await S.sb.rpc("validar_convite", { p_token: conviteToken });
    if (!v || !v.valido) {
      esquecerConvite();
      return telaPublica(h("div", { class: "form enter" }, h("h2", { text: "Convite inválido" }),
        h("div", { class: "notice bad", text: "Este link não vale mais: já foi usado, expirou ou foi cancelado. Peça um novo convite." }),
        h("a", { class: "btn btn-ghost", href: "#/entrar", text: "Ir para o login" })));
    }
    const apelido = campo("apelido", "Apelido", { type: "text", autocomplete: "username", autocapitalize: "none", spellcheck: "false", required: true, maxlength: 24, pattern: "[a-z0-9_.\\-]{3,24}" },
      "3 a 24 caracteres: letras minúsculas, números, ponto, traço ou _. É com ele que você entra.");
    const situacao = h("small", { "aria-live": "polite" });
    apelido.label.append(situacao);
    const email = campo("email", "E-mail", { type: "email", autocomplete: "email", required: true, maxlength: 254 },
      v.email_fixo ? "Use o mesmo e-mail para o qual o convite foi feito." : "Para confirmar a conta e recuperar a senha.");
    const senha = campoSenha("nova", "Senha", { auto: "new-password", medidor: true, dica: "Mínimo de 10 caracteres, com letras e números." });
    const conf = campoSenha("conf", "Repita a senha", { auto: "new-password" });
    const err = h("p", { class: "err", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Criar minha conta" });

    const checa = debounce(async () => {
      const a = apelido.el.value.trim().toLowerCase();
      if (!/^[a-z0-9_.-]{3,24}$/.test(a)) { situacao.className = "err"; situacao.textContent = a ? "Formato inválido." : ""; return; }
      const { data } = await S.sb.rpc("validar_convite", { p_token: conviteToken, p_apelido: a });
      if (apelido.el.value.trim().toLowerCase() !== a) return;
      situacao.className = data?.apelido_livre ? "ok" : "err";
      situacao.textContent = data?.apelido_livre ? "Disponível." : "Esse apelido já existe.";
    }, 350);
    apelido.el.addEventListener("input", () => { apelido.el.value = apelido.el.value.toLowerCase().replace(/\s/g, ""); checa(); });

    const form = h("form", { class: "form enter", novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      const a = apelido.el.value.trim().toLowerCase(), em = email.el.value.trim().toLowerCase(), s = senha.input.value;
      if (!/^[a-z0-9_.-]{3,24}$/.test(a)) { err.textContent = "Apelido inválido."; apelido.el.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = "E-mail inválido."; email.el.focus(); return; }
      const prob = problemaSenha(s, a); if (prob) { err.textContent = prob; senha.input.focus(); return; }
      if (s !== conf.input.value) { err.textContent = "As senhas não são iguais."; conf.input.focus(); return; }
      btn.disabled = true; btn.textContent = "Criando…";
      const { data, error } = await S.sb.auth.signUp({ email: em, password: s,
        options: { emailRedirectTo: SITE, data: { apelido: a, convite: conviteToken } } });
      if (error && (error.code === "over_email_send_rate_limit" || /email rate limit/i.test(error.message || ""))) {
        // limite de e-mails: cria a conta sem e-mail; o admin aprova manualmente
        try {
          const r = await fetch(CFG.SUPABASE_URL + "/functions/v1/cadastro", {
            method: "POST", headers: { "Content-Type": "application/json", apikey: CFG.SUPABASE_KEY },
            body: JSON.stringify({ convite: conviteToken, apelido: a, email: em, senha: s }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.erro || "Não foi possível criar a conta agora.");
          esquecerConvite();
          return telaPublica(h("div", { class: "form enter" }, h("h2", { text: "Cadastro enviado" }),
            h("p", { class: "lead" }, "Sua conta ", h("b", { text: "@" + a }), " foi criada e está aguardando a aprovação do administrador. Assim que ele aprovar, é só entrar com o apelido e a sua senha."),
            h("a", { class: "btn btn-ghost", href: "#/entrar", text: "Ir para o login" })));
        } catch (ex) {
          btn.disabled = false; btn.textContent = "Criar minha conta";
          err.textContent = ex.message === "Failed to fetch" ? "Sem conexão com o servidor." : ex.message;
          return;
        }
      }
      if (error) {
        btn.disabled = false; btn.textContent = "Criar minha conta";
        const msg = error.message || "";
        if (/already|registered|exists/i.test(msg)) err.textContent = "Este e-mail já tem conta. Entre pelo login.";
        else if (/database error|saving new user/i.test(msg)) err.textContent = "Não foi possível criar a conta. O apelido pode ter acabado de ser usado, o convite pode ter expirado ou ser para outro e-mail.";
        else if (/password/i.test(msg)) err.textContent = "Senha recusada pelo servidor: escolha uma senha mais forte.";
        else if (error.code === "over_email_send_rate_limit" || /email rate limit/i.test(msg)) err.textContent = "O envio de e-mails de confirmação atingiu o limite da hora. O convite continua valendo: tente de novo daqui a pouco (até 1 hora) ou avise o administrador.";
        else if (/rate|limit/i.test(msg)) err.textContent = "Muitas tentativas. Espere alguns minutos.";
        else err.textContent = "Erro ao criar a conta: " + msg;
        return;
      }
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        btn.disabled = false; btn.textContent = "Criar minha conta";
        err.textContent = "Este e-mail já tem conta. Entre pelo login."; return;
      }
      esquecerConvite();
      if (data.session) {
        // sem confirmação por e-mail: a conta fica aguardando aprovação; não entra ainda
        await S.sb.auth.signOut({ scope: "local" });
        return telaPublica(h("div", { class: "form enter" }, h("h2", { text: "Cadastro enviado" }),
          h("p", { class: "lead" }, "Sua conta ", h("b", { text: "@" + a }), " foi criada e está aguardando a aprovação do administrador. Assim que ele aprovar, é só entrar com o apelido e a sua senha."),
          h("a", { class: "btn btn-ghost", href: "#/entrar", text: "Ir para o login" })));
      }
      telaPublica(h("div", { class: "form enter" }, h("h2", { text: "Confirme seu e-mail" }),
        h("p", { class: "lead" }, "Enviamos um link para ", h("b", { text: em }), ". Abra-o para confirmar o e-mail. Depois, o administrador aprova seu acesso e você entra com o apelido ", h("b", { text: a }), " e a sua senha."),
        h("p", { class: "muted", style: { fontSize: "13px" }, text: "Não chegou? Veja a caixa de spam ou promoções." }),
        h("a", { class: "btn btn-ghost", href: "#/entrar", text: "Ir para o login" })));
    } },
      h("h2", { text: "Você foi convidado" }),
      h("p", { class: "lead", text: "Crie sua conta para acessar o catálogo. O convite vale para uma conta só." }),
      apelido.label, email.label, senha.label, conf.label, err, h("div", { class: "form-actions" }, btn));
    telaPublica(form);
    apelido.el.focus();
  }

  async function chamaRecuperar(corpo) {
    const r = await fetch(CFG.SUPABASE_URL + "/functions/v1/recuperar", { method: "POST",
      headers: { "Content-Type": "application/json", apikey: CFG.SUPABASE_KEY }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro || "Não foi possível agora. Tente de novo.");
    return j;
  }
  function telaEsqueci() {
    const usuario = campo("rec-u", "Apelido ou e-mail", { type: "text", autocomplete: "username", autocapitalize: "none", spellcheck: "false", required: true, maxlength: 254 },
      "Use o que você lembrar: o apelido ou o e-mail da conta.");
    const err = h("p", { class: "err", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Enviar link" });
    telaPublica(h("form", { class: "form enter login", novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      const u = usuario.el.value.trim();
      if (!u) { err.textContent = "Digite o apelido ou o e-mail."; return; }
      btn.disabled = true; btn.textContent = "Enviando…";
      try { await chamaRecuperar({ acao: "link", usuario: u }); }
      catch (ex) { err.textContent = ex.message === "Failed to fetch" ? "Sem conexão com o servidor." : ex.message; btn.disabled = false; btn.textContent = "Enviar link"; return; }
      telaPublica(h("div", { class: "form enter" }, h("h2", { text: "Veja seu e-mail" }),
        h("p", { class: "lead", text: "Se existir uma conta com esse apelido ou e-mail, chegou um link no e-mail cadastrado para criar uma senha nova. Ele vale por pouco tempo. Olhe também a caixa de spam." }),
        h("div", { class: "form-actions" }, h("a", { class: "btn btn-ghost", href: "#/entrar", text: "Voltar ao login" }),
          h("a", { class: "btn btn-quiet", href: "#/ajuda", text: "Não chegou? Falar com o administrador" }))));
    } },
      h("h2", { text: "Recuperar senha" }),
      h("p", { class: "lead", text: "Digite o apelido ou o e-mail da sua conta e enviaremos um link para o e-mail cadastrado." }),
      usuario.label, err, h("div", { class: "form-actions" }, btn, h("a", { class: "btn btn-quiet", href: "#/entrar", text: "Voltar" })),
      h("p", { class: "muted ajuda-link" }, "Não lembra o apelido nem o e-mail? ", h("a", { href: "#/ajuda", text: "Enviar mensagem para o administrador" }))));
    usuario.el.focus();
  }

  function telaAjuda() {
    const email = campo("aj-e", "Seu e-mail para contato *", { type: "email", autocomplete: "email", required: true, maxlength: 254 });
    const whats = campo("aj-w", "Seu WhatsApp *", { type: "tel", autocomplete: "tel", inputmode: "tel", required: true, maxlength: 30, placeholder: "(21) 99999-9999" }, "Com DDD.");
    const quem = campo("aj-q", "Apelido ou nome (se lembrar)", { type: "text", maxlength: 120 });
    const msg = campo("aj-m", "Mensagem", { tag: "textarea", maxlength: 1000, placeholder: "Conte o que aconteceu (opcional)." });
    const err = h("p", { class: "err", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Enviar ao administrador" });
    telaPublica(h("form", { class: "form enter login", novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      const em = email.el.value.trim(), w = whats.el.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = "Digite um e-mail válido para contato."; return; }
      if ((w.match(/\d/g) || []).length < 10) { err.textContent = "Digite o WhatsApp com DDD."; return; }
      btn.disabled = true; btn.textContent = "Enviando…";
      try { await chamaRecuperar({ acao: "ajuda", email: em, whatsapp: w, usuario: quem.el.value.trim(), mensagem: msg.el.value.trim() }); }
      catch (ex) { err.textContent = ex.message === "Failed to fetch" ? "Sem conexão com o servidor." : ex.message; btn.disabled = false; btn.textContent = "Enviar ao administrador"; return; }
      telaPublica(h("div", { class: "form enter" }, h("h2", { text: "Mensagem enviada" }),
        h("p", { class: "lead", text: "O administrador recebeu seu pedido e vai falar com você pelo WhatsApp ou e-mail que você informou." }),
        h("a", { class: "btn btn-ghost", href: "#/entrar", text: "Voltar ao login" })));
    } },
      h("h2", { text: "Falar com o administrador" }),
      h("p", { class: "lead", text: "Não lembra o apelido nem o e-mail? Deixe um contato e o administrador te ajuda a entrar." }),
      email.label, whats.label, quem.label, msg.label, err, h("div", { class: "form-actions" }, btn, h("a", { class: "btn btn-quiet", href: "#/entrar", text: "Voltar" }))));
    email.el.focus();
  }

  function telaNovaSenha() {
    const senha = campoSenha("nova", "Senha nova", { auto: "new-password", medidor: true, dica: "Mínimo de 10 caracteres, com letras e números." });
    const conf = campoSenha("conf", "Repita a senha nova", { auto: "new-password" });
    const err = h("p", { class: "err", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Salvar senha" });
    telaPublica(h("form", { class: "form enter", novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      const s = senha.input.value;
      const prob = problemaSenha(s, S.perfil?.apelido); if (prob) { err.textContent = prob; return; }
      if (s !== conf.input.value) { err.textContent = "As senhas não são iguais."; return; }
      btn.disabled = true;
      const { error } = await S.sb.auth.updateUser({ password: s });
      if (error) { err.textContent = /same|different/i.test(error.message) ? "Use uma senha diferente da anterior." : "Não foi possível salvar: " + error.message; btn.disabled = false; return; }
      await S.sb.rpc("senha_trocada");
      const obrigou = S.obrigaSenha;
      S.recuperando = false; S.obrigaSenha = false;
      if (obrigou) S.perfil = null;   // recarrega o perfil e segue a entrada normal
      toast("Senha salva"); go("/");
    } },
      h("h2", { text: S.obrigaSenha ? "Crie sua senha" : "Senha nova" }),
      h("p", { class: "lead", text: S.obrigaSenha ? "Sua senha foi definida pelo administrador. Para continuar, escolha uma senha nova só sua e repita para confirmar." : "Escolha a senha nova da sua conta." }),
      senha.label, conf.label, err, h("div", { class: "form-actions" }, btn,
        S.obrigaSenha ? h("button", { class: "btn btn-quiet", type: "button", text: "Sair", onclick: () => { S.recuperando = false; S.obrigaSenha = false; S.sb.auth.signOut(); } }) : null)));
    senha.input.focus();
  }

  // ---------- estrutura do app logado ----------
  const ICO_TAB = {
    catalogo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
    recentes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    favoritos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.6 4.9 6.8 4.9c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.2 0 5.1 3.1 4 6.3-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>',
    conta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.6 3.9-5.5 7.5-5.5s6.6 1.9 7.5 5.5"/></svg>'
  };
  // selos do admin (limite do Supabase e cadastros pendentes) ficam no item "Conta"
  function selosAdmin() {
    if (!ehAdmin()) return [];
    return [h("span", { class: "nbadge lim", "data-limite": "", "data-nivel": S.limNivel || "", hidden: !S.limNivel, title: "Perto do limite grátis do Supabase", "aria-label": "Perto do limite grátis do Supabase", text: "!" }),
      h("span", { class: "nbadge", "data-pendentes": "", hidden: !S.pendentes, "aria-label": S.pendentes + " cadastros aguardando aprovação", text: S.pendentes || "" })];
  }
  // ---------- sino de notificações (administrador) ----------
  const ICO_SINO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  let popNot = null;
  function botaoSino() {
    const n = (S.notifs || []).filter((x) => x.nao).length;
    return h("button", { class: "sino", type: "button", "aria-label": "Notificações", "aria-haspopup": "true", onclick: (e) => abrirPopNot(e.currentTarget) },
      svg(ICO_SINO), h("span", { class: "nbadge sino-n", "data-notif": "", hidden: !n, text: n > 99 ? "99+" : String(n || "") }));
  }
  async function carregarNotifs() {
    if (!S.perfil || !S.sb) return;
    const adm = ehAdmin();
    let q = S.sb.from("reportes").select("id,item_nome,apelido,resolvido,ultima_msg_em,ultima_de_admin,ultima_previa,user_visto_em,admin_visto_em").order("ultima_msg_em", { ascending: false }).limit(30);
    if (adm) q = q.eq("resolvido", false);
    const { data } = await q;
    const l = [];
    if (adm) {
      const nAj = S.pedidos || 0, nCad = Math.max(0, (S.pendentes || 0) - nAj);
      if (nAj) l.push({ tipo: "ajuda", nao: true, titulo: nAj === 1 ? "1 usuário com problema para entrar" : nAj + " usuários com problema para entrar", sub: "Abrir em Membros", href: "/admin/membros" });
      if (nCad) l.push({ tipo: "cadastro", nao: true, titulo: nCad === 1 ? "1 cadastro aguardando aprovação" : nCad + " cadastros aguardando aprovação", sub: "Abrir em Membros", href: "/admin/membros" });
    }
    const t = (v) => (v ? new Date(v).getTime() : 0);
    for (const r of data || []) {
      const nao = adm ? (!r.ultima_de_admin && t(r.admin_visto_em) < t(r.ultima_msg_em)) : (r.ultima_de_admin && t(r.user_visto_em) < t(r.ultima_msg_em));
      l.push({ tipo: "reporte", nao, href: "/mensagem/" + r.id, em: r.ultima_msg_em,
        titulo: adm ? "Erro em " + (r.item_nome || "uma ferramenta") : (nao ? "Suporte respondeu: " : "Conversa: ") + (r.item_nome || "uma ferramenta"),
        sub: (adm ? "@" + (r.apelido || "?") + ": " : (r.ultima_de_admin ? "Suporte: " : "Você: ")) + (r.ultima_previa || "") });
    }
    const antes = new Set((S.notifs || []).filter((x) => x.nao && x.tipo === "reporte").map((x) => x.href + "|" + x.em));
    const novas = S.notifs ? l.filter((x) => x.nao && x.tipo === "reporte" && !antes.has(x.href + "|" + x.em) && location.hash !== "#" + x.href) : [];
    S.notifs = l; pintarSino();
    if (novas.length) toast(adm ? "Nova mensagem de usuário 🔔" : "O suporte respondeu 🔔");
  }
  function pintarSino() {
    const n = (S.notifs || []).filter((x) => x.nao).length;
    document.querySelectorAll("[data-notif]").forEach((b) => { b.textContent = n > 99 ? "99+" : String(n || ""); b.hidden = !n; });
    document.querySelectorAll(".sino").forEach((b) => b.setAttribute("aria-label", n ? "Notificações: " + n + " novas" : "Notificações"));
    if (popNot) { if (popNot.btn.isConnected) popNot.pinta(); else fecharPopNot(); }
  }
  function fecharPopNot() {
    if (!popNot) return;
    const p = popNot; popNot = null; p.el.remove();
    document.removeEventListener("pointerdown", p.fora, true); document.removeEventListener("keydown", p.esc, true); removeEventListener("resize", p.mudou);
    p.btn.setAttribute("aria-expanded", "false");
  }
  function abrirPopNot(btn) {
    if (popNot && popNot.btn === btn) return fecharPopNot();
    fecharPopNot();
    const lista = h("ul", { class: "pn-lista" });
    const el = h("div", { class: "pop-not", role: "menu", "aria-label": "Notificações" }, h("div", { class: "pf-h pn-h", text: "Notificações" }), lista);
    const pinta = () => {
      const l = S.notifs || [];
      lista.replaceChildren(...(l.length ? l.map((n) => h("li", null, h("button", { class: "pn-it" + (n.nao ? "" : " pn-lido"), type: "button", role: "menuitem", "data-tipo": n.tipo,
        onclick: () => { fecharPopNot(); go(n.href); } },
        h("span", { class: "pn-pt", "aria-hidden": "true" }),
        h("span", { class: "pn-tx" }, h("span", { class: "pn-t", text: n.titulo }), h("span", { class: "pn-s", text: n.sub }), n.em ? h("span", { class: "pn-q", text: quando(n.em) }) : null))))
        : [h("li", { class: "pn-vazio", text: ehAdmin() ? "Nada novo por aqui." : "Nenhuma mensagem ainda. Use “Reportar erro” na tela de uma ferramenta para falar com o suporte." })]));
    };
    document.body.append(el);
    const pos = () => {
      const r = btn.getBoundingClientRect(), W = el.offsetWidth;
      el.style.left = Math.max(8, Math.min(r.left, innerWidth - W - 8)) + "px"; el.style.top = (r.bottom + 8) + "px";
    };
    popNot = { el, btn, pinta, mudou: pos,
      fora: (e) => { if (!el.contains(e.target) && !btn.contains(e.target)) fecharPopNot(); },
      esc: (e) => { if (e.key === "Escape") { fecharPopNot(); btn.focus(); } } };
    pinta(); pos(); btn.setAttribute("aria-expanded", "true");
    document.addEventListener("pointerdown", popNot.fora, true); document.addEventListener("keydown", popNot.esc, true); addEventListener("resize", popNot.mudou);
    carregarNotifs();
  }

  function shell(atual, conteudo) {
    const ITENS = [["#/", "Catálogo", "catalogo"], ["#/recentes", "Recentes", "recentes"], ["#/favoritos", "Favoritos", "favoritos"], ["#/conta", "Conta", "conta"]];
    const ativo = (id) => atual === id || (id === "conta" && atual === "admin");
    const link = ([href, txt, id]) => h("a", { href, "aria-current": ativo(id) ? "page" : null }, txt, id === "conta" ? selosAdmin() : null);
    const aba = ([href, txt, id]) => h("a", { href, "aria-current": ativo(id) ? "page" : null },
      h("span", { class: "tab-ico" }, svg(ICO_TAB[id]), id === "conta" ? selosAdmin() : null), h("span", { text: txt }));
    return h("div", null,
      h("header", { class: "top" }, h("div", { class: "wrap" },
        h("a", { class: "mark mark-logo", href: "#/", "aria-label": "PoolStack AI, início" }, h("span", { class: "ml-img" }, h("img", { src: "img/logo-nav.webp?v=202611301312", alt: "PoolStack AI", width: "136", height: "21", decoding: "async" }))),
        botaoSino(),
        h("nav", { class: "nav", "aria-label": "Principal" }, ITENS.map(link)),
        h("span", { class: "who", text: "@" + (S.perfil?.apelido || "") }))),
      h("main", { id: "conteudo" }, conteudo),
      h("nav", { class: "tabbar", "aria-label": "Navegação" }, ITENS.map(aba)));
  }


  // mascote animado (flutua, brilho pulsa, três faíscas orbitam); imagem decorativa
  function mascote(tam) {
    return h("div", { class: "mascote " + (tam || ""), "aria-hidden": "true" },
      h("span", { class: "m-glow" }), h("span", { class: "m-tw t1" }), h("span", { class: "m-tw t2" }), h("span", { class: "m-tw t3" }),
      h("img", { src: "img/mascote.webp", alt: "", width: "380", height: "258", decoding: "async" }));
  }
  // ---------- favoritos e listas (por usuário) ----------
  const ICO_CORACAO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.6 4.9 6.8 4.9c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.2 0 5.1 3.1 4 6.3-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>';
  const ICO_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 7"/></svg>';
  async function carregarFav() {
    S.listas = []; S.fav = new Map();
    try {
      const [l, f] = await Promise.all([
        S.sb.from("listas").select("id,nome,criado_em").order("nome"),
        S.sb.from("favoritos").select("item_id,lista_id").limit(5000)]);
      if (!l.error) S.listas = l.data;
      if (!f.error) for (const r of f.data) {
        if (!S.porId.has(r.item_id)) continue;
        let st = S.fav.get(r.item_id); if (!st) S.fav.set(r.item_id, st = new Set());
        st.add(r.lista_id || 0);
      }
    } catch (e) { console.error(e); }
  }
  const ehFav = (id) => S.fav && S.fav.has(id);
  const erroFav = (e) => toast(/Limite/.test(e?.message || "") ? e.message : "Não foi possível salvar. Tente de novo.");
  function sincFav() {
    document.querySelectorAll("[data-fav]").forEach((b) => {
      const on = ehFav(Number(b.dataset.fav));
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", (on ? "Tirar dos favoritos: " : "Favoritar: ") + b.dataset.nome);
    });
    if (favPainel && favPainel.el.isConnected) pintaPainelFav(); else favPainel = null;
    if (popFav) { if (popFav.btn.isConnected) pintaPopFav(); else fecharPopFav(); }
    if (S.vista === "favoritos") pintaFavoritos();
  }
  async function alternarFav(id) {
    const uid = S.sessao?.user?.id; if (!uid) return;
    if (ehFav(id)) {
      const { error } = await S.sb.from("favoritos").delete().eq("item_id", id).eq("usuario_id", uid);
      if (error) return erroFav(error);
      S.fav.delete(id); toast("Removido dos favoritos");
    } else {
      const { error } = await S.sb.from("favoritos").insert({ item_id: id });
      if (error) return erroFav(error);
      S.fav.set(id, new Set([0])); toast("Salvo nos favoritos");
    }
    sincFav();
  }
  async function marcarNaLista(itemId, listaId, on) {
    const uid = S.sessao?.user?.id; if (!uid) return;
    let st = S.fav.get(itemId); if (!st) S.fav.set(itemId, st = new Set());
    if (on) {
      const { error } = await S.sb.from("favoritos").insert({ item_id: itemId, lista_id: listaId });
      if (error) return erroFav(error);
      st.add(listaId);
      if (st.has(0)) { await S.sb.from("favoritos").delete().eq("item_id", itemId).eq("usuario_id", uid).is("lista_id", null); st.delete(0); }
    } else {
      const { error } = await S.sb.from("favoritos").delete().eq("item_id", itemId).eq("lista_id", listaId);
      if (error) return erroFav(error);
      st.delete(listaId);
      if (!st.size) { // continua favorito, só que sem lista
        const r = await S.sb.from("favoritos").insert({ item_id: itemId });
        if (r.error) { S.fav.delete(itemId); return sincFav(); }
        st.add(0);
      }
    }
    sincFav();
  }
  const MAX_LISTA = 15;
  async function criarLista(nome) {
    const n = nome.replace(/\s+/g, " ").trim();
    if (!n) { toast("Dê um nome para a lista"); return null; }
    if (n.length > MAX_LISTA) { toast("Nome muito longo (máx. " + MAX_LISTA + " letras)"); return null; }
    const { data, error } = await S.sb.from("listas").insert({ nome: n }).select("id,nome,criado_em").single();
    if (error) { toast(error.code === "23505" ? "Você já tem uma lista com esse nome" : /Limite/.test(error.message) ? error.message : "Não foi possível criar a lista"); return null; }
    S.listas.push(data); S.listas.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }));
    return data;
  }
  function botaoFav(x, extra) {
    const on = ehFav(x.id);
    return h("button", { class: "fav-btn " + (extra || ""), type: "button", "data-fav": x.id, "data-nome": x.nome, "aria-pressed": String(on),
      "aria-label": (on ? "Tirar dos favoritos: " : "Favoritar: ") + x.nome,
      onclick: (e) => { e.stopPropagation(); abrirPopFav(e.currentTarget, x); } }, svg(ICO_CORACAO));
  }
  // ---------- janelinha de listas ao lado do coração ----------
  let popFav = null;
  function fecharPopFav() {
    if (!popFav) return;
    const p = popFav; popFav = null; p.el.remove();
    document.removeEventListener("pointerdown", p.fora, true); document.removeEventListener("keydown", p.esc, true);
    document.removeEventListener("scroll", p.rolou, true); removeEventListener("resize", p.mudou);
    if (window.visualViewport) visualViewport.removeEventListener("resize", p.mudou);
  }
  async function abrirPopFav(btn, x) {
    if (popFav && popFav.btn === btn) return fecharPopFav();
    fecharPopFav();
    if (!ehFav(x.id)) await alternarFav(x.id);   // primeiro clique já salva (sem lista)
    if (!ehFav(x.id)) return;
    // salvar redesenha o botão do detalhe: ancora a janelinha no botão que está na tela agora
    if (!btn.isConnected) btn = (favPainel && favPainel.x.id === x.id && favPainel.el.querySelector(".fav-toggle"))
      || document.querySelector('.fav-btn[data-fav="' + x.id + '"]');
    if (!btn || !btn.isConnected) return;
    const el = h("div", { class: "pop-fav", role: "dialog", "aria-label": "Listas de favoritos: " + x.nome });
    el.addEventListener("click", (e) => e.stopPropagation());
    popFav = { el, btn, x,
      fora: (e) => { if (!el.contains(e.target) && !btn.contains(e.target)) fecharPopFav(); },
      esc: (e) => { if (e.key === "Escape") { e.stopPropagation(); fecharPopFav(); btn.focus(); } },
      // no celular o teclado abre e rola/redimensiona a tela: com o campo da nova lista em foco, só reposiciona
      rolou: (e) => { if (el.contains(e.target)) return; if (el.contains(document.activeElement)) posicionaPopFav(); else fecharPopFav(); },
      mudou: () => posicionaPopFav() };
    document.body.append(el);
    pintaPopFav();
    document.addEventListener("pointerdown", popFav.fora, true); document.addEventListener("keydown", popFav.esc, true);
    document.addEventListener("scroll", popFav.rolou, true); addEventListener("resize", popFav.mudou);
    if (window.visualViewport) visualViewport.addEventListener("resize", popFav.mudou);
  }
  function posicionaPopFav() {
    if (!popFav) return;
    const { el, btn } = popFav; if (!btn.isConnected) return;
    const r = btn.getBoundingClientRect(), W = el.offsetWidth, H = el.offsetHeight, m = 8;
    const vv = window.visualViewport, altura = vv ? vv.height + vv.offsetTop : innerHeight;   // desconta o teclado do celular
    let left = r.left - W - m, top = r.top + r.height / 2 - 24;
    if (left < m) { left = Math.max(m, Math.min(innerWidth - W - m, r.right - W)); top = r.bottom + 6; }   // sem espaço à esquerda: abre embaixo
    if (top + H > altura - m) top = Math.max(m, (left === r.left - W - m ? altura - H - m : r.top - H - 6));
    el.style.left = Math.round(left) + "px"; el.style.top = Math.round(Math.max(m, top)) + "px";
  }
  function pintaPopFav() {
    if (!popFav) return;
    const { el, x } = popFav, st = S.fav.get(x.id) || new Set();
    const itens = S.listas.map((l) => { const on = st.has(l.id);
      return h("li", null, h("button", { class: "pf-it", type: "button", "aria-pressed": String(on), title: l.nome,
        onclick: () => marcarNaLista(x.id, l.id, !on) }, h("span", { class: "pf-n", text: l.nome }), h("span", { class: "pf-ok", "aria-hidden": "true" }, svg(ICO_CHECK)))); });
    const nova = h("button", { class: "pf-nova", type: "button", text: "+ Nova lista", onclick: () => {
      const f = formTexto(async (v, inp) => { const l = await criarLista(v); if (l) { inp.value = ""; await marcarNaLista(x.id, l.id, true); toast("Lista criada: " + l.nome); } },
        "Criar", "Nome (até " + MAX_LISTA + ")", "", MAX_LISTA);
      f.classList.add("pf-form"); nova.replaceWith(f); f.querySelector("input").focus(); posicionaPopFav(); } });
    el.replaceChildren(
      h("div", { class: "pf-h" }, h("button", { class: "pf-remover", type: "button", text: "Remover", "aria-label": "Remover dos favoritos",
        onclick: async () => { fecharPopFav(); await alternarFav(x.id); } })),
      itens.length ? h("ul", { class: "pf-listas" }, itens) : h("p", { class: "pf-vazio", text: "Crie uma lista para organizar." }),
      h("div", { class: "pf-pe" }, nova));
    posicionaPopFav();
  }
  // campo de texto + botão; aoEnviar(texto, campo) decide o que fazer
  function formTexto(aoEnviar, rotulo, placeholder, inicial, maxlen) {
    const inp = h("input", { class: "input", type: "text", maxlength: String(maxlen || 40), placeholder, "aria-label": placeholder, autocomplete: "off", enterkeyhint: "done" });
    if (inicial) inp.value = inicial;
    const enviar = () => aoEnviar(inp.value, inp);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); enviar(); } });
    return h("div", { class: "nova-lista" }, inp, h("button", { class: "btn btn-ghost", type: "button", text: rotulo, onclick: enviar }));
  }
  function formNovaLista(aoCriar, rotulo) {
    return formTexto(async (v, inp) => { const l = await criarLista(v); if (l) { inp.value = ""; aoCriar(l); } }, rotulo || "Criar", "Nome da lista (até " + MAX_LISTA + ")", "", MAX_LISTA);
  }
  let favPainel = null;
  function painelFav(x) {
    favPainel = { el: h("div", { class: "det-fav" }), x };
    pintaPainelFav();
    return favPainel.el;
  }
  function pintaPainelFav() {
    const { el, x } = favPainel;
    const st = S.fav.get(x.id) || new Set();
    const on = ehFav(x.id);
    const nomes = S.listas.filter((l) => st.has(l.id)).map((l) => l.nome);
    const btn = h("button", { class: "btn btn-ghost btn-sm fav-toggle", type: "button", "aria-pressed": String(on), "aria-haspopup": "dialog",
      onclick: (e) => { e.stopPropagation(); abrirPopFav(btn, x); } }, svg(ICO_CORACAO), on ? "SALVO" : "SALVAR");
    el.replaceChildren(h("div", { class: "sec-row" },
      h("div", null, h("h3", { class: "sec-h", text: "Favoritos" }), on ? h("p", { class: "muted fav-dica", text: nomes.length ? nomes.join(" · ") : "Em Todos" }) : null), btn));
    // a janelinha aberta passa a apontar para o botão novo
    if (popFav && popFav.x.id === x.id && !popFav.btn.isConnected) popFav.btn = btn;
  }

  function telaFavoritos() {
    S.vista = "favoritos"; document.title = "POOLSTACK AI — Favoritos";
    if (S.favLista == null) S.favLista = "todos";
    R = { chips: h("div", { class: "types", role: "group", "aria-label": "Listas" }), acoes: h("div", { class: "fav-acoes" }),
      lista: h("ul", { class: "rows" }), nova: h("div") };
    $app.replaceChildren(shell("favoritos", h("div", { class: "wrap page" },
      h("div", { class: "page-h" }, h("div", null, h("h1", { text: "Favoritos" }),
        h("p", { text: "Seus itens salvos, só seus. Tudo fica em Todos; organize em listas se quiser." }))),
      R.chips, R.acoes, R.nova, R.lista)));
    pintaFavoritos();
  }
  function pintaFavoritos() {
    if (S.vista !== "favoritos") return;
    const ids = [...S.fav.keys()].filter((id) => S.porId.has(id));
    const sem = ids.filter((id) => S.fav.get(id).has(0));
    const naLista = (lid) => ids.filter((id) => S.fav.get(id).has(lid));
    if (S.favLista === "sem" || (typeof S.favLista === "number" && !S.listas.some((l) => l.id === S.favLista))) S.favLista = "todos";
    const sel = (v) => () => { S.favLista = v; R.nova.replaceChildren(); pintaFavoritos(); };
    const chip = (v, rot, n) => h("button", { class: "chip", type: "button", "aria-pressed": String(S.favLista === v), onclick: sel(v) }, rot, h("b", { text: n }));
    R.chips.replaceChildren(chip("todos", "Todos", ids.length),
      ...S.listas.map((l) => chip(l.id, l.nome, naLista(l.id).length)),
      h("button", { class: "chip chip-add", type: "button", text: "+ Nova lista", onclick: () => {
        const f = formNovaLista((l) => { S.favLista = l.id; R.nova.replaceChildren(); pintaFavoritos(); toast("Lista criada: " + l.nome); });
        R.nova.replaceChildren(f); f.querySelector("input").focus(); } }));
    R.acoes.replaceChildren();
    if (typeof S.favLista === "number") {
      const l = S.listas.find((z) => z.id === S.favLista);
      const ren = h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Renomear", onclick: () => {
        const f = formTexto(async (v) => {
          const n = v.replace(/\s+/g, " ").trim();
          if (!n || n.length > MAX_LISTA) return toast("Nome de 1 a " + MAX_LISTA + " letras");
          const { error } = await S.sb.from("listas").update({ nome: n }).eq("id", l.id);
          if (error) return toast(error.code === "23505" ? "Você já tem uma lista com esse nome" : "Não foi possível renomear");
          l.nome = n; S.listas.sort((x, y) => x.nome.localeCompare(y.nome, "pt-BR", { sensitivity: "base" }));
          R.nova.replaceChildren(); pintaFavoritos();
        }, "Salvar", "Novo nome", l.nome, MAX_LISTA);
        R.nova.replaceChildren(f); const inp = f.querySelector("input"); inp.focus(); inp.select(); } });
      const apg = h("button", { class: "btn btn-danger btn-sm", type: "button", text: "Apagar lista", onclick: () => confirmar(apg, "Confirmar: apagar lista", async () => {
        const { error } = await S.sb.from("listas").delete().eq("id", l.id);
        if (error) return toast("Não foi possível apagar");
        await carregarFav(); S.favLista = "todos"; pintaFavoritos(); toast("Lista apagada. Os itens continuam em Todos."); }) });
      R.acoes.append(h("span", { class: "mono muted", text: l.nome }), ren, apg);
    }
    const alvo = S.favLista === "todos" ? ids : S.favLista === "sem" ? sem : naLista(S.favLista);
    const itens = alvo.map((id) => S.porId.get(id)).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }));
    R.lista.replaceChildren(...(itens.length ? itens.map(linhaItem) : [h("li", { class: "empty" }, mascote("mini"), h("b", { text: "Nada aqui ainda" }),
      ids.length || S.favLista === "todos" ? "Toque no coração de um item para salvar." : "Abra um item e marque esta lista.")]));
    // linhaItem leva ao catálogo ao abrir; aqui não precisa de ações extras
  }

  // ---------- catálogo ----------
  let R = {}; // referências da tela de catálogo
  function filtrados(sem) {
    const tokens = norm(S.f.q).split(/\s+/).filter(Boolean);
    return S.itens.filter((x) => x.publicado &&
      (sem === "tipo" || !S.f.tipo || x.tipo === S.f.tipo) &&
      (sem === "cat" || S.f.cat == null || x.categoria_id === S.f.cat) &&
      tokens.every((t) => x._b.includes(t)));
  }
  function ordenar(lista) {
    const q = norm(S.f.q).trim();
    const pts = (x) => !q ? 0 : x._n === q ? 4 : x._n.startsWith(q) ? 3 : x._n.includes(q) ? 2 : 1;
    const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" });
    return lista.sort((a, b) => (pts(b) - pts(a)) ||
      (S.f.ordem === "recentes" ? b.atualizado_em.localeCompare(a.atualizado_em) || porNome(a, b)
        : S.f.ordem === "id" ? a.id - b.id : porNome(a, b)));
  }

  function telaCatalogo() {
    S.vista = "catalogo"; document.title = "POOLSTACK AI — Catálogo";
    const busca = h("input", { id: "q", class: "input", type: "search", placeholder: "Buscar por nome, função, link…", autocomplete: "off", spellcheck: "false", enterkeyhint: "search", "aria-label": "Buscar no catálogo", value: S.f.q });
    busca.value = S.f.q;
    busca.addEventListener("input", debounce(() => { S.f.q = busca.value; S.limite = 60; pintar(); }, 90));
    R = { busca, tipos: h("div", { class: "types", role: "group", "aria-label": "Tipo" }),
      cats: h("ol"), recentes: h("section", { class: "recent", "aria-labelledby": "rec-h" }),
      titulo: h("h2", { id: "lista-h" }), total: h("span", { class: "mono muted" }), lista: h("ul", { class: "rows" }), mais: h("div", { class: "more" }) };
    const ordem = h("select", { class: "select", "aria-label": "Ordenar" },
      h("option", { value: "az", text: "A–Z" }), h("option", { value: "recentes", text: "Atualizados" }), h("option", { value: "id", text: "Nº de registro" }));
    ordem.value = S.f.ordem;
    ordem.addEventListener("change", () => { S.f.ordem = ordem.value; pintar(); });

    const total = S.itens.filter((x) => x.publicado).length;
    $app.replaceChildren(shell("catalogo", [
      h("section", { class: "head" }, h("div", { class: "wrap" },
        h("div", { class: "head-top" }, logoAnimada("gb-topo"),
          h("div", { class: "head-stats" }, h("div", null, h("b", { text: String(total) }), h("span", { text: "ferramentas" })), h("div", null, h("b", { text: String(S.cats.length) }), h("span", { text: "categorias" })))),
        h("div", { class: "head-row" },
          h("div", null, h("h1", { class: "tag-linha", "data-esticar": "84" }, "Explore. Conecte. ", h("em", { text: "Crie." })),
            h("p", { text: `${total} ferramentas de IA em ${S.cats.length} categorias, com link direto para cada projeto.` })),
          h("div", { class: "search" }, svg(ICO_LUPA), busca, h("kbd", { text: "/" }))),
        R.tipos)),
      h("div", { class: "wrap cat-layout" },
        h("aside", { class: "cats", "aria-label": "Categorias" }, h("h2", null, "Categorias", h("b", { class: "cats-n", text: String(S.cats.length) })), R.cats),
        h("div", null, R.recentes,
          h("section", { "aria-labelledby": "lista-h" },
            h("div", { class: "list-head" }, h("div", null, R.titulo, " ", R.total), ordem),
            R.lista, R.mais))),
    ]));
    ajustaTag();
    pintar();
  }

  function pintar() {
    if (S.vista !== "catalogo") return;
    // uma linha só: Todos + tipos (+ categorias no celular). Contagens respeitam os outros filtros.
    const baseT = filtrados("tipo");
    const contT = (t) => baseT.filter((x) => x.tipo === t).length;
    const baseC = filtrados("cat");
    const contC = new Map(); for (const x of baseC) contC.set(x.categoria_id, (contC.get(x.categoria_id) || 0) + 1);
    const nTodos = S.itens.filter((x) => x.publicado && norm(S.f.q).split(/\s+/).filter(Boolean).every((t) => x._b.includes(t))).length;
    const muda = (fn) => { fn(); S.limite = 60; pintar(); };
    R.tipos.replaceChildren(
      h("button", { class: "chip", type: "button", "aria-pressed": String(!S.f.tipo && S.f.cat == null),
        onclick: () => muda(() => { S.f.tipo = ""; S.f.cat = null; }) }, "Todos", h("b", { text: nTodos })),
      ...TIPOS.map(([t, rot]) => h("button", { class: "chip", type: "button", "aria-pressed": String(S.f.tipo === t),
        onclick: () => muda(() => { S.f.tipo = S.f.tipo === t ? "" : t; }) }, rot, h("b", { text: contT(t) }))),
      h("span", { class: "chip-sep", "aria-hidden": "true" }),
      ...S.cats.map((c) => h("button", { class: "chip chip-cat", type: "button", "aria-pressed": String(S.f.cat === c.id),
        onclick: () => muda(() => { S.f.cat = S.f.cat === c.id ? null : c.id; }) }, c.nome, h("b", { text: contC.get(c.id) || 0 }))));
    // categorias na lateral (computador)
    const botaoCat = (id, nome, n, i) => h("li", null, h("button", { type: "button", "aria-pressed": String(S.f.cat === id),
      onclick: () => { S.f.cat = S.f.cat === id ? null : id; S.limite = 60; pintar(); window.scrollTo({ top: Math.min(window.scrollY, R.lista.offsetTop - 200) }); } },
      h("span", { class: "ci" }, svg(ICO_CAT[id] || ICO_CAT_PADRAO)), h("span", { class: "cn", text: nome }), h("span", { class: "cc", text: n })));
    R.cats.replaceChildren(...S.cats.map((c, i) => botaoCat(c.id, c.nome, contC.get(c.id) || 0, pad(i + 1, 2))));
    // recentes só na visão sem filtro
    const semFiltro = !S.f.q && !S.f.tipo && S.f.cat == null;
    R.recentes.hidden = !semFiltro;
    if (semFiltro) {
      const vistos = new Set(), ult = [];
      for (const a of S.atual) {
        const it = a.item_id ? S.porId.get(a.item_id) : null;
        if (!it || !it.imagem_url || vistos.has(it.id)) continue;
        vistos.add(it.id); ult.push(a); if (ult.length === 6) break;
      }
      R.recentes.replaceChildren(
        h("div", { class: "list-head", style: { borderBottom: "0" } }, h("h2", { id: "rec-h", text: "Novidades" }), h("a", { class: "btn btn-quiet btn-sm", href: "#/recentes", text: "Ver tudo" })),
        ult.length ? h("div", { class: "recent-row" }, ult.map(cartaoRecente)) : h("p", { class: "muted", text: "Nenhuma atualização ainda." }));
    }
    // lista
    const lista = ordenar(filtrados());
    const nomeCat = S.f.cat != null ? S.cats.find((c) => c.id === S.f.cat)?.nome : null;
    R.titulo.textContent = S.f.q ? `Resultados para “${S.f.q.trim()}”` : nomeCat || (S.f.tipo ? (TIPOS.find((t) => t[0] === S.f.tipo) || [0, S.f.tipo])[1] : "Todo o catálogo");
    R.total.textContent = lista.length + (lista.length === 1 ? " item" : " itens");
    if (!lista.length) {
      R.lista.replaceChildren(h("li", { class: "empty" }, h("b", { text: "Nada encontrado" }), "Tente outra palavra ou limpe os filtros.",
        h("div", { class: "more" }, h("button", { class: "btn btn-ghost", type: "button", text: "Limpar filtros",
          onclick: () => { S.f = { ...S.f, q: "", tipo: "", cat: null }; R.busca.value = ""; pintar(); } }))));
      R.mais.replaceChildren(); return;
    }
    R.lista.replaceChildren(...lista.slice(0, S.limite).map(linhaItem));
    R.mais.replaceChildren(lista.length > S.limite
      ? h("button", { class: "btn btn-ghost", type: "button", text: `Mostrar mais ${Math.min(60, lista.length - S.limite)} de ${lista.length - S.limite}`,
        onclick: () => { S.limite += 60; pintar(); } }) : "");
  }

  // ---------- avaliação (estrela) ----------
  const SAUDE = { boa: "bem avaliado", atencao: "atenção", ruim: "evite / problemático", sem: "sem avaliação" };
  const ehHF = (u) => /^https?:\/\/(www\.)?huggingface\.co\/[^/]+\/[^/?#]+/i.test(u || "");
  const ehGitHub = (u) => /^https?:\/\/(www\.)?github\.com\/[^/]+\/[^/?#]+/i.test(u || "");
  function avalDe(x) {
    const v = S.aval?.get(x.id) || {};
    const s = v.manual || v.saude;
    if (!s && v.estrelas == null) return { s: "sem", estrelas: null, foraGh: !ehGitHub(x.url), nota: v.nota };
    return { ...v, s: s || "boa" };
  }
  function fmtEstrelas(n) {
    if (n == null) return "–";
    if (n < 1000) return String(n);
    if (n < 1e6) { const k = n / 1000; return (k < 100 ? k.toFixed(1).replace(".", ",").replace(",0", "") : Math.round(k)) + " mil"; }
    return (n / 1e6).toFixed(1).replace(".", ",").replace(",0", "") + " mi";
  }
  function estrela(x, grande) {
    const v = avalDe(x); if (!v) return null;
    // fora do GitHub não há estrelas para contar: mostra o que é o link
    if (v.s === "sem" && v.foraGh) {
      const t = x.url ? "Site" : (x.arquivo_local || x.arquivo_path) ? "Arquivo" : "Site";
      const dica = x.url ? "Projeto fora do GitHub (sem contagem de estrelas)" : "Arquivo guardado no catálogo (sem contagem de estrelas)";
      return h("span", { class: "estrela fora" + (grande ? " g" : ""), title: dica, "aria-label": dica }, h("span", { text: t }));
    }
    const dica = "Avaliação: " + SAUDE[v.s] + (v.estrelas != null ? " · " + v.estrelas.toLocaleString("pt-BR") + (ehHF(x.url) ? " curtidas no Hugging Face" : " estrelas no GitHub") : "") + (v.decolando ? " · decolando" : "");
    return h("span", { class: "estrela" + (grande ? " g" : ""), "data-s": v.s, title: dica, "aria-label": dica },
      h("span", { class: "est-i", "aria-hidden": "true", text: "★" }),
      h("span", { text: v.existe === false ? "fora do ar" : v.estrelas != null ? fmtEstrelas(v.estrelas) : ({ boa: "ok", atencao: "atenção", ruim: "ruim", sem: "–" })[v.s] }),
      v.decolando ? h("span", { class: "est-r", "aria-hidden": "true", text: "🚀" }) : null);
  }
  function blocoAvaliacao(x) {
    const v = avalDe(x); if (!v) return null;
    if (v.s === "sem") return h("div", { class: "aval", "data-s": "sem" }, h("div", { class: "aval-l" },
      v.foraGh ? "Projeto fora do GitHub: não tem contagem de estrelas. O admin pode dar a nota em Editar → Avaliação."
               : "Aguardando a primeira conferência no GitHub (acontece sozinha em poucos minutos)."));
    const motivo = v.manual ? (v.nota || "avaliação do admin") : v.existe === false ? "o link do projeto saiu do ar (repositório apagado ou fechado)" : (v.motivo || "");
    return h("div", { class: "aval", "data-s": v.s },
      h("div", { class: "aval-l" }, h("b", { text: SAUDE[v.s] }), motivo ? " — " + motivo : ""),
      v.decolando ? h("div", { class: "aval-l dec", text: "🚀 Decolando: +" + (v.ganho7 || 0).toLocaleString("pt-BR") + " estrelas por semana" }) : null,
      (!v.manual && v.nota) ? h("div", { class: "aval-l", text: v.nota }) : null,
      v.existe === false ? h("div", { class: "aval-l", text: "Mantido no catálogo para referência. Se achar um link novo confiável, avise o admin." }) : null,
      v.conferido_em ? h("div", { class: "aval-l muted", text: "Números do GitHub conferidos " + quando(v.conferido_em) }) : null);
  }

  // capa do item à esquerda da linha; sem capa leve (ou se falhar), mostra o ícone do criador no lugar
  // miniaturas estáticas já recortadas (capas/mini/<id>.webp) dos banners pesados/animados
  const MINIS = new Set([4,11,44,45,65,69,71,79,87,89,94,99,100,104,109,113,114,120,122,129,141,150,158,161,165,167,186,193,194,197,198,199,201,207,212,214,228,234,237,247,250,251,252,259,260,261,271,273,276,277,282,286,291,293,295,297,303,315,318,328,333,340,341,342,343,344,345,346,348,351,354,355,364,366,369,375,376,377,378,387,388,403,409,413,415,418,425,429,432,435,438,440,444,445,446,447,448,453,463,466,471]);
  function miniatura(x) {
    const box = h("span", { class: "thumb", "aria-hidden": "true" });
    const semCapa = () => { box.replaceChildren(icone(x)); box.classList.add("thumb-ico"); };
    const src = urlSegura(x.imagem_url);
    const ok = src && /^https:/.test(src);
    const comImg = (u, falha) => { const img = h("img", { src: u, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
      img.addEventListener("error", falha, { once: true }); box.replaceChildren(img); };
    // congela um quadro do banner num canvas (GIF não fica animado na lista)
    const congelado = () => {
      if (!ok) return semCapa();
      const cv = h("canvas", { width: "320", height: "180" }); const im = new Image();
      im.referrerPolicy = "no-referrer"; im.decoding = "async";
      im.onload = () => { try { const c = cv.getContext("2d"), r = Math.max(320 / im.naturalWidth, 180 / im.naturalHeight);
        const w = im.naturalWidth * r, hh = im.naturalHeight * r; c.drawImage(im, (320 - w) / 2, (180 - hh) / 2, w, hh); box.replaceChildren(cv); } catch { semCapa(); } };
      im.onerror = semCapa;
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); im.src = src; } }, { rootMargin: "300px" });
      io.observe(box);
    };
    if (x.imagem_leve && ok) comImg(src, semCapa);
    else if (MINIS.has(x.id)) comImg("capas/mini/" + x.id + ".webp", congelado);
    else if (ok) congelado();
    else semCapa();
    return box;
  }
  function linhaItem(x) {
    const host = x.url ? hostDe(x.url) : (x.arquivo_local ? "arquivo: " + x.arquivo_local : "");
    return h("li", { class: "has-fav" }, botaoFav(x, "na-linha"), h("button", { class: "row", type: "button", onclick: () => go("/item/" + x.id), "aria-label": x.nome + ", " + x.tipo },
      miniatura(x),
      h("div", { style: { minWidth: "0" } },
        h("div", { class: "n" }, h("span", { text: x.nome }), (() => { const e = estrela(x); if (e) e.classList.add("so-cel"); return e; })()),
        h("div", { class: "d" + (x.gancho ? " gancho" : ""), text: x.gancho || x.descricao || x.subcategoria || x.cat })),
      h("div", { class: "side" }, estrela(x) || h("span"), h("span", { class: "tag", "data-t": x.tipo, text: x.tipo }))));
  }

  // Card só com a arte do item e o selo (novo / atualizado) em cima.
  function cartaoRecente(a) {
    const it = S.porId.get(a.item_id);
    const selo = h("span", { class: "badge " + a.tipo, text: a.tipo === "nota" ? "aviso" : a.tipo });
    const card = h("button", { class: "rcard", type: "button", title: it.nome, "aria-label": it.nome + " — " + (a.tipo === "novo" ? "novo" : "atualizado"),
      onclick: () => go("/item/" + it.id) });
    const src = urlSegura(it.imagem_url);
    if (src) {
      const img = h("img", { src, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
      img.addEventListener("error", () => { img.remove(); card.classList.add("sem-img"); }, { once: true });
      card.append(img);
    } else card.classList.add("sem-img");
    const est = estrela(it); if (est) est.classList.add("no-card");
    card.append(h("span", { class: "rnome", text: it.nome }), selo, est || "");
    return card;
  }

  // ---------- painel lateral ----------
  let D = null; // { scrim, drawer, volta }
  function abrirPainel(titulo, corpo, aoFechar) {
    fecharDrawer(true);
    const volta = document.activeElement;
    const fechar = h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Fechar", onclick: () => (aoFechar ? aoFechar() : fecharDrawer()) });
    const scrim = h("div", { class: "scrim", onclick: () => (aoFechar ? aoFechar() : fecharDrawer()) });
    const drawer = h("aside", { class: "drawer", role: "dialog", "aria-modal": "true", "aria-label": titulo },
      h("div", { class: "drawer-top" }, h("span", { class: "mono muted", text: titulo }), fechar),
      h("div", { class: "drawer-body" }, corpo));
    document.body.append(scrim, drawer);
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => { scrim.classList.add("on"); drawer.classList.add("on"); });
    fechar.focus({ preventScroll: true });
    D = { scrim, drawer, volta, aoFechar };
  }
  function fecharDrawer(silencioso) {
    fecharPopFav();
    if (!D) return;
    const { scrim, drawer, volta } = D; D = null;
    scrim.classList.remove("on"); drawer.classList.remove("on");
    setTimeout(() => { scrim.remove(); drawer.remove(); }, 260);
    document.body.style.overflow = "";
    if (!silencioso && /^#\/item\//.test(location.hash)) history.replaceState(null, "", "#/");
    if (S.vista === "catalogo") document.title = "POOLSTACK AI — Catálogo";
    if (volta && document.contains(volta)) volta.focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && D) { D.aoFechar ? D.aoFechar() : fecharDrawer(); }
    if (e.key === "/" && S.vista === "catalogo" && !D && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); R.busca?.focus(); }
    if (e.key === "Tab" && D) { // mantém o foco dentro do painel
      const f = [...D.drawer.querySelectorAll("a[href],button:not([disabled]),input,select,textarea")].filter((x) => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ---------- galeria de imagens do projeto (vem do README no GitHub): carrossel só para ver ----------
  function figuraGaleria(src) {
    const u = urlSegura(src);
    if (!u || !/^https:/.test(u)) return null;
    const img = h("img", { src: u, alt: "Imagem do projeto", loading: "lazy", decoding: "async", draggable: "false", referrerpolicy: "no-referrer" });
    const f = h("div", { class: "gal-it" }, img);
    img.addEventListener("error", () => f.remove(), { once: true });
    img.addEventListener("load", () => { if (img.naturalWidth < 120 || img.naturalHeight < 80) f.remove(); }, { once: true });
    return f;
  }
  function galeriaDe(x) {
    const todas = Array.isArray(x.galeria) ? x.galeria.filter(Boolean) : [];
    const figs = todas.map(figuraGaleria).filter(Boolean);
    const tira = figs.length ? h("div", { class: "gal", role: "group", "aria-label": "Imagens do projeto" }, figs) : null;
    const txt = x.descricao || "Sem descrição ainda. Abra o projeto para ver detalhes.";
    const blocos = txt.split(/\n{2,}/).filter((t) => t.trim()).map((t) => h("p", { class: "det-p", text: t }));
    return { tira, blocos };
  }

  // banner do projeto em cima; depois de 5 s vai passando pelas fotos do projeto, em loop
  function capaRotativa(x) {
    // mesma imagem com endereço diferente (main/HEAD/master, ?v=) conta uma vez; fotos de perfil do GitHub ficam de fora
    const chave = (u) => u.replace(/\/(HEAD|main|master)\//, "/@/").replace(/[?#].*$/, "");
    const vistos = new Set(), fontes = [];
    [x.imagem_url, ...(Array.isArray(x.galeria) ? x.galeria : [])].forEach((s) => {
      const u = s && urlSegura(s); if (!u || !/^https:/.test(u) || /^https:\/\/github\.com\/[^/]+\.png/.test(u)) return;
      const k = chave(u); if (vistos.has(k)) return; vistos.add(k); fontes.push(u); });
    if (!fontes.length) return null;
    const palco = h("div", { class: "det-capa rot" });
    const pontos = h("div", { class: "rot-pontos", role: "group", "aria-label": "Imagens do projeto" });
    const fig = h("figure", { class: "det-fig" }, palco, pontos);
    const slides = []; let atual = 0, timer = null;
    const mostra = (i) => { if (!slides.length) return; atual = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("on", k === atual));
      [...pontos.children].forEach((p, k) => p.setAttribute("aria-current", String(k === atual))); };
    const pintaPontos = () => { pontos.replaceChildren(...slides.map((_, k) => h("button", { type: "button", "aria-label": "Imagem " + (k + 1),
      onclick: () => { mostra(k); inicia(); } }))); pontos.hidden = slides.length < 2; mostra(atual); };
    const tira = (img) => { const i = slides.indexOf(img); if (i < 0) return; slides.splice(i, 1); img.remove();
      if (i < atual || atual >= slides.length) atual = Math.max(0, atual - 1);
      if (!slides.length) { clearInterval(timer); fig.remove(); return; } pintaPontos(); };
    fontes.forEach((u, i) => {
      const img = h("img", { src: u, alt: i ? "Imagem do projeto" : "", decoding: "async", referrerpolicy: "no-referrer", draggable: "false" });
      img.addEventListener("error", () => tira(img), { once: true });
      img.addEventListener("load", () => { if (i && (img.naturalWidth < 200 || img.naturalHeight < 120)) tira(img); }, { once: true });
      slides.push(img); palco.append(img);
    });
    const inicia = () => { clearInterval(timer); if (slides.length < 2) return;
      timer = setInterval(() => { if (!palco.isConnected) return clearInterval(timer); if (!document.hidden) mostra(atual + 1); }, 5000); };
    // arrastar para o lado no celular
    let x0 = null;
    palco.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    palco.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { mostra(atual + (dx < 0 ? 1 : -1)); inicia(); } });
    pintaPontos(); inicia();
    return fig;
  }
  function abrirItem(id) {
    const x = S.porId.get(id);
    if (!x || (!x.publicado && !ehAdmin())) { history.replaceState(null, "", "#/"); return toast("Item não encontrado"); }
    if (D && D.itemId === id) return;
    const url = urlSegura(x.url);
    const fig = capaRotativa(x);
    const gal = galeriaDe(x);
    const rep = blocoReporte(x);
    const corpo = h("article", null,
      fig,
      h("div", { class: "det-h" }, icone(x, true), h("h2", { text: x.nome })),
      x.gancho ? h("p", { class: "det-gancho", text: x.gancho }) : null,
      h("div", { class: "det-tags" }, h("span", { class: "tag", "data-t": x.tipo, text: x.tipo }), h("span", { class: "tag", text: x.cat }),
        x.subcategoria ? h("span", { class: "tag", text: x.subcategoria }) : null, !x.publicado ? h("span", { class: "tag", text: "oculto" }) : null),
      painelFav(x),
      h("div", { class: "det-aval" },
        h("div", { class: "sec-row" }, h("h3", { class: "sec-h", text: "Avaliação" }), estrela(x, true)),
        blocoAvaliacao(x)),
      gal.blocos,
      x.observacoes ? h("div", { class: "det-notes" }, h("h3", { class: "sec-h", text: "Observações" }), h("p", null, comLinks(x.observacoes))) : null,
      ...(S.arqs || []).filter((q) => q.item_id === x.id).map((q) => {
        const b = h("button", { class: "btn btn-primary", type: "button", text: "Baixar" + (q.versao ? " " + q.versao : "") + (q.tamanho_mb ? " (" + (q.tamanho_mb >= 1024 ? (q.tamanho_mb / 1024).toFixed(1).replace(".", ",") + " GB" : Math.round(q.tamanho_mb) + " MB") + ")" : ""), onclick: () => baixarProtegido(q, b) });
        return h("div", { class: "det-notes" }, h("h3", { class: "sec-h", text: "Download" }), h("p", { text: q.nome }),
          h("div", { class: "det-actions", style: { marginTop: "12px" } }, b),
          h("p", { class: "muted", style: { fontSize: "13px" }, text: "Só para membros logados. O link é temporário (5 minutos) e o download fica registrado na sua conta." }));
      }),
      (x.arquivo_local || x.arquivo_path) ? (() => {
        const nome = x.arquivo_path ? x.arquivo_path.split("/").pop() : x.arquivo_local;
        const b = x.arquivo_path ? h("button", { class: "btn btn-primary", type: "button", text: "Baixar " + (nome.split(".").pop() || "").toUpperCase(), onclick: () => baixar(x.arquivo_path, nome, b) }) : null;
        return h("div", { class: "det-notes" }, h("h3", { class: "sec-h", text: "Arquivo" }), h("p", { text: nome }),
          b ? h("div", { class: "det-actions", style: { marginTop: "12px" } }, b)
            : (ehAdmin() ? h("p", { class: "muted", style: { fontSize: "13px" }, text: "Arquivo ainda não enviado. Use Editar → Arquivo para download." }) : null));
      })() : null,
      url ? h("div", { class: "det-url", text: url }) : null,
      h("div", { class: "det-actions" },
        url ? h("a", { class: "btn btn-primary", href: url, target: "_blank", rel: "noopener noreferrer", text: "Abrir projeto ↗" }) : null,
        url ? h("button", { class: "btn btn-ghost", type: "button", text: "Copiar link", onclick: () => copiar(url) }) : null,
        h("button", { class: "btn btn-ghost", type: "button", text: "Copiar link do POOLSTACK", onclick: () => copiar(SITE.replace(/\/$/, "") + "/item/" + x.id) }),
        ehAdmin() ? h("button", { class: "btn btn-ghost", type: "button", text: "Editar", onclick: () => editorItem(x.id) }) : null,
        rep.abrir),
      rep.caixa,
      h("div", { class: "det-meta" }, h("span", { text: "Registro nº " + pad(x.id) }), h("span", { text: "Atualizado " + quando(x.atualizado_em) })));
    abrirPainel("Ferramenta", corpo, () => { fecharDrawer(); });
    D.itemId = id;
    document.title = "POOLSTACK AI — " + x.nome;
  }

  // ---------- reportar erro ----------
  function blocoReporte(x) {
    const caixa = h("div", { class: "rep-box", hidden: true });
    const abrir = h("button", { class: "btn btn-ghost btn-rep", type: "button" }, h("span", { class: "rep-flag", "aria-hidden": "true", text: "⚑" }), " Reportar erro");
    const txt = h("textarea", { class: "input", rows: "4", maxlength: "1000", placeholder: "O que está errado? Ex.: link quebrado, descrição incorreta, projeto abandonado…", "aria-label": "Explique o erro" });
    const cont = h("span", { class: "mono muted", text: "0/1000" });
    const err = h("p", { class: "err", role: "alert" });
    const enviar = h("button", { class: "btn btn-primary btn-sm", type: "button", text: "Enviar" });
    const cancelar = h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Cancelar" });
    txt.addEventListener("input", () => { cont.textContent = txt.value.length + "/1000"; err.textContent = ""; });
    abrir.addEventListener("click", () => { caixa.hidden = !caixa.hidden; abrir.hidden = !caixa.hidden ? true : false; if (!caixa.hidden) txt.focus(); });
    cancelar.addEventListener("click", () => { caixa.hidden = true; abrir.hidden = false; err.textContent = ""; });
    enviar.addEventListener("click", async () => {
      const m = txt.value.trim();
      if (m.length < 5) { err.textContent = "Explique o erro com pelo menos 5 letras."; return; }
      enviar.disabled = true; enviar.textContent = "Enviando…";
      const { error } = await S.sb.from("reportes").insert({ item_id: x.id, mensagem: m });
      enviar.disabled = false; enviar.textContent = "Enviar";
      if (error) { err.textContent = /Muitos reportes/.test(error.message) ? "Muitos reportes em pouco tempo. Tente mais tarde." : "Não foi possível enviar agora. Tente de novo."; return; }
      txt.value = ""; cont.textContent = "0/1000"; caixa.hidden = true; abrir.hidden = false;
      toast("Reporte enviado. A resposta chega no sininho 🔔 aqui no topo."); carregarNotifs();
    });
    caixa.append(h("p", { class: "muted", style: { margin: "0 0 8px", fontSize: "13.5px" }, text: "Descreva o erro. O suporte responde aqui no site: você vê o aviso no sininho do topo." }),
      txt, h("div", { class: "rep-acts" }, cont, h("div", { class: "acts" }, cancelar, enviar)), err);
    return { abrir, caixa: h("div", { class: "det-rep" }, caixa) };
  }

  // ---------- recentes ----------
  function telaRecentes() {
    S.vista = "recentes"; document.title = "POOLSTACK AI — Recentes";
    const vistosR = new Set();
    const linhas = S.atual.filter((a) => { if (!a.item_id) return true; const k = String(a.item_id); if (vistosR.has(k)) return false; vistosR.add(k); return true; }).map((a) => {
      const it = a.item_id ? S.porId.get(a.item_id) : null;
      const abrir = it ? () => go("/item/" + it.id) : null;
      const mini = it && it.imagem_url ? capa(it, "tlcapa") : null;
      if (mini) { mini.setAttribute("role", "button"); mini.setAttribute("tabindex", "-1"); mini.addEventListener("click", abrir); }
      return h("li", { class: "tl" + (mini ? " com-capa" : "") }, h("time", { class: "tl-q", datetime: a.em, text: quando(a.em) }),
        h("span", { class: "tl-b" }, h("span", { class: "badge " + a.tipo, text: a.tipo === "nota" ? "aviso" : a.tipo })),
        it ? h("button", { class: "t tl-t", type: "button", text: it.nome, onclick: abrir }) : h("div", { class: "t tl-t", text: a.titulo }),
        h("div", { class: "x tl-x", text: it ? (it.descricao || it.cat) : (a.texto || "") }),
        mini);
    });
    $app.replaceChildren(shell("recentes", h("div", { class: "wrap page" },
      h("div", { class: "page-h" }, h("div", null, h("h1", { text: "Recentes" }), h("p", { text: "Tudo o que entrou ou mudou no catálogo, do mais novo para o mais antigo." }))),
      linhas.length ? h("ol", { class: "timeline" }, linhas) : h("p", { class: "empty", text: "Nenhuma atualização ainda." }))));
  }

  // ---------- conversa de suporte (reporte) ----------
  function telaMensagem(id) {
    S.vista = "mensagem"; document.title = "POOLSTACK AI — Mensagens";
    const adm = ehAdmin();
    const topo = h("div", { class: "page-h" }), chat = h("div", { class: "chat", "aria-live": "polite" });
    const txt = h("textarea", { class: "input", rows: "3", maxlength: "1000", placeholder: adm ? "Escreva a resposta…" : "Escreva sua mensagem…", "aria-label": "Mensagem" });
    const err = h("p", { class: "err", role: "alert" });
    const enviar = h("button", { class: "btn btn-primary", type: "button", text: "Enviar" });
    let ultimo = -1, cur = null;
    txt.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); enviar.click(); } });
    $app.replaceChildren(shell("mensagem", h("div", { class: "wrap page chat-page" }, topo, chat,
      h("div", { class: "chat-form" }, txt, err, h("div", { class: "rep-acts" }, h("span", { class: "mono muted", text: "Ctrl+Enter envia" }), enviar)))));
    async function carregar(forcarRolar) {
      const [r, m] = await Promise.all([
        S.sb.from("reportes").select("id,item_id,item_nome,apelido,email,mensagem,criado_em,resolvido").eq("id", id).maybeSingle(),
        S.sb.from("reportes_msgs").select("id,de_admin,texto,criado_em").eq("reporte_id", id).order("criado_em", { ascending: true }).limit(500)]);
      if (!r.data) { topo.replaceChildren(h("div", null, h("h1", { text: "Conversa não encontrada" }), h("p", { text: "Ela não existe ou você não tem acesso." }))); chat.replaceChildren(); return; }
      cur = r.data; const lst = m.data || [];
      const resolve = adm ? h("button", { class: "btn btn-ghost btn-sm", type: "button", text: cur.resolvido ? "Reabrir" : "Marcar como resolvido", onclick: async () => {
        const { error } = await S.sb.from("reportes").update({ resolvido: !cur.resolvido, resolvido_em: cur.resolvido ? null : new Date().toISOString() }).eq("id", id);
        toast(error ? "Não foi possível atualizar" : (cur.resolvido ? "Conversa reaberta" : "Marcada como resolvida")); await carregar(); carregarNotifs(); } }) : null;
      topo.replaceChildren(h("div", null,
        h("h1", { text: "Erro em " + (cur.item_nome || "uma ferramenta") }),
        h("p", null, cur.item_id ? h("a", { href: "#/item/" + cur.item_id, text: "Abrir a ferramenta nº " + pad(cur.item_id) }) : "",
          adm ? "  ·  @" + (cur.apelido || "?") + " · " + (cur.email || "") : "  ·  Conversa com o suporte",
          cur.resolvido ? "  ·  resolvido" : "")), ...(resolve ? [resolve] : []));
      const todas = [{ de_admin: false, texto: cur.mensagem, criado_em: cur.criado_em }, ...lst];
      chat.replaceChildren(...todas.map((x) => {
        const meu = x.de_admin === adm;
        return h("div", { class: "bolha " + (meu ? "eu" : "outro") },
          h("div", { class: "bolha-q", text: (x.de_admin ? "Suporte" : (adm ? "@" + (cur.apelido || "?") : "Você")) + " · " + quando(x.criado_em) }),
          h("div", { class: "bolha-t", text: x.texto }));
      }));
      if (todas.length !== ultimo || forcarRolar) { const novo = ultimo !== -1; ultimo = todas.length; await S.sb.rpc("reporte_visto", { p_id: id }); carregarNotifs();
        if (novo || forcarRolar) chat.lastElementChild?.scrollIntoView({ block: "end", behavior: "smooth" }); }
    }
    enviar.addEventListener("click", async () => {
      const t = txt.value.trim();
      if (!t) { err.textContent = "Escreva uma mensagem."; return; }
      enviar.disabled = true; err.textContent = "";
      const { error } = await S.sb.from("reportes_msgs").insert({ reporte_id: id, texto: t });
      enviar.disabled = false;
      if (error) { err.textContent = /Muitas mensagens/.test(error.message) ? "Muitas mensagens em pouco tempo. Tente mais tarde." : "Não foi possível enviar agora. Tente de novo."; return; }
      txt.value = ""; await carregar(true);
    });
    txt.addEventListener("input", () => { err.textContent = ""; });
    carregar(false);
    const tm = setInterval(() => { if (S.vista !== "mensagem" || !chat.isConnected) clearInterval(tm); else carregar(false); }, 5000);
  }

  // ---------- conta ----------
  function telaConta() {
    S.vista = "conta"; document.title = "POOLSTACK AI — Conta";
    const nova = campoSenha("nova", "Senha nova", { auto: "new-password", medidor: true, dica: "Mínimo de 10 caracteres, com letras e números." });
    const conf = campoSenha("conf", "Repita a senha nova", { auto: "new-password" });
    const err = h("p", { class: "err", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Trocar senha" });
    const p = S.perfil;
    $app.replaceChildren(shell("conta", h("div", { class: "wrap page" },
      h("div", { class: "page-h" }, h("div", null, h("h1", { text: "@" + p.apelido }), h("p", { text: p.email + " · " + (p.papel === "admin" ? "administrador" : "membro") + " · desde " + fmtData.format(new Date(p.criado_em)) }))),
      ehAdmin() ? h("div", { class: "card admin-card" }, h("div", null, h("h3", { text: "Administração" }),
        h("p", { class: "muted", style: { margin: "0", fontSize: "14px" }, text: "Ferramentas, convites, membros, avisos e limites. Só você vê esta área." })),
        h("a", { class: "btn btn-primary", href: "#/admin" + (S.pendentes ? "/membros" : ""), "data-admin-link": "" }, "Abrir painel",
          h("span", { class: "nbadge", "data-pendentes": "", hidden: !S.pendentes, "aria-label": S.pendentes + " cadastros aguardando aprovação", text: S.pendentes || "" }))) : null,
      h("div", { class: "grid2", style: { marginTop: "28px" } },
        h("form", { class: "card form", novalidate: true, onsubmit: async (e) => {
          e.preventDefault(); err.textContent = "";
          const s = nova.input.value;
          const prob = problemaSenha(s, p.apelido); if (prob) { err.textContent = prob; return; }
          if (s !== conf.input.value) { err.textContent = "As senhas novas não são iguais."; return; }
          btn.disabled = true;
          const r2 = await S.sb.auth.updateUser({ password: s });
          btn.disabled = false;
          if (r2.error) { err.textContent = /same|different/i.test(r2.error.message) ? "Use uma senha diferente da atual." : r2.error.message; return; }
          nova.input.value = conf.input.value = ""; toast("Senha trocada");
        } }, h("h3", { text: "Trocar senha" }), nova.label, conf.label, err, h("div", { class: "form-actions" }, btn)),
        h("div", { class: "card" }, h("h3", { text: "Sessão" }),
          h("p", { class: "muted", style: { marginTop: "0", fontSize: "14px" }, text: "Sua conta pode ficar conectada em no máximo 2 aparelhos (ex.: PC e celular). Ao entrar num terceiro, o mais antigo é desconectado." }),
          h("div", { class: "form-actions" },
            h("button", { class: "btn btn-ghost", type: "button", text: "Sair", onclick: () => S.sb.auth.signOut() }),
            h("button", { class: "btn btn-danger", type: "button", text: "Sair de todos os aparelhos", onclick: () => S.sb.auth.signOut({ scope: "global" }) })))))));
  }

  // ---------- admin ----------
  const ABAS = [["ferramentas", "Ferramentas"], ["convites", "Convites"], ["membros", "Membros"], ["novidades", "Avisos"], ["categorias", "Categorias"], ["limites", "Limites"], ["reportes", "Reportes"]];
  function telaAdmin(aba, extra) {
    if (!ABAS.some((a) => a[0] === aba)) aba = "ferramentas";
    S.vista = "admin"; document.title = "POOLSTACK AI — Admin";
    const corpo = h("div");
    $app.replaceChildren(shell("admin", h("div", { class: "wrap page" },
      h("div", { class: "page-h" }, h("div", null, h("h1", { text: "Administração" }), h("p", { text: "Ferramentas, convites e membros. Só você vê esta área." }))),
      h("div", { class: "tabs", role: "tablist" }, ABAS.map(([id, rot]) =>
        h("button", { role: "tab", type: "button", "aria-selected": String(id === aba), onclick: () => go("/admin/" + id) },
          rot, id === "membros" ? h("span", { "data-pend-tab": "", class: "pend-tab", text: S.pendentes ? " (" + S.pendentes + ")" : "" }) : null, id === "reportes" ? h("span", { "data-rep-tab": "", class: "pend-tab" }) : null))),
      corpo)));
    S.sb.from("reportes").select("id", { count: "exact", head: true }).eq("resolvido", false).then(({ count }) => {
      const t = document.querySelector("[data-rep-tab]"); if (t && count) t.textContent = " (" + count + ")"; });
    ({ ferramentas: abaFerramentas, convites: abaConvites, membros: abaMembros, novidades: abaAvisos, categorias: abaCategorias, limites: abaLimites, reportes: abaReportes })[aba](corpo, extra);
  }
  function confirmar(btn, rotulo, acao) {
    if (btn.dataset.arm === "1") { btn.dataset.arm = ""; return acao(); }
    const antes = btn.textContent; btn.dataset.arm = "1"; btn.textContent = rotulo;
    setTimeout(() => { if (btn.dataset.arm === "1") { btn.dataset.arm = ""; btn.textContent = antes; } }, 4000);
  }
  async function recarregar() { S.carregado = false; S.adminItens = null; await carregarDados(); }

  // Reportes
  function abaReportes(el, destaque) {
    const lista = h("div");
    el.replaceChildren(h("p", { class: "muted", style: { marginTop: "0", fontSize: "14px" }, text: "Erros enviados pelos membros. Responda pelo e-mail e marque como resolvido." }), lista);
    async function carregar() {
      const { data, error } = await S.sb.from("reportes").select("id,criado_em,item_id,item_nome,apelido,email,mensagem").eq("resolvido", false).order("criado_em", { ascending: false }).limit(100);
      if (error) { lista.replaceChildren(h("p", { class: "err", text: "Não foi possível carregar os reportes." })); return; }
      if (!data.length) { lista.replaceChildren(h("p", { class: "empty", text: "Nenhum reporte pendente." })); return; }
      lista.replaceChildren(h("div", { class: "card pend-card" }, h("h3", { text: data.length === 1 ? "1 reporte pendente" : data.length + " reportes pendentes" }),
        h("ul", { class: "pend-list" }, data.map((r) => {
          const ok = h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Resolvido", onclick: async () => {
            ok.disabled = true; const { error: e } = await S.sb.from("reportes").update({ resolvido: true, resolvido_em: new Date().toISOString() }).eq("id", r.id);
            toast(e ? "Não foi possível atualizar" : "Marcado como resolvido"); await carregar(); const t = document.querySelector("[data-rep-tab]"); if (t) t.textContent = ""; carregarNotifs(); } });
          const assunto = "POOLSTACK AI — sobre o seu reporte" + (r.item_nome ? " (" + r.item_nome + ")" : "");
          const corpo = "Olá, " + (r.apelido || "") + "!\n\nSobre o seu reporte:\n\"" + r.mensagem + "\"\n\n";
          const mail = "mailto:" + encodeURIComponent(r.email || "").replace(/%40/g, "@") + "?subject=" + encodeURIComponent(assunto) + "&body=" + encodeURIComponent(corpo);
          return h("li", { "data-rep": String(r.id), class: String(r.id) === String(destaque) ? "rep-destaque" : "" },
            h("div", { style: { minWidth: "0", flex: "1" } },
              h("div", { class: "pend-nome" }, r.item_id ? h("a", { href: "#/item/" + r.item_id, text: (r.item_nome || "Item") + " · nº " + pad(r.item_id) }) : "Geral"),
              h("div", { class: "mono muted", text: "@" + (r.apelido || "?") + " · " + (r.email || "sem e-mail") + " · " + quando(r.criado_em) }),
              h("div", { class: "ajuda-msg", text: r.mensagem })),
            h("div", { class: "acts" }, h("a", { class: "btn btn-primary btn-sm", href: "#/mensagem/" + r.id, text: "Abrir conversa" }), h("a", { class: "btn btn-ghost btn-sm", href: mail, text: "E-mail" }), ok));
        }))));
      const alvo = destaque && lista.querySelector('[data-rep="' + CSS.escape(String(destaque)) + '"]');
      if (alvo) alvo.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    carregar();
  }

  // Ferramentas
  function abaFerramentas(el) {
    const busca = h("input", { class: "input", type: "search", placeholder: "Filtrar por nome ou nº", "aria-label": "Filtrar ferramentas" });
    const corpoT = h("tbody");
    const info = h("span", { class: "mono muted" });
    const pintarT = () => {
      const q = norm(busca.value).trim();
      const lst = S.itens.filter((x) => !q || x._n.includes(q) || String(x.id) === q || x._b.includes(q)).sort((a, b) => b.id - a.id);
      info.textContent = lst.length + " itens";
      corpoT.replaceChildren(...lst.slice(0, 150).map((x) => h("tr", null,
        h("td", { class: "mono", text: pad(x.id) }), h("td", { class: "wide", text: x.nome }), h("td", { class: "mono", text: x.tipo }),
        h("td", null, h("span", { class: "st " + (x.publicado ? "on" : "off"), text: x.publicado ? "publicado" : "oculto" })),
        h("td", null, h("div", { class: "acts" }, h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Editar", onclick: () => editorItem(x.id) }))))));
    };
    busca.addEventListener("input", debounce(pintarT, 120));
    el.replaceChildren(
      h("div", { class: "toolbar" }, busca, h("button", { class: "btn btn-primary", type: "button", text: "Nova ferramenta", onclick: () => editorItem(null) }), info),
      h("table", { class: "table" }, h("thead", null, h("tr", null, h("th", { text: "Nº" }), h("th", { text: "Nome" }), h("th", { text: "Tipo" }), h("th", { text: "Situação" }), h("th"))), corpoT));
    pintarT();
  }

  async function editorItem(id) {
    let x = null;
    if (id != null) {
      try { x = (await carregarAdminItens()).get(id); } catch (e) { return toast("Erro ao abrir: " + e.message); }
      if (!x) return toast("Item não encontrado");
    }
    const f = {
      nome: campo("e-nome", "Nome", { type: "text", required: true, maxlength: 160 }),
      url: campo("e-url", "Link do projeto", { type: "url", inputmode: "url", placeholder: "https://github.com/…", maxlength: 600 }),
      cat: campo("e-cat", "Categoria", { tag: "select" }),
      tipo: campo("e-tipo", "Tipo", { tag: "select" }),
      sub: campo("e-sub", "Subcategoria", { type: "text", maxlength: 120 }, "Opcional."),
      gancho: campo("e-gancho", "Gancho", { type: "text", maxlength: 120, placeholder: "Frase curta que chama atenção (aparece na lista)" }, "Até 120 letras. Ex.: Agora o Claude Code cria vídeos animados só com código."),
      desc: campo("e-desc", "Descrição", { tag: "textarea", maxlength: 2000 }, "O que a ferramenta faz, em uma ou duas frases."),
      img: campo("e-img", "Imagem de capa (link)", { type: "url", inputmode: "url", placeholder: "https://raw.githubusercontent.com/…/imagem.png", maxlength: 600 }, "Opcional. Aparece no topo do item. Use o link direto de uma imagem do projeto."),
      obs: campo("e-obs", "Observações", { tag: "textarea", maxlength: 4000 }, "Aparece para os membros."),
      nota: campo("e-nota", "Nota interna", { tag: "textarea", maxlength: 4000 }, "Só o admin vê."),
      aval: campo("e-aval", "Avaliação (cor da estrela)", { tag: "select" }, "Automática usa os números do GitHub. Escolha outra se o projeto é mal falado ou cheio de bugs."),
      avalNota: campo("e-avaln", "Motivo da avaliação", { type: "text", maxlength: 200, placeholder: "ex.: muita reclamação de bugs no Reddit" }, "Aparece para os membros ao lado da estrela."),
    };
    f.aval.el.append(...[["", "Automática (GitHub)"], ["boa", "Amarela — bem avaliado"], ["atencao", "Laranja — atenção / bugs"], ["ruim", "Vermelha — muito ruim"]].map(([v, t]) => h("option", { value: v, text: t })));
    f.cat.el.append(...S.cats.map((c) => h("option", { value: c.id, text: c.nome })));
    f.tipo.el.append(...TIPOS.map(([t]) => h("option", { value: t, text: t })));
    const pub = h("input", { type: "checkbox", id: "e-pub" });
    const arq = h("input", { type: "file", id: "e-arq", class: "input", accept: ".zip,.pdf,.rar,.7z,.md,.txt,.json,.png,.jpg,.mp4" });
    const arqInfo = h("small", { text: x?.arquivo_path ? "Atual: " + x.arquivo_path.split("/").pop() + ". Escolha outro para trocar." : "Opcional. Até 50 MB. Só membros aprovados conseguem baixar." });
    const arqLabel = h("label", { class: "field", for: "e-arq" }, h("span", { text: "Arquivo para download" }), arq, arqInfo);
    if (x) {
      f.nome.el.value = x.nome || ""; f.url.el.value = x.url || ""; f.cat.el.value = x.categoria_id ?? ""; f.tipo.el.value = x.tipo;
      f.sub.el.value = x.subcategoria || ""; f.desc.el.value = x.descricao || ""; f.gancho.el.value = x.gancho || ""; f.obs.el.value = x.observacoes || ""; f.img.el.value = x.imagem_url || ""; f.nota.el.value = x.nota_interna || "";
      pub.checked = x.publicado;
      const av0 = S.aval?.get(x.id); f.aval.el.value = av0?.manual || ""; f.avalNota.el.value = av0?.nota || "";
    } else { pub.checked = true; f.tipo.el.value = "Open Source"; }
    const err = h("p", { class: "err", role: "alert" });
    const salvar = h("button", { class: "btn btn-primary", type: "submit", text: x ? "Salvar alterações" : "Adicionar ao catálogo" });
    const excluir = x ? h("button", { class: "btn btn-danger", type: "button", text: "Excluir",
      onclick: () => confirmar(excluir, "Confirmar exclusão", async () => {
        const { error } = await S.sb.from("itens").delete().eq("id", x.id);
        if (error) return (err.textContent = error.message);
        await recarregar(); fecharDrawer(true); toast("Excluído");
        if (/^#\/item\//.test(location.hash)) history.replaceState(null, "", "#/");
        S.vista = null; rota();
      }) }) : null;
    const form = h("form", { class: "form", novalidate: true, style: { maxWidth: "none" }, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      const nome = f.nome.el.value.trim();
      const bruto = f.url.el.value.trim();
      const url = bruto ? urlSegura(bruto) : null;
      if (!nome) { err.textContent = "Dê um nome."; f.nome.el.focus(); return; }
      if (bruto && !url) { err.textContent = "Link inválido: precisa começar com http:// ou https://"; f.url.el.focus(); return; }
      const imgBruta = f.img.el.value.trim(); const imagem = imgBruta ? urlSegura(imgBruta) : null;
      if (imgBruta && !(imagem && /^https:/.test(imagem))) { err.textContent = "Link da imagem inválido: precisa começar com https://"; f.img.el.focus(); return; }
      if (url) {
        const chave = (u) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[/#?]+$/, "");
        const dup = S.itens.find((o) => o.url && o.id !== x?.id && chave(o.url) === chave(url));
        if (dup) { err.textContent = `Esse link já está no catálogo: “${dup.nome}” (nº ${pad(dup.id)}).`; return; }
      }
      const dados = { nome, url, categoria_id: f.cat.el.value ? Number(f.cat.el.value) : null, tipo: f.tipo.el.value,
        subcategoria: f.sub.el.value.trim() || null, descricao: f.desc.el.value.trim() || null, gancho: f.gancho.el.value.trim() || null, observacoes: f.obs.el.value.trim() || null,
        nota_interna: f.nota.el.value.trim() || null, publicado: pub.checked };
      if ((imagem || null) !== (x?.imagem_url || null)) { dados.imagem_url = imagem; dados.imagem_leve = false; }
      salvar.disabled = true;
      const r = x ? await S.sb.from("itens").update(dados).eq("id", x.id) : await S.sb.from("itens").insert(dados).select("id").single();
      salvar.disabled = false;
      if (r.error) { err.textContent = "Erro ao salvar: " + r.error.message; return; }
      const av0 = x ? S.aval?.get(x.id) : null;
      const manual = f.aval.el.value || null, notaAv = f.avalNota.el.value.trim() || null;
      if ((manual || null) !== (av0?.manual || null) || (notaAv || null) !== (av0?.nota || null)) {
        const ra = await S.sb.from("avaliacoes").upsert({ item_id: x ? x.id : r.data.id, manual, nota: notaAv }, { onConflict: "item_id" });
        if (ra.error) { err.textContent = "Item salvo, mas a avaliação não: " + ra.error.message; await recarregar(); return; }
      }
      const arquivo = arq.files && arq.files[0];
      if (arquivo) {
        if (arquivo.size > 50 * 1024 * 1024) { err.textContent = "O arquivo passa de 50 MB."; return; }
        const id = x ? x.id : r.data.id;
        const caminho = "itens/" + id + "/" + nomeArquivoSeguro(arquivo.name);
        salvar.disabled = true; salvar.textContent = "Enviando arquivo…";
        const up = await S.sb.storage.from("arquivos").upload(caminho, arquivo, { upsert: true, contentType: arquivo.type || "application/octet-stream" });
        if (!up.error) {
          if (x?.arquivo_path && x.arquivo_path !== caminho) await S.sb.storage.from("arquivos").remove([x.arquivo_path]);
          const u2 = await S.sb.from("itens").update({ arquivo_path: caminho, arquivo_local: arquivo.name }).eq("id", id);
          if (u2.error) up.error = u2.error;
        }
        salvar.disabled = false; salvar.textContent = x ? "Salvar alterações" : "Adicionar ao catálogo";
        if (up.error) { err.textContent = "Item salvo, mas o arquivo não subiu: " + up.error.message; await recarregar(); return; }
      }
      await recarregar(); fecharDrawer(); toast(x ? "Alterações salvas" : "Adicionado ao catálogo");
      if (S.vista === "catalogo") { S.vista = null; } rota();
    } },
      f.nome.label, f.url.label, h("div", { class: "grid2", style: { gap: "16px", gridTemplateColumns: "1fr 1fr" } }, f.cat.label, f.tipo.label),
      f.sub.label, f.gancho.label, f.desc.label, f.img.label, f.obs.label, h("div", { class: "grid2", style: { gap: "16px", gridTemplateColumns: "1fr 1fr" } }, f.aval.label, f.avalNota.label), arqLabel, f.nota.label,
      h("label", { class: "check", for: "e-pub" }, pub, "Publicado (visível para os membros)"),
      err, h("div", { class: "form-actions" }, salvar, excluir));
    abrirPainel(x ? "Editar nº " + pad(x.id) : "Nova ferramenta", form);
    f.nome.el.focus();
  }

  // Convites
  async function abaConvites(el) {
    const nota = campo("c-nota", "Para quem é?", { type: "text", maxlength: 120, placeholder: "Ex.: João do grupo" }, "Só para você lembrar. Não aparece para a pessoa.");
    const email = campo("c-email", "E-mail da pessoa", { type: "email", maxlength: 254 }, "Opcional. Se preencher, o convite só vale para esse e-mail.");
    const dias = campo("c-dias", "Validade", { tag: "select" });
    dias.el.append(...[1, 3, 7, 14, 30].map((d) => h("option", { value: d, text: d === 1 ? "1 dia" : d + " dias" })));
    dias.el.value = "7";
    const err = h("p", { class: "err", role: "alert" });
    const saida = h("div");
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Gerar link de convite" });
    const tabela = h("tbody");
    const form = h("form", { class: "card form", novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); err.textContent = "";
      const em = email.el.value.trim().toLowerCase();
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = "E-mail inválido."; return; }
      btn.disabled = true;
      const { data, error } = await S.sb.rpc("criar_convite", { p_nota: nota.el.value.trim() || null, p_dias: Number(dias.el.value), p_email: em || null });
      btn.disabled = false;
      if (error) { err.textContent = error.message; return; }
      const link = SITE + "#convite=" + data;
      const msg = "Você foi convidado para o POOLSTACK AI, catálogo de ferramentas de IA. Crie sua conta por este link (uso único): " + link;
      saida.replaceChildren(h("div", { class: "linkbox" },
        h("strong", { style: { fontSize: "13px" }, text: "Link criado. Ele aparece só agora: copie e envie." }),
        h("code", { text: link }),
        h("div", { class: "form-actions" },
          h("button", { class: "btn btn-primary btn-sm", type: "button", text: "Copiar link", onclick: () => copiar(link) }),
          h("a", { class: "btn btn-ghost btn-sm", href: "https://wa.me/?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener noreferrer", text: "Enviar no WhatsApp" }),
          navigator.share ? h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Compartilhar", onclick: () => navigator.share({ title: "Convite POOLSTACK AI", text: msg }).catch(() => {}) }) : null)));
      nota.el.value = ""; email.el.value = "";
      listar();
    } }, h("h3", { text: "Novo convite" }), nota.label, email.label, dias.label, err, h("div", { class: "form-actions" }, btn), saida);

    async function listar() {
      const { data, error } = await S.sb.from("convites")
        .select("id,nota,email,papel,criado_em,expira_em,usado_em,revogado,usuario:perfis!convites_usado_por_fkey(apelido)")
        .order("criado_em", { ascending: false }).limit(200);
      if (error) { tabela.replaceChildren(h("tr", null, h("td", { colspan: 4, class: "err", text: error.message }))); return; }
      const agora = Date.now();
      tabela.replaceChildren(...(data.length ? data.map((c) => {
        const st = c.usado_em ? ["on", "usado por @" + (c.usuario?.apelido || "?")] : c.revogado ? ["bad", "cancelado"]
          : new Date(c.expira_em) < agora ? ["off", "expirado"] : ["on", "aberto até " + fmtData.format(new Date(c.expira_em)).replace(/\./g, "")];
        const aberto = !c.usado_em && !c.revogado && new Date(c.expira_em) >= agora;
        const rev = aberto ? h("button", { class: "btn btn-danger btn-sm", type: "button", text: "Cancelar",
          onclick: () => confirmar(rev, "Confirmar", async () => { const { error } = await S.sb.from("convites").update({ revogado: true }).eq("id", c.id); if (error) toast(error.message); listar(); }) }) : null;
        const morto = !c.usado_em && (c.revogado || new Date(c.expira_em) < agora);
        const del = morto ? h("button", { class: "btn btn-danger btn-sm", type: "button", text: "Excluir",
          onclick: () => confirmar(del, "Confirmar exclusão", async () => { const { error } = await S.sb.from("convites").delete().eq("id", c.id); toast(error ? error.message : "Convite excluído"); listar(); }) }) : null;
        return h("tr", null, h("td", { class: "wide" }, h("div", { text: c.nota || "Sem nota" }), c.email ? h("div", { class: "mono muted", text: c.email }) : null,
          c.papel === "admin" ? h("div", { class: "mono", style: { color: "var(--accent)" }, text: "admin" }) : null),
          h("td", { class: "mono", text: fmtData.format(new Date(c.criado_em)).replace(/\./g, "") }),
          h("td", null, h("span", { class: "st " + st[0], text: st[1] })), h("td", null, h("div", { class: "acts" }, rev, del)));
      }) : [h("tr", null, h("td", { colspan: 4, class: "muted", text: "Nenhum convite ainda." }))]));
    }
    el.replaceChildren(h("div", { class: "grid2" }, form,
      h("div", null, h("h3", { class: "sec-h", text: "Convites enviados" }),
        h("table", { class: "table" }, h("thead", null, h("tr", null, h("th", { text: "Para" }), h("th", { text: "Criado" }), h("th", { text: "Situação" }), h("th"))), tabela))));
    listar();
  }

  // Membros
  // "CEL · Safari (iPhone)" a partir do user-agent da sessão
  function aparelhoDe(ua) {
    ua = ua || "";
    const tipo = /iPad|Tablet|Tab(?!le)|SM-T|Kindle|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua) && /Android \d/.test(ua) && !/; K\)/.test(ua)) ? "TABLET"
      : /Mobi|iPhone|iPod|Android/i.test(ua) ? "CEL" : "PC";
    const nav = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /FxiOS|Firefox/.test(ua) ? "Firefox"
      : /CriOS|Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Chrome|AppleWebKit/.test(ua) ? "Chrome" : "navegador";
    const so = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
    return { tipo, txt: nav + (so ? " (" + so + ")" : "") };
  }
  // janelinha de confirmação (ações que não dá para desfazer)
  function confirmarModal(titulo, texto, rotulo, acao) {
    const fechar = () => { fundo.remove(); document.removeEventListener("keydown", esc, true); };
    const esc = (e) => { if (e.key === "Escape") { e.stopPropagation(); fechar(); } };
    const ok = h("button", { class: "btn btn-danger", type: "button", text: rotulo, onclick: async () => { ok.disabled = true; await acao(); fechar(); } });
    const fundo = h("div", { class: "modal-fundo", onclick: (e) => { if (e.target === fundo) fechar(); } },
      h("div", { class: "modal", role: "alertdialog", "aria-modal": "true", "aria-label": titulo },
        h("h3", { text: titulo }), h("p", { class: "muted", text: texto }),
        h("div", { class: "form-actions" }, h("button", { class: "btn btn-ghost", type: "button", text: "Cancelar", onclick: fechar }), ok)));
    document.body.append(fundo); document.addEventListener("keydown", esc, true); ok.focus();
  }
  // menu de ações de cada membro
  let menuAberto = null;
  function fecharMenuMembro() { if (menuAberto) { menuAberto.el.remove(); document.removeEventListener("pointerdown", menuAberto.fora, true); menuAberto = null; } }
  function abrirMenuMembro(btn, itens) {
    if (menuAberto && menuAberto.btn === btn) return fecharMenuMembro();
    fecharMenuMembro();
    const el = h("div", { class: "menu-membro", role: "menu" }, itens.map((it) => it === "-" ? h("hr")
      : h("button", { type: "button", role: "menuitem", class: it.perigo ? "perigo" : "", text: it.txt, onclick: () => { fecharMenuMembro(); it.fn(); } })));
    document.body.append(el);
    const r = btn.getBoundingClientRect();
    const W = el.offsetWidth, H = el.offsetHeight;
    let left = r.left - W - 6, top = r.top;
    if (left < 8) { left = Math.max(8, r.right - W); top = r.bottom + 6; }
    if (top + H > innerHeight - 8) top = Math.max(8, innerHeight - H - 8);
    el.style.left = left + "px"; el.style.top = top + "px";
    menuAberto = { el, btn, fora: (e) => { if (!el.contains(e.target) && !btn.contains(e.target)) fecharMenuMembro(); } };
    document.addEventListener("pointerdown", menuAberto.fora, true);
    addEventListener("scroll", fecharMenuMembro, { once: true, capture: true });
  }
  async function chamaAdminMembros(corpo) {
    const { data: s } = await S.sb.auth.getSession();
    const r = await fetch(CFG.SUPABASE_URL + "/functions/v1/admin-membros", { method: "POST",
      headers: { "Content-Type": "application/json", apikey: CFG.SUPABASE_KEY, Authorization: "Bearer " + (s.session?.access_token || "") },
      body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro || "Não foi possível agora.");
    return j;
  }
  async function abaMembros(el) {
    const pend = h("div"), tabela = h("tbody"), criarBox = h("div"), ajuda = h("div"), vivo = h("span", { class: "vivo", "aria-live": "off" });
    const bCriar = h("button", { class: "btn btn-primary btn-sm", type: "button", text: "+ Criar usuário", onclick: () => {
      if (criarBox.firstChild) return criarBox.replaceChildren();
      const ap = campo("u-ap", "Apelido", { type: "text", autocapitalize: "none", spellcheck: "false", maxlength: 24, placeholder: "ex.: joao" }, "3 a 24 letras minúsculas, números, ponto, traço ou _.");
      const em = campo("u-em", "E-mail", { type: "email", maxlength: 254 }, "Usado para entrar e para recuperar a senha.");
      const se = campo("u-se", "Senha provisória", { type: "text", autocomplete: "off", maxlength: 72 }, "Pode ser qualquer uma (ex.: 12345). Passe para a pessoa: no primeiro acesso ela cria a senha dela.");
      const er = h("p", { class: "err", role: "alert" });
      const ok = h("button", { class: "btn btn-primary", type: "submit", text: "Criar usuário" });
      criarBox.replaceChildren(h("form", { class: "card form criar-usuario", novalidate: true, onsubmit: async (e) => {
        e.preventDefault(); er.textContent = ""; ok.disabled = true;
        try {
          await chamaAdminMembros({ acao: "criar", apelido: ap.el.value.trim().toLowerCase(), email: em.el.value.trim().toLowerCase(), senha: se.el.value });
          toast("Usuário @" + ap.el.value.trim().toLowerCase() + " criado"); criarBox.replaceChildren(); await listar();
        } catch (ex) { er.textContent = ex.message; ok.disabled = false; }
      } }, h("h3", { text: "Criar usuário" }), ap.label, em.label, se.label, er,
        h("div", { class: "form-actions" }, ok, h("button", { class: "btn btn-quiet", type: "button", text: "Cancelar", onclick: () => criarBox.replaceChildren() }))));
      ap.el.focus();
    } });
    el.replaceChildren(ajuda, pend,
      h("div", { class: "sec-row" }, h("h3", { class: "sec-h" }, "Membros  ", vivo), bCriar),
      criarBox,
      h("p", { class: "muted", style: { marginTop: "0", fontSize: "14px" }, text: "Desativar corta o acesso ao conteúdo na hora. A conta continua existindo e pode ser reativada. Cada membro fica em no máximo 2 aparelhos; trocas frequentes de aparelho podem indicar senha compartilhada." }),
      h("table", { class: "table membros" }, h("thead", null, h("tr", null, h("th", { text: "Membro" }), h("th", { text: "Desde" }), h("th", { text: "Situação" }), h("th", { text: "Aparelhos" }), h("th"))), tabela));
    async function listarAjuda() {
      const { data } = await S.sb.from("pedidos_ajuda").select("id,criado_em,email,whatsapp,usuario,mensagem").eq("resolvido", false).order("criado_em", { ascending: false }).limit(50);
      const lst = data || [];
      ajuda.replaceChildren(...(lst.length ? [h("div", { class: "card pend-card ajuda-card" },
        h("h3", { text: lst.length === 1 ? "1 usuário com problema para entrar" : lst.length + " usuários com problema para entrar" }),
        h("ul", { class: "pend-list" }, lst.map((p) => {
          const dig = (p.whatsapp.match(/\d/g) || []).join(""), wa = "https://wa.me/" + (dig.length <= 11 ? "55" + dig : dig);
          const ok = h("button", { class: "btn btn-primary btn-sm", type: "button", text: "Resolvido", onclick: async () => {
            ok.disabled = true; const { error } = await S.sb.from("pedidos_ajuda").update({ resolvido: true, resolvido_em: new Date().toISOString() }).eq("id", p.id);
            toast(error ? error.message : "Marcado como resolvido"); await listarAjuda(); atualizaPendentes(false); } });
          return h("li", null,
            h("div", null,
              h("div", { class: "pend-nome", text: p.usuario ? "Diz ser: " + p.usuario : "Não lembra o apelido" }),
              h("div", { class: "mono muted" }, h("a", { href: "mailto:" + p.email, text: p.email }), " · ", h("a", { href: wa, target: "_blank", rel: "noopener noreferrer", text: "WhatsApp " + p.whatsapp }), " · " + quando(p.criado_em)),
              p.mensagem ? h("div", { class: "ajuda-msg", text: p.mensagem }) : null),
            h("div", { class: "acts" }, ok));
        })))] : []));
    }
    listarAjuda();
    async function listar() {
      const [{ data, error }, ses, det] = await Promise.all([
        S.sb.from("perfis").select("id,apelido,email,papel,ativo,aprovado,email_verificado,criado_em,trocar_senha,reset_ate,visto_em").order("criado_em"),
        S.sb.rpc("sessoes_resumo"), S.sb.rpc("sessoes_detalhe")]);
      if (error) return tabela.replaceChildren(h("tr", null, h("td", { colspan: 5, class: "err", text: error.message })));
      const sesPor = new Map((ses.data || []).map((x) => [x.user_id, x]));
      const detPor = new Map(); (det.data || []).forEach((d) => { if (!detPor.has(d.user_id)) detPor.set(d.user_id, []); detPor.get(d.user_id).push(d); });
      const muda = async (id, campos, msg) => { const { error } = await S.sb.from("perfis").update(campos).eq("id", id); toast(error ? error.message : msg); await listar(); atualizaPendentes(false); };
      const pendentes = data.filter((m) => !m.aprovado && m.ativo);
      pend.replaceChildren(...(pendentes.length ? [
        h("div", { class: "card pend-card" },
          h("h3", { text: pendentes.length === 1 ? "1 cadastro aguardando aprovação" : pendentes.length + " cadastros aguardando aprovação" }),
          h("ul", { class: "pend-list" }, pendentes.map((m) => {
            const rec = h("button", { class: "btn btn-danger btn-sm", type: "button", text: "Recusar",
              onclick: () => confirmar(rec, "Confirmar recusa", () => muda(m.id, { ativo: false }, "Cadastro recusado")) });
            return h("li", null,
              h("div", null, h("div", { class: "pend-nome", text: "@" + m.apelido }), h("div", { class: "mono muted", text: m.email + " · " + quando(m.criado_em) }),
                !m.email_verificado ? h("div", { class: "pend-aviso", text: "E-mail não verificado (o envio de e-mail estava no limite). Confira se o endereço está certo antes de aprovar." }) : null),
              h("div", { class: "acts" },
                h("button", { class: "btn btn-primary btn-sm", type: "button", text: "Aprovar", onclick: () => muda(m.id, { aprovado: true, aprovado_em: new Date().toISOString() }, "@" + m.apelido + " aprovado") }),
                rec));
          })))] : []));
      tabela.replaceChildren(...data.filter((m) => m.aprovado || !m.ativo).map((m) => {
        const eu = m.id === S.perfil.id;
        const recusado = !m.aprovado && !m.ativo;
        const resetPend = m.reset_ate && new Date(m.reset_ate) > new Date();
        const st = recusado ? ["bad", "recusado"] : !m.ativo ? ["bad", "desativado"] : resetPend ? ["warn", "senha resetada"] : m.trocar_senha ? ["warn", "aguarda 1º acesso"] : ["on", "ativo"];
        const se = sesPor.get(m.id) || { ativas: 0, derrubadas_7d: 0 };
        const suspeito = se.derrubadas_7d >= 3;
        const aparelhoOn = (d) => !!d.online_em && Date.now() - new Date(d.online_em).getTime() < 120000;
        const aps = (detPor.get(m.id) || []).map((d) => { const a = aparelhoDe(d.user_agent), ap_on = aparelhoOn(d);
          return h("div", { class: "ap-linha", title: d.user_agent || "" }, h("b", { text: a.tipo }), " ",
            h("span", { class: "pres " + (ap_on ? "on" : "off"), title: ap_on ? "online agora" : "offline", "aria-label": ap_on ? "online" : "offline" }),
            h("span", { text: a.txt }),
            h("span", { class: "muted", text: " · IP " + (d.ip || "?") + " · " + (ap_on ? "online agora" : quando(d.ultimo)) })); });
        const celAp = h("td", { class: "ap-cel" },
          aps.length ? aps : h("div", { class: "muted", text: "nenhum conectado" }),
          se.derrubadas_7d ? h("div", { class: suspeito ? "pend-aviso" : "muted", style: { fontSize: "12px" },
            text: se.derrubadas_7d + (se.derrubadas_7d === 1 ? " troca de aparelho" : " trocas de aparelho") + " em 7 dias" + (suspeito ? " — possível senha compartilhada" : "") }) : null);
        const itens = [];
        if (!m.aprovado) itens.push({ txt: "Aprovar cadastro", fn: () => muda(m.id, { ativo: true, aprovado: true, aprovado_em: new Date().toISOString() }, "@" + m.apelido + " aprovado") });
        if (!eu) {
          itens.push({ txt: "Resetar senha", fn: () => confirmarModal("Resetar a senha de @" + m.apelido + "?",
            "Os aparelhos dele são desconectados. Nas próximas 24 horas ele entra com o e-mail cadastrado e qualquer senha, uma vez, e cria uma senha nova.",
            "Resetar senha", async () => { const { error } = await S.sb.rpc("admin_resetar_senha", { alvo: m.id }); toast(error ? error.message : "Senha de @" + m.apelido + " resetada"); await listar(); }) });
          itens.push({ txt: "Resetar senha (e-mail)", fn: () => confirmarModal("Mandar link de nova senha para @" + m.apelido + "?",
            "Ele recebe no e-mail cadastrado (" + m.email + ") um link para criar uma senha nova. A senha atual continua valendo até ele usar o link.",
            "Enviar link", async () => {
              const { error } = await S.sb.auth.resetPasswordForEmail(m.email, { redirectTo: SITE });
              toast(error ? (/rate|limit/i.test(error.message) ? "Limite de e-mails atingido. Espere alguns minutos." : error.message) : "Link enviado para " + m.email); }) });
          if (m.aprovado) itens.push(m.ativo
            ? { txt: "Desativar", fn: () => confirmarModal("Desativar @" + m.apelido + "?", "O acesso ao conteúdo é cortado na hora. Dá para reativar depois.", "Desativar", () => muda(m.id, { ativo: false }, "Acesso desativado")) }
            : { txt: "Reativar", fn: () => muda(m.id, { ativo: true }, "Acesso reativado") });
          if (m.aprovado) itens.push({ txt: m.papel === "admin" ? "Tirar admin" : "Tornar admin", fn: () => confirmarModal(m.papel === "admin" ? "Tirar o admin de @" + m.apelido + "?" : "Tornar @" + m.apelido + " administrador?",
            m.papel === "admin" ? "Ele volta a ser membro comum." : "Ele vai ver e mexer em tudo do painel, inclusive membros.", "Confirmar", () => muda(m.id, { papel: m.papel === "admin" ? "membro" : "admin" }, "Papel alterado")) });
          if (se.ativas) itens.push({ txt: "Desconectar", fn: async () => { const { error } = await S.sb.rpc("encerrar_sessoes", { alvo: m.id }); toast(error ? error.message : "@" + m.apelido + " desconectado de todos os aparelhos"); await listar(); } });
          itens.push("-", { txt: "Excluir usuário", perigo: true, fn: () => confirmarModal("Excluir @" + m.apelido + "?",
            "A conta, as listas e os favoritos dele são apagados para sempre. Não dá para desfazer.", "Excluir", async () => {
              try { await chamaAdminMembros({ acao: "excluir", id: m.id }); toast("@" + m.apelido + " excluído"); } catch (ex) { toast(ex.message); }
              await listar(); atualizaPendentes(false); }) });
        }
        const bMenu = itens.length ? h("button", { class: "btn btn-ghost btn-sm btn-menu", type: "button", "aria-haspopup": "menu", text: "Menu",
          onclick: (e) => { e.stopPropagation(); abrirMenuMembro(bMenu, itens); } }) : null;
        return h("tr", null,
          h("td", { class: "wide" }, h("div", { text: "@" + m.apelido + (eu ? " (você)" : "") }), h("div", { class: "mono muted", text: m.email })),
          h("td", { class: "mono", text: fmtData.format(new Date(m.criado_em)).replace(/\./g, "") }),
          h("td", null, h("span", { class: "st " + st[0], text: st[1] + (m.papel === "admin" ? " · admin" : "") })),
          celAp,
          h("td", null, h("div", { class: "acts" }, bMenu)));
      }));
      vivo.textContent = "● ao vivo · " + new Date().toLocaleTimeString("pt-BR");
    }
    listar();
    // atualiza sozinho enquanto o painel de membros está aberto (pausa se a aba está escondida ou há menu/janela/formulário aberto)
    let ocupado = false;
    const atualizar = async () => {
      if (ocupado || document.hidden || menuAberto || document.querySelector(".modal-fundo") || criarBox.firstChild) return;
      ocupado = true;
      try { await Promise.all([listar(), listarAjuda(), atualizaPendentes(false)]); } finally { ocupado = false; }
    };
    const tm = setInterval(() => { if (!el.isConnected || S.vista !== "admin") { clearInterval(tm); document.removeEventListener("visibilitychange", vis); } else atualizar(); }, 10000);
    const vis = () => { if (!document.hidden && el.isConnected) atualizar(); };
    document.addEventListener("visibilitychange", vis);
  }

  // Avisos (entram em Recentes)
  function abaAvisos(el) {
    const titulo = campo("n-t", "Título", { type: "text", required: true, maxlength: 140, placeholder: "Ex.: 12 MCPs novos de automação" });
    const texto = campo("n-x", "Texto", { tag: "textarea", maxlength: 1000 }, "Opcional.");
    const err = h("p", { class: "err", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "submit", text: "Publicar aviso" });
    const lista = h("tbody");
    const pintarL = () => {
      const notas = S.atual.filter((a) => a.tipo === "nota");
      lista.replaceChildren(...(notas.length ? notas.map((a) => {
        const del = h("button", { class: "btn btn-danger btn-sm", type: "button", text: "Excluir",
          onclick: () => confirmar(del, "Confirmar", async () => { const { error } = await S.sb.from("atualizacoes").delete().eq("id", a.id); if (error) return toast(error.message); await recarregar(); pintarL(); }) });
        return h("tr", null, h("td", { class: "wide" }, h("div", { text: a.titulo }), a.texto ? h("div", { class: "muted", style: { fontSize: "13px" }, text: a.texto }) : null),
          h("td", { class: "mono", text: quando(a.em) }), h("td", null, h("div", { class: "acts" }, del)));
      }) : [h("tr", null, h("td", { colspan: 3, class: "muted", text: "Nenhum aviso." }))]));
    };
    el.replaceChildren(h("div", { class: "grid2" },
      h("form", { class: "card form", novalidate: true, onsubmit: async (e) => {
        e.preventDefault(); err.textContent = "";
        if (!titulo.el.value.trim()) { err.textContent = "Escreva um título."; return; }
        btn.disabled = true;
        const { error } = await S.sb.from("atualizacoes").insert({ tipo: "nota", titulo: titulo.el.value.trim(), texto: texto.el.value.trim() || null });
        btn.disabled = false;
        if (error) { err.textContent = error.message; return; }
        titulo.el.value = texto.el.value = ""; await recarregar(); pintarL(); toast("Aviso publicado em Recentes");
      } }, h("h3", { text: "Novo aviso" }),
        h("p", { class: "muted", style: { margin: "0", fontSize: "13px" }, text: "Itens novos e editados já entram sozinhos em Recentes. Use avisos para novidades gerais." }),
        titulo.label, texto.label, err, h("div", { class: "form-actions" }, btn)),
      h("div", null, h("h3", { class: "sec-h", text: "Avisos publicados" }), h("table", { class: "table" }, lista))));
    pintarL();
  }

  // Categorias
  async function abaLimites(el) {
    el.replaceChildren(h("p", { class: "muted", text: "Medindo…" }));
    const { data: u, error } = await S.sb.rpc("uso_atual");
    if (error || !u) { el.replaceChildren(h("p", { class: "err", text: "Não foi possível medir agora: " + (error?.message || "") })); return; }
    S.uso = u;
    // ciclo do plano grátis: usuários ativos e tráfego zeram todo mês; banco e arquivos são acumulados e não zeram
    const ZERA = { mau: true, trafego: true };
    const fim = u.ciclo_fim ? new Date(u.ciclo_fim) : null, ini = u.ciclo_inicio ? new Date(u.ciclo_inicio) : null;
    const dDia = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" });
    const faltam = fim ? Math.max(0, Math.ceil((fim - Date.now()) / 86400000)) : null;
    const txtZera = fim ? (faltam === 0 ? "zera hoje" : faltam === 1 ? "zera amanhã" : "zera em " + faltam + " dias") + " (" + dDia.format(fim).replace(".", "") + ")" : "";
    const cards = LIM.map(([k, nome, sub, fmt]) => {
      const p = pctUso(u, k), nivel = p >= 95 ? "critico" : p >= 80 ? "alto" : p >= 60 ? "medio" : "ok";
      const extra = k === "mau" ? (u.usuarios + " contas cadastradas no total")
        : k === "arquivos" ? (u.arquivos_qtd + " arquivo" + (u.arquivos_qtd === 1 ? "" : "s"))
        : k === "trafego" ? ("catálogo " + fmtBytes(u.trafego_catalogo) + " · downloads " + fmtBytes(u.trafego_download)) : "";
      return h("div", { class: "lim-card", "data-nivel": nivel },
        h("div", { class: "lim-top" }, h("b", { text: nome }), h("span", { class: "lim-pct", text: (p > 0 && p < 1 ? (p < 0.01 ? "0,01" : p.toFixed(2).replace(".", ",")) : String(Math.round(p))) + "%", title: "Usado: " + p.toFixed(3).replace(".", ",") + "% do limite" })),
        h("div", { class: "lim-val" }, h("span", { text: fmt(u[k]) }), h("span", { class: "muted", text: " de " + fmt(u.limites[k]) })),
        h("div", { class: "lim-bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(p)), "aria-label": nome },
          h("i", { style: { width: Math.max(p, 1.5) + "%" } })),
        h("div", { class: "lim-sub muted", text: sub + (extra ? " · " + extra : "") }),
        h("div", { class: "lim-zera" + (ZERA[k] ? "" : " fixo"), text: ZERA[k] ? "↻ " + txtZera : "acumulado · não zera" }));
    });
    // contador do ciclo
    const pctCiclo = ini && fim ? Math.min(100, Math.max(0, (Date.now() - ini) / (fim - ini) * 100)) : 0;
    const diaInp = h("input", { class: "input", type: "number", min: "1", max: "28", value: String(u.ciclo_dia || 16), "aria-label": "Dia em que o ciclo vira", style: { width: "76px" } });
    diaInp.value = String(u.ciclo_dia || 16);
    const ciclo = h("div", { class: "card lim-ciclo" },
      h("div", { class: "lim-ciclo-top" },
        h("div", null, h("h3", { class: "sec-h", text: "Ciclo do plano grátis" }),
          h("div", { class: "lim-ciclo-n" }, faltam == null ? "–" : String(faltam), h("span", { text: faltam === 1 ? " dia para zerar" : " dias para zerar" })),
          h("p", { class: "muted", style: { margin: "4px 0 0", fontSize: "13px" },
            text: ini && fim ? "De " + dDia.format(ini).replace(".", "") + " a " + dDia.format(fim).replace(".", "") + ". Usuários ativos e tráfego voltam a zero; banco e arquivos continuam somando." : "" })),
        h("div", { class: "lim-ciclo-dia" }, h("label", { class: "muted", text: "Vira todo dia" }), diaInp,
          h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Salvar", onclick: async () => {
            const d = Number(diaInp.value);
            const { error } = await S.sb.rpc("admin_ciclo_dia", { p_dia: d });
            if (error) return toast(error.message);
            toast("Ciclo ajustado para o dia " + d); abaLimites(el); } }))),
      h("div", { class: "lim-bar", role: "progressbar", "aria-label": "Andamento do ciclo", "aria-valuenow": String(Math.round(pctCiclo)) }, h("i", { style: { width: Math.max(pctCiclo, 1.5) + "%" } })));
    const altos = LIM.filter(([k]) => pctUso(u, k) >= 80);
    el.replaceChildren(...[
      altos.length ? h("div", { class: "lim-alerta" }, h("b", { text: "Perto do limite: " }),
        altos.map(([, n]) => n).join(", ") + ". Ao chegar a 100% o Supabase pode limitar o projeto. Hora de liberar espaço ou passar para o plano Pro (US$ 25/mês).") : null,
      ciclo,
      h("div", { class: "lim-grid" }, cards),
      h("p", { class: "muted lim-nota" },
        "Plano grátis do Supabase. Os avisos aparecem a partir de 80%. O tráfego é uma estimativa feita pelo próprio site (catálogo + downloads); o número oficial fica no ",
        h("a", { class: "lnk", href: "https://supabase.com/dashboard/org/_/usage", target: "_blank", rel: "noopener noreferrer", text: "painel de uso do Supabase" }),
        ". Medido " + quando(u.medido_em) + "."),
      h("div", { class: "acts" }, h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Medir de novo", onclick: () => { abaLimites(el); checaLimites(); } })),
      caixaTelegram()].filter(Boolean));
  }
  function caixaTelegram() {
    const st = h("p", { class: "muted", text: "Verificando…" });
    const btn = h("button", { class: "btn btn-sm", type: "button", text: "Enviar teste para o Telegram" });
    const pinta = async () => {
      const { data } = await S.sb.rpc("aviso_status");
      st.textContent = data?.ligado
        ? "Ligado" + (data.nome ? " (conversa com " + data.nome + ")" : "") + ". Todo dia às 8h57 o servidor confere e só manda mensagem se algo passar de 80%." + (data.ultimo_aviso ? " Último alerta: " + quando(data.ultimo_aviso) + "." : "")
        : "Ainda não ligado. Depois de colar a chave do robô no Supabase e mandar um \"oi\" para ele, toque em Enviar teste.";
    };
    btn.onclick = async () => {
      btn.disabled = true; const antes = btn.textContent; btn.textContent = "Enviando…";
      const { data, error } = await S.sb.functions.invoke("aviso-limites", { body: { acao: "teste" } });
      let msg = data?.erro;
      if (error) { try { msg = (await error.context.json()).erro; } catch { msg = msg || "Não foi possível enviar agora."; } }
      toast(msg || "Teste enviado. Confira o Telegram.");
      btn.disabled = false; btn.textContent = antes; pinta();
    };
    pinta();
    return h("div", { class: "card lim-tg" }, h("h3", { class: "sec-h", text: "Aviso no Telegram" }), st, h("div", { class: "acts" }, btn));
  }

  function abaCategorias(el) {
    const lista = h("tbody");
    const novo = campo("k-n", "Nova categoria", { type: "text", maxlength: 80 });
    const err = h("p", { class: "err", role: "alert" });
    const pintarL = () => {
      const cont = new Map(); for (const x of S.itens) cont.set(x.categoria_id, (cont.get(x.categoria_id) || 0) + 1);
      lista.replaceChildren(...S.cats.map((c) => {
        const nome = h("input", { class: "input", type: "text", value: c.nome, maxlength: 80, "aria-label": "Nome da categoria" }); nome.value = c.nome;
        const ordem = h("input", { class: "input", type: "number", value: c.ordem, min: 0, max: 999, "aria-label": "Ordem", style: { width: "84px" } }); ordem.value = c.ordem;
        const n = cont.get(c.id) || 0;
        const salvar = h("button", { class: "btn btn-ghost btn-sm", type: "button", text: "Salvar", onclick: async () => {
          const { error } = await S.sb.from("categorias").update({ nome: nome.value.trim(), ordem: Number(ordem.value) || 0 }).eq("id", c.id);
          if (error) return toast(/duplicate|unique/.test(error.message) ? "Já existe uma categoria com esse nome" : error.message);
          await recarregar(); pintarL(); toast("Categoria salva"); } });
        const del = n ? null : h("button", { class: "btn btn-danger btn-sm", type: "button", text: "Excluir",
          onclick: () => confirmar(del, "Confirmar", async () => { const { error } = await S.sb.from("categorias").delete().eq("id", c.id); if (error) return toast(error.message); await recarregar(); pintarL(); }) });
        return h("tr", null, h("td", { class: "wide" }, nome), h("td", null, ordem), h("td", { class: "mono", text: n + " itens" }), h("td", null, h("div", { class: "acts" }, salvar, del)));
      }));
    };
    el.replaceChildren(h("div", { class: "grid2" },
      h("form", { class: "card form", novalidate: true, onsubmit: async (e) => {
        e.preventDefault(); err.textContent = "";
        const nome = novo.el.value.trim(); if (!nome) return;
        const ordem = Math.max(0, ...S.cats.map((c) => c.ordem)) + 1;
        const { error } = await S.sb.from("categorias").insert({ nome, ordem });
        if (error) { err.textContent = /duplicate|unique/.test(error.message) ? "Essa categoria já existe." : error.message; return; }
        novo.el.value = ""; await recarregar(); pintarL(); toast("Categoria criada");
      } }, h("h3", { text: "Adicionar categoria" }), novo.label, err, h("div", { class: "form-actions" }, h("button", { class: "btn btn-primary", type: "submit", text: "Adicionar" }))),
      h("div", null, h("h3", { class: "sec-h", text: "Categorias" }),
        h("p", { class: "muted", style: { fontSize: "13px", marginTop: "0" }, text: "A ordem define a posição na lista. Só dá para excluir categoria vazia." }),
        h("table", { class: "table" }, lista))));
    pintarL();
  }

  // ---------- início ----------
  (async () => {
    if (CONFIGURADO) {
      const { data } = await S.sb.auth.getSession();
      S.sessao = data.session;
      // limpa tokens de e-mail que o Supabase deixa no endereço
      if (/access_token=|type=(signup|recovery|invite|magiclink)/.test(location.hash)) {
        history.replaceState(null, "", location.pathname + location.search + (S.recuperando ? "#/nova-senha" : "#/"));
      }
    }
    rota();
  })();
})();

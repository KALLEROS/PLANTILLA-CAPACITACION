// Lógica de estudio: tarjetas con repetición espaciada (Leitner), examen y guía.
// auth.js la arranca con el menú del restaurante (M) y la conexión a su cuenta (R; null en modo demostración).
window.startApp = (M, R) => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sample = (a, n) => shuffle(a).slice(0, n);
  const uniq = a => [...new Set(a)];

  /* ── Fechas ── */
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = () => ymd(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const fmt = s => { const d = parse(s); return `${d.getDate()} ${MES[d.getMonth()]}`; };

  /* ── Tarjetas ── */
  const DRINK = new Set(["Bebidas", "Cocteles", "Mixología", "Coctelería", "Shots", "Aguas con licor", "Preparaciones de barra"]);
  const MANUAL = new Set(["Manual"]);
  const askFor = cat => DRINK.has(cat) ? "¿Cómo se prepara?" : MANUAL.has(cat) ? "¿Qué incluye?" : "¿Qué lleva?";
  const CARDS = [];
  M.items.forEach(it => {
    if (it.wine) CARDS.push({ id: it.id, st: it.st, cat: it.cat, kind: "wine", title: it.name, q: "¿De dónde es, qué uva y a qué sabe?", it });
    else if (it.list) CARDS.push({ id: it.id, st: it.st, cat: it.cat, kind: "list", title: it.name, q: `Menciona las ${it.ing.length} marcas`, it });
    else {
      if (!it.tableOnly) CARDS.push({ id: it.id, st: it.st, cat: it.cat, kind: "dish", title: it.name, q: askFor(it.cat), it });
      if (it.comp) CARDS.push({ id: it.id + "~c", st: it.st, cat: it.cat, kind: "comp", title: it.name, q: "¿Con qué complementos sale?", it });
    }
  });
  M.rules.forEach(r => CARDS.push({ id: r.id, st: r.st, cat: "Reglas", kind: "rule", title: r.q, q: "", r }));
  M.codes.forEach(c => CARDS.push({ id: "code" + c.c, st: 10, cat: "Códigos", kind: "code", title: "Código " + c.c, q: "¿Qué significa en la comanda?", c }));
  CARDS.sort((a, b) => a.st - b.st);
  const BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

  /* ── Progreso: este teléfono + la cuenta del restaurante si hay sesión ── */
  // Clave propia: todas las versiones viven en el mismo dominio y no deben mezclar su progreso.
  const KEY = "plantilla-lab-v1" + (R ? "-" + R.userId : "");
  // lvl = resultado del diagnóstico: { n: "nuevo" | "exp", s: aciertos, of: preguntas, d: fecha } o null si no lo ha hecho.
  const fresh = () => ({ p: {}, log: {}, ex: [], newPer: 10, upd: 0, start: today(), lvl: null });
  let S = fresh();
  try { const r = JSON.parse(localStorage.getItem(KEY) || "null"); if (r && r.p) S = Object.assign(fresh(), r); } catch (e) { /* sin almacenamiento */ }
  let pushTimer = 0;

  function save() {
    S.upd = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ }
    if (!R) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      R.saveProgress(JSON.parse(JSON.stringify(S)), { vistas: CARDS.filter(seen).length, dominadas: CARDS.filter(mastered).length, total: CARDS.length });
    }, 1500);
  }

  // Con sesión: si la cuenta tiene un progreso más nuevo (otro teléfono), lo usa; si no, sube el de aquí.
  async function connect() {
    if (!R) return;
    const r = await R.loadProgress();
    if (r && r.p && (r.upd || 0) > (S.upd || 0)) {
      S = Object.assign(fresh(), r);
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ }
      if (!session && !exam) render(current);
    } else if ((S.upd || 0) > ((r && r.upd) || 0)) save();
  }

  /* ── Repetición espaciada ── */
  const INT = [0, 1, 2, 4, 8, 16]; // días de espera por caja
  const MASTER = 3;                // caja 3 o más = dominada
  const seen = c => !!S.p[c.id];
  const mastered = c => (S.p[c.id]?.b || 0) >= MASTER;
  const dayLog = d => S.log[d] || (S.log[d] = { r: 0, n: 0 });
  const dueList = () => { const t = today(); return CARDS.filter(c => S.p[c.id] && S.p[c.id].due <= t); };
  const newList = (extra = 0) => {
    const left = Math.max(0, S.newPer + extra - ((S.log[today()] || {}).n || 0));
    return CARDS.filter(c => !S.p[c.id]).slice(0, left);
  };
  function streak() {
    let n = 0, d = today();
    if (!S.log[d]?.r) d = addDays(d, -1);
    while (S.log[d]?.r) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ── Plan de 4 semanas, contado desde el día en que cada persona abre la app ── */
  // El enfoque de cada semana sale de los nombres de las etapas de data.js.
  const focusOf = sts => sts.map(n => (M.stages[n - 1] || {}).t).filter(Boolean).join(" · ");
  const buildPlan = s => [
    { t: "Semana 1", from: s, to: addDays(s, 6), st: [1, 2, 3], focus: focusOf([1, 2, 3]) },
    { t: "Semana 2", from: addDays(s, 7), to: addDays(s, 13), st: [4, 5, 6], focus: focusOf([4, 5, 6]) },
    { t: "Semana 3", from: addDays(s, 14), to: addDays(s, 20), st: [7, 8, 9], focus: focusOf([7, 8, 9]) },
    { t: "Semana 4", from: addDays(s, 21), to: addDays(s, 27), st: [10], focus: focusOf([10]) + " y simulacros de examen" },
    { t: "Después", from: addDays(s, 28), to: addDays(s, 3650), st: [], focus: "Mantenimiento: sesión corta diaria y examen cada semana" }
  ];
  let PLAN = buildPlan(S.start || today());
  const weekIdx = (d = today()) => { const i = PLAN.findIndex(w => d >= w.from && d <= w.to); return i >= 0 ? i : (d < PLAN[0].from ? 0 : PLAN.length - 1); };
  const stageCards = n => CARDS.filter(c => c.st === n);
  function pace() {
    const t = today(), w = weekIdx(t), W = PLAN[w];
    const target = PLAN.slice(0, w + 1).flatMap(x => x.st);
    const before = PLAN.slice(0, w).flatMap(x => x.st);
    const pending = CARDS.filter(c => target.includes(c.st) && !seen(c)).length;
    const daysLeft = Math.max(1, daysBetween(t, W.to) + 1);
    return { w, W, pending, perDay: Math.ceil(pending / daysLeft), behind: CARDS.some(c => before.includes(c.st) && !seen(c)) };
  }

  /* ── Fichas visuales y documentos (campos opcionales del menú) ── */
  // img = foto del platillo, desc = descripción corta, proc = pasos de montaje. docs = ligas a los documentos del restaurante.
  // Solo se aceptan ligas https o rutas de la propia app, para que un dato mal escrito no pueda ejecutar código.
  const safeUrl = u => (typeof u === "string" && (/^https:\/\/[^\s"<>]+$/i.test(u) || /^[\w][\w./-]*$/.test(u))) ? u : "";
  const DOCS = (M.docs || []).filter(d => d && d.t && safeUrl(d.url));
  // EXPERIMENTO: el administrador puede tomar la foto de un platillo desde la Guía.
  // Por ahora la foto se guarda solo en este teléfono (reducida a 800 px); falta decidir dónde se guardan de verdad.
  const ADMIN = !!(R && R.rol === "admin");
  const PHOTO_KEY = KEY + "-fotos";
  let FOTOS = {};
  try { FOTOS = JSON.parse(localStorage.getItem(PHOTO_KEY) || "{}") || {}; } catch (e) { FOTOS = {}; }
  const localPhoto = it => (it && typeof FOTOS[it.id] === "string" && FOTOS[it.id].startsWith("data:image/") ? FOTOS[it.id] : "");
  const imgOf = it => localPhoto(it) || (it && safeUrl(it.img)) || "";
  async function takePhoto(id, file) {
    if (!file || !file.type.startsWith("image/")) return;
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 800 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    FOTOS[id] = cv.toDataURL("image/jpeg", 0.8);
    try { localStorage.setItem(PHOTO_KEY, JSON.stringify(FOTOS)); }
    catch (e) { delete FOTOS[id]; alert("Ya no cabe otra foto en este teléfono. En la versión real las fotos se guardarán en la nube."); }
    refreshGuide();
  }
  function removePhoto(id) {
    delete FOTOS[id];
    try { localStorage.setItem(PHOTO_KEY, JSON.stringify(FOTOS)); } catch (e) { /* sin almacenamiento */ }
    refreshGuide();
  }
  function refreshGuide() { const y = window.scrollY; renderGuia(); window.scrollTo(0, y); }
  const procHTML = it => Array.isArray(it.proc) && it.proc.length
    ? `<div class="proc"><p class="proc-t">Cómo se monta</p><ol>${it.proc.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>` : "";

  /* ── Respuestas ── */
  const list = a => `<ul class="ing">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  function extras(it) {
    const rows = [];
    if (it.comp) rows.push(["Sale con", it.comp.join(" + ")]);
    if (it.vaso) rows.push(["Vaso", it.vaso]);
    if (it.gar) rows.push(["Garnitura", it.gar]);
    if (it.esc) rows.push(["Escarcha", it.esc]);
    if (it.prep) rows.push(["Preparación", it.prep]);
    if (it.alias) rows.push(["En la tabla", it.alias]);
    if (it.note) rows.push(["Ojo", it.note]);
    return rows.length ? `<dl class="kv">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : "";
  }
  function answerHTML(c) {
    const it = c.it;
    switch (c.kind) {
      case "dish": return (it.desc ? `<p class="tk-desc">${esc(it.desc)}</p>` : "") + list(it.ing) + procHTML(it) + extras(it);
      case "comp": return `<p class="big">${esc(it.comp.join(" + "))}</p>` + (it.note ? `<p class="note">${esc(it.note)}</p>` : "");
      case "list": return list(it.ing);
      case "wine": return `<dl class="kv"><dt>Origen</dt><dd>${esc(it.origin)}</dd><dt>Uva</dt><dd>${esc(it.grape)}</dd><dt>Sabores</dt><dd>${esc(it.notes)}</dd>${it.copa ? "<dt>Servicio</dt><dd>También por copa</dd>" : ""}</dl>`;
      case "rule": return `<p class="big">${esc(c.r.a)}</p>`;
      case "code": return `<p class="big">${esc(c.c.m)}</p>`;
    }
    return "";
  }

  /* ── Vista: Hoy ── */
  let session = null, revealed = false;

  function renderHoy() {
    if (session) return renderCard();
    const el = $("#v-hoy");
    const due = dueList(), nw = newList(), pc = pace(), L = S.log[today()] || { r: 0, n: 0 };
    const total = CARDS.length, nSeen = CARDS.filter(seen).length, nMast = CARDS.filter(mastered).length;
    const pending = due.length + nw.length;
    const more = newList(5).length > nw.length;
    if (!S.lvl && !CARDS.some(seen)) { // primera vez: antes de las tarjetas, ver de dónde parte
      el.innerHTML = `
        <section class="panel today">
          <p class="eyebrow">Antes de empezar</p>
          <h2 class="h-display">¿De dónde partes?</h2>
          <p class="lead">${DIAG_N} preguntas rápidas de todo el menú. Si ya trabajaste en un restaurante, te saltas lo que ya sabes y el examen se pone más exigente. Si eres nuevo, vas paso a paso.</p>
          <button class="btn primary big" id="diaggo">Hacer el diagnóstico · 3 minutos</button>
          <button class="link" id="diagskip">Saltar: empiezo desde cero</button>
        </section>`;
      return;
    }
    el.innerHTML = `
      <section class="panel today">
        <p class="eyebrow">${esc(pc.W.t)} · ${fmt(pc.W.from)} – ${fmt(pc.W.to)}</p>
        <h2 class="h-display">${esc(pc.W.focus)}</h2>
        <div class="counts">
          <div><b>${due.length}</b><span>repasos</span></div>
          <div><b>${nw.length}</b><span>nuevas</span></div>
          <div><b>${streak()}</b><span>días seguidos</span></div>
        </div>
        ${pending
          ? `<button class="btn primary big" id="start">Empezar sesión · ${pending} tarjeta${pending === 1 ? "" : "s"}</button>`
          : `<p class="lead">${L.r ? `Sesión de hoy terminada: ${L.r} tarjetas. Mañana el sistema te trae lo que toca repasar.` : "No tienes tarjetas pendientes hoy."}</p>
             ${more ? '<button class="btn" id="more">Aprender 5 nuevas más</button>' : ""}`}
        ${pc.behind ? `<p class="warn">Vas atrás del plan. Para ponerte al día necesitas unas ${pc.perDay} tarjetas nuevas por día; cámbialo en Plan.</p>` : ""}
        <div class="meter" role="img" aria-label="${nMast} de ${total} dominadas, ${nSeen} vistas">
          <span class="m-seen" style="width:${(nSeen / total) * 100}%"></span>
          <span class="m-mast" style="width:${(nMast / total) * 100}%"></span>
        </div>
        <p class="meter-legend"><span><i class="sw sw-mast"></i>${nMast} dominadas</span><span><i class="sw sw-seen"></i>${nSeen} vistas</span><span>${total} en total</span></p>
      </section>
      <section class="panel howto">
        <h3>Cómo funciona</h3>
        <ol>
          <li>Lee el nombre y <b>di la respuesta completa en voz alta</b> antes de voltear.</li>
          <li>Voltea y califícate con honestidad. Lo que falles vuelve mañana; lo que domines se espacia hasta 16 días.</li>
          <li>En el turno, cada platillo que lleves a mesa, recita sus ingredientes y compáralo con el plato.</li>
        </ol>
      </section>`;
  }

  function startSession(bonus = 0) {
    // Las tarjetas de complementos van al final, para que no salgan justo después de ver el platillo.
    const due = shuffle(dueList()), nw = newList(bonus).sort((a, b) => (a.kind === "comp") - (b.kind === "comp")), q = [];
    let i = 0, j = 0;
    while (i < due.length || j < nw.length) { // una nueva cada dos repasos
      if (i < due.length) q.push(due[i++]);
      if (i < due.length) q.push(due[i++]);
      if (j < nw.length) q.push(nw[j++]);
    }
    if (!q.length) return;
    session = { q, i: 0, total: q.length, again: new Set(), ok: 0, bad: 0 };
    revealed = false;
    renderCard();
  }

  function renderCard() {
    const el = $("#v-hoy"), s = session;
    if (s.i >= s.q.length) {
      session = null;
      el.innerHTML = `
        <section class="panel today">
          <p class="eyebrow">Sesión terminada</p>
          <h2 class="h-display">${s.i} tarjetas repasadas</h2>
          <div class="counts"><div><b>${s.ok}</b><span>lo sabías</span></div><div><b>${s.bad}</b><span>por reforzar</span></div><div><b>${streak()}</b><span>días seguidos</span></div></div>
          <div class="row"><button class="btn primary" data-go="examen">Hacer un examen rápido</button>${newList(5).length ? '<button class="btn" id="more">Aprender 5 nuevas más</button>' : ""}</div>
        </section>`;
      return;
    }
    const c = s.q[s.i], p = S.p[c.id];
    const tag = !p ? "Nueva" : p.b >= MASTER ? "Repaso" : "Aprendiendo";
    el.innerHTML = `
      <div class="progress" aria-hidden="true"><span style="width:${(s.i / s.q.length) * 100}%"></span></div>
      <article class="ticket">
        <header class="tk-head"><span>E${c.st} · ${esc(c.cat)}</span><span>${s.i + 1} / ${s.q.length}</span></header>
        <p class="tk-tag tag-${tag === "Nueva" ? "new" : tag === "Repaso" ? "ok" : "learn"}">${tag}</p>
        ${imgOf(c.it) ? `<img class="tk-img" src="${esc(imgOf(c.it))}" alt="Foto de ${esc(c.it.name)}" loading="lazy" decoding="async">` : ""}
        <h2 class="tk-title">${esc(c.title)}</h2>
        ${c.q ? `<p class="tk-q">${esc(c.q)}</p>` : ""}
        <div class="tk-cut" aria-hidden="true"></div>
        ${revealed ? `<div class="tk-answer" aria-live="polite">${answerHTML(c)}</div>` : '<p class="tk-say">Dilo completo en voz alta y luego voltea.</p>'}
      </article>
      <div class="actions">
        ${revealed
          ? `<button class="btn grade bad" data-g="0"><kbd>1</kbd>No me lo sabía</button>
             <button class="btn grade mid" data-g="1"><kbd>2</kbd>Dudé</button>
             <button class="btn grade good" data-g="2"><kbd>3</kbd>Lo sabía</button>`
          : '<button class="btn primary big" id="reveal"><kbd>Espacio</kbd>Ver respuesta</button>'}
      </div>
      <button class="link" id="quit">Terminar por ahora</button>`;
    if (!revealed) $("#reveal").focus({ preventScroll: true });
  }

  function grade(g) {
    const s = session, c = s.q[s.i], t = today();
    const isNew = !S.p[c.id];
    const p = S.p[c.id] || { b: 0, r: 0, l: 0 };
    if (g === 0) {
      p.b = 1; p.l++; p.due = addDays(t, 1); s.bad++;
      if (!s.again.has(c.id)) { s.again.add(c.id); s.q.push(c); } // la repites al final de la sesión
    } else if (g === 1) {
      p.b = Math.max(1, p.b - 1); p.due = addDays(t, 1);
    } else {
      p.b = Math.min(5, p.b + 1); p.due = addDays(t, INT[p.b]); s.ok++;
    }
    p.r++; p.last = t; S.p[c.id] = p;
    const L = dayLog(t); L.r++; if (isNew) L.n++;
    if (R) R.card();
    save();
    s.i++; revealed = false;
    renderCard();
  }

  /* ── Examen ── */
  let exam = null;
  const FAMILY = { "Entradas": "comida", "Ensaladas": "comida", "Sopas": "comida", "Platos fuertes": "comida", "Pastas": "comida", "Pizzas": "comida", "Niños": "comida", "Bebidas": "bebida", "Cocteles": "bebida", "Mixología": "bebida", "Para empezar": "comida", "Botanas": "comida", "Tacos": "comida", "Cortes": "comida", "Postres": "comida", "Coctelería": "bebida", "Shots": "bebida", "Aguas con licor": "bebida", "Salsas de cocina": "prep", "Preparaciones de barra": "prep", "Manual": "manual" };
  const isManual = it => MANUAL.has(it.cat);
  const FOOD = M.items.filter(it => !it.wine && !it.list && it.ing.length);
  const WINES = M.items.filter(it => it.wine);
  const LICORES = M.items.filter(it => it.cat === "Licores");
  const COMPS = uniq(M.items.filter(it => it.comp).map(it => it.comp.join(" + ")));
  const GENERIC = new Set("queso salsa mayo aceite vinagreta aderezo pasta mix con los las del para pan jugo zumo concentrado".split(" "));
  const toks = s => norm(s).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !GENERIC.has(w)).map(w => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w));
  function similar(a, b) {
    const na = norm(a), nb = norm(b);
    if (na.includes(nb) || nb.includes(na)) return true;
    const tb = new Set(toks(b));
    return toks(a).some(w => tb.has(w));
  }
  const has = (it, s) => it.ing.some(x => similar(x, s));
  const peers = it => {
    let ps = FOOD.filter(o => o.id !== it.id && o.cat === it.cat);
    if (ps.length < 4) ps = ps.concat(FOOD.filter(o => o.cat !== it.cat && FAMILY[o.cat] === FAMILY[it.cat]));
    return ps;
  };

  function qWhich(it) {
    if (it.ing.length < 3) return null;
    const shown = sample(it.ing, Math.min(4, it.ing.length));
    const ds = shuffle(peers(it)).filter(o => !shown.every(s => has(o, s))).slice(0, 3);
    if (ds.length < 3) return null;
    return { card: it.id, q: isManual(it) ? "¿A qué tema del manual pertenece todo esto?" : FAMILY[it.cat] === "prep" ? "¿Qué salsa o preparación lleva todo esto?" : "¿Qué platillo o bebida lleva todo esto?", sub: shown.join(" · "), opts: shuffle([it.name, ...ds.map(d => d.name)]), ans: it.name, why: `${it.name}: ${it.ing.join(", ")}.` };
  }
  function qHas(it, neg) {
    if (it.cat === "Tríos") return null;
    const foreign = uniq(peers(it).flatMap(o => o.ing)).filter(x => !has(it, x));
    if (foreign.length < 3 || it.ing.length < (neg ? 3 : 1)) return null;
    const man = isManual(it);
    const why = man ? `${it.name}: ${it.ing.join(", ")}.` : `${it.name} lleva: ${it.ing.join(", ")}.`;
    if (neg) { const odd = pick(foreign); return { card: it.id, q: man ? `¿Qué NO forma parte de «${it.name}»?` : `¿Qué NO lleva ${it.name}?`, opts: shuffle([...sample(it.ing, 3), odd]), ans: odd, why }; }
    const ok = pick(it.ing);
    return { card: it.id, q: man ? `¿Cuál de estos sí forma parte de «${it.name}»?` : `¿Cuál de estos sí lleva ${it.name}?`, opts: shuffle([ok, ...sample(foreign, 3)]), ans: ok, why };
  }
  function qComp(it) {
    const ans = it.comp.join(" + ");
    return { card: it.id + "~c", q: `¿Con qué complementos sale ${it.name}?`, opts: shuffle([ans, ...sample(COMPS.filter(x => x !== ans), 3)]), ans, why: `${it.name} sale con: ${ans}.` };
  }
  function qWine(it) {
    const why = `${it.name}: ${it.origin} · uva ${it.grape} · ${it.notes}.`;
    if (Math.random() < 0.5) {
      const country = s => norm(s.split(",").pop().trim());
      const ds = uniq(WINES.map(w => w.origin)).filter(o => country(o) !== country(it.origin));
      return { card: it.id, q: `¿De dónde es el ${it.name}?`, opts: shuffle([it.origin, ...sample(ds, 3)]), ans: it.origin, why };
    }
    const g = norm(it.grape);
    const ds = uniq(WINES.map(w => w.grape)).filter(x => !norm(x).includes(g) && !g.includes(norm(x)));
    return { card: it.id, q: `¿De qué uva es el ${it.name}?`, opts: shuffle([it.grape, ...sample(ds, 3)]), ans: it.grape, why };
  }
  function qList(it) {
    if (it.cat === "Licores") {
      const brand = pick(it.ing);
      return { card: it.id, q: `¿En qué grupo de licores está ${brand}?`, opts: shuffle([it.name, ...sample(LICORES.filter(o => o.id !== it.id).map(o => o.name), 3)]), ans: it.name, why: `${it.name}: ${it.ing.join(", ")}.` };
    }
    const art = M.items.find(o => o.id === "artesanales"), reg = M.items.find(o => o.id === "cervezas");
    const ans = pick(art.ing);
    return { card: it.id, q: "¿Cuál es cerveza artesanal?", opts: shuffle([ans, ...sample(reg.ing, 3)]), ans, why: `Artesanales: ${art.ing.join(", ")}.` };
  }
  function qCode(code) {
    const why = M.codes.map(x => `${x.c} = ${x.m}`).join(" · ");
    if (Math.random() < 0.5) return { card: "code" + code.c, q: `En la comanda, ¿qué significa ${code.c}?`, opts: shuffle(M.codes.map(x => x.m)), ans: code.m, why };
    return { card: "code" + code.c, q: `¿Qué código marcas para «${code.m.toLowerCase()}»?`, opts: shuffle(M.codes.map(x => x.c)), ans: code.c, why };
  }
  // El nivel cambia qué tipo de pregunta sale primero: "¿cuál sí lleva?" es la más fácil y "¿cuál NO lleva?" la más exigente.
  // mix = true (diagnóstico) ignora el nivel y las mezcla.
  function makeQ(c, mix = false) {
    switch (c.kind) {
      case "dish": {
        const easy = () => qHas(c.it, false), which = () => qWhich(c.it), hard = () => qHas(c.it, true);
        const lvl = !mix && S.lvl ? S.lvl.n : "";
        const order = lvl === "exp" ? [hard, which, easy] : lvl === "nuevo" ? [easy, which, hard] : shuffle([which, easy, hard]);
        for (const f of order) { const q = f(); if (q) return q; }
        return null;
      }
      case "comp": return qComp(c.it);
      case "wine": return qWine(c.it);
      case "list": return qList(c.it);
      case "code": return qCode(c.c);
    }
    return null;
  }

  const SCOPES = () => [
    { v: "seen", t: `Lo que ya estudié (${CARDS.filter(seen).length} tarjetas)`, pool: () => CARDS.filter(seen) },
    { v: "week", t: `Etapas de esta semana`, pool: () => CARDS.filter(c => PLAN[weekIdx()].st.includes(c.st)) },
    { v: "all", t: "Todo el menú", pool: () => CARDS },
    ...M.stages.map(s => ({ v: "s" + s.n, t: `Etapa ${s.n} · ${s.t}`, pool: () => stageCards(s.n) }))
  ];
  let examScope = null;

  /* ── EXPERIMENTO: resultados del examen por área (categoría del menú) ── */
  // Cada pregunta trae el id de su tarjeta (q.card); la categoría de la tarjeta es el área.
  const areaOf = id => { const cat = (BY_ID[id] || {}).cat || "Otros"; return cat === "Códigos" ? "Códigos de comanda" : cat; };
  const AREA_LOW = 0.6; // menos de 60 % de aciertos = área para reforzar
  function byArea(qs, misses) {
    const m = new Map(), bad = new Set(misses);
    qs.forEach(q => {
      const cat = areaOf(q.card), a = m.get(cat) || { cat, ok: 0, n: 0 };
      a.n++; if (!bad.has(q)) a.ok++;
      m.set(cat, a);
    });
    return [...m.values()].sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n);
  }
  function areaBarsHTML(areas) {
    return `<ul class="bars areas">${areas.map(a => {
      const p = a.n ? a.ok / a.n : 0, low = p < AREA_LOW;
      return `<li${low ? ' class="low"' : ""}><span class="b-name">${esc(a.cat)}</span><span class="bar" role="img" aria-label="${esc(a.cat)}: ${a.ok} de ${a.n} correctas${low ? ", para reforzar" : ""}"><span class="${low ? "m-low" : "m-mast"}" style="width:${Math.max(p ? 4 : 0, p * 100)}%"></span></span><span class="b-num">${a.ok}/${a.n}</span></li>`;
    }).join("")}</ul>`;
  }
  function areaSection(areas, title) {
    if (areas.length < 2) return "";
    const low = areas.filter(a => a.ok / a.n < AREA_LOW).map(a => a.cat);
    return `<section class="chart"><h4>${esc(title)}</h4>${areaBarsHTML(areas)}
      ${low.length ? `<p class="note">Para reforzar: ${low.map(esc).join(", ")}.</p>` : '<p class="note">Ningún área por debajo del 60 %.</p>'}</section>`;
  }

  function renderExam() {
    const el = $("#v-examen");
    if (exam) return renderQuestion();
    const scopes = SCOPES();
    if (!examScope) examScope = CARDS.filter(seen).length >= 8 ? "seen" : "week";
    const hist = S.ex.slice(-5).reverse();
    el.innerHTML = `
      <section class="panel">
        <p class="eyebrow">Examen</p>
        <h2 class="h-display">10 preguntas, como te las haría un cliente</h2>
        <p class="lead">Opción múltiple sobre platillos, cocteles, preparaciones y el manual de servicio. Lo que falles se agrega a tu repaso de hoy.</p>
        <div class="field">
          <label for="scope">¿De qué parte del menú?</label>
          <select id="scope">${scopes.map(s => `<option value="${s.v}"${s.v === examScope ? " selected" : ""}>${esc(s.t)}</option>`).join("")}</select>
        </div>
        <button class="btn primary big" id="examgo">Empezar examen</button>
        <p class="note" id="examerr" hidden></p>
      </section>
      ${hist.length ? `<section class="panel"><h3>Últimos exámenes</h3><ul class="hist">${hist.map(h => `<li><span>${fmt(h.d)}</span><span>${esc(h.t)}</span><b>${h.s}/${h.n}</b></li>`).join("")}</ul></section>` : ""}`;
  }

  function startExam() {
    const sc = SCOPES().find(s => s.v === examScope) || SCOPES()[2];
    const qs = [], used = new Set();
    for (const c of shuffle(sc.pool())) {
      const base = c.id.replace("~c", "");
      if (used.has(base)) continue;
      const q = makeQ(c);
      if (q) { qs.push(q); used.add(base); }
      if (qs.length === 10) break;
    }
    if (qs.length < 4) {
      const e = $("#examerr"); e.hidden = false;
      e.textContent = "Todavía no hay suficientes tarjetas en esa parte. Elige «Etapas de esta semana» o «Todo el menú».";
      return;
    }
    exam = { qs, i: 0, score: 0, picked: null, misses: [], title: sc.t.replace(/ \(.*\)$/, "") };
    renderQuestion();
  }

  /* ── Examen diagnóstico: de dónde parte cada persona ── */
  // 10 preguntas repartidas entre todas las etapas. Con 7 o más aciertos la persona entra como "con experiencia":
  // lo que acertó ya no le sale como nuevo, ve más tarjetas por día y el examen le pone las preguntas difíciles.
  const LEVEL = {
    nuevo: { t: "Vas paso a paso", d: "Empiezas desde la etapa 1, con 8 tarjetas nuevas por día y preguntas que van de menos a más." },
    exp: { t: "Ya traes experiencia", d: "Lo que acertaste ya no te sale como nuevo, ves 15 tarjetas nuevas por día y el examen te pone las preguntas más exigentes." }
  };
  const DIAG_N = 10, DIAG_PASS = 7;
  function diagPool() { // una carta de cada etapa por vuelta, para que el diagnóstico cubra todo el menú
    const byStage = M.stages.map(s => shuffle(stageCards(s.n))), out = [];
    for (let k = 0; out.length < CARDS.length; k++) {
      const row = byStage.map(a => a[k]).filter(Boolean);
      if (!row.length) break;
      out.push(...shuffle(row));
    }
    return out;
  }
  function startDiag() {
    const qs = [], used = new Set();
    for (const c of diagPool()) {
      const base = c.id.replace("~c", "");
      if (used.has(base)) continue;
      const q = makeQ(c, true);
      if (q) { qs.push(q); used.add(base); }
      if (qs.length === DIAG_N) break;
    }
    if (!qs.length) return;
    exam = { qs, i: 0, score: 0, picked: null, misses: [], hits: [], diag: true, title: "Diagnóstico" };
    go("examen");
  }
  function skipDiag() {
    S.lvl = { n: "nuevo", s: null, of: 0, d: today() };
    S.newPer = 8;
    save();
    renderHoy();
  }
  function finishDiag(x) {
    const n = x.score >= Math.ceil(x.qs.length * DIAG_PASS / DIAG_N) ? "exp" : "nuevo", t = today();
    S.lvl = { n, s: x.score, of: x.qs.length, d: t };
    S.newPer = n === "exp" ? 15 : 8;
    // Con experiencia, lo que acertó entra directo a repaso (en 2 días) en lugar de salir como tarjeta nueva.
    if (n === "exp") x.hits.forEach(id => { if (!S.p[id]) S.p[id] = { b: 2, r: 1, l: 0, due: addDays(t, INT[2]), last: t }; });
    const areas = byArea(x.qs, x.misses);
    S.ex.push({ d: t, s: x.score, n: x.qs.length, t: x.title, a: areas.map(a => [a.cat, a.ok, a.n]) });
    S.ex = S.ex.slice(-30);
    save();
    if (R) R.saveExam(x.score, x.qs.length, x.title);
    exam = null;
    $("#v-examen").innerHTML = `
      <section class="panel">
        <p class="eyebrow">Diagnóstico · ${x.score} de ${x.qs.length}</p>
        <h2 class="h-display">${esc(LEVEL[n].t)}</h2>
        <p class="lead">${esc(LEVEL[n].d)}</p>
        ${areaSection(areas, "Tus resultados por área")}
        ${x.misses.length ? `<h3>Para que lo vayas viendo</h3><ul class="misses">${x.misses.map(m => `<li><p class="mq">${esc(m.q)}${m.sub ? ` <span class="muted">(${esc(m.sub)})</span>` : ""}</p><p class="ma">${esc(m.ans)}</p></li>`).join("")}</ul>` : ""}
        <p class="note">Puedes repetir el diagnóstico cuando quieras desde Plan.</p>
        <button class="btn primary big" data-go="hoy">Empezar mi primera sesión</button>
      </section>`;
  }

  function renderQuestion() {
    const el = $("#v-examen"), x = exam;
    if (x.i >= x.qs.length && x.diag) return finishDiag(x);
    if (x.i >= x.qs.length) {
      const areas = byArea(x.qs, x.misses);
      S.ex.push({ d: today(), s: x.score, n: x.qs.length, t: x.title, a: areas.map(a => [a.cat, a.ok, a.n]) });
      S.ex = S.ex.slice(-30);
      save();
      if (R) R.saveExam(x.score, x.qs.length, x.title);
      exam = null;
      el.innerHTML = `
        <section class="panel">
          <p class="eyebrow">Resultado</p>
          <h2 class="h-display">${x.score} de ${x.qs.length}</h2>
          <p class="lead">${x.score === x.qs.length ? "Perfecto. Esa parte del menú ya la traes." : x.score >= x.qs.length * 0.8 ? "Muy bien. Revisa las que fallaste abajo." : "Hay que reforzar. Las que fallaste ya están en tu repaso de hoy."}</p>
          ${areaSection(areas, "Tus resultados por área")}
          ${x.misses.length ? `<ul class="misses">${x.misses.map(m => `<li><p class="mq">${esc(m.q)}${m.sub ? ` <span class="muted">(${esc(m.sub)})</span>` : ""}</p><p class="ma">${esc(m.ans)}</p></li>`).join("")}</ul>` : ""}
          <div class="row"><button class="btn primary" id="examagain">Otra ronda</button><button class="btn" data-go="hoy">Ir a mi sesión de hoy</button></div>
        </section>`;
      return;
    }
    const q = x.qs[x.i], done = x.picked !== null;
    el.innerHTML = `
      <div class="progress" aria-hidden="true"><span style="width:${(x.i / x.qs.length) * 100}%"></span></div>
      <article class="panel quiz">
        <p class="eyebrow">${x.diag ? "Diagnóstico · " : ""}Pregunta ${x.i + 1} de ${x.qs.length}${x.diag ? "" : ` · ${x.score} correctas`}</p>
        <h2 class="quiz-q">${esc(q.q)}</h2>
        ${q.sub ? `<p class="quiz-sub">${esc(q.sub)}</p>` : ""}
        <div class="opts">${q.opts.map((o, k) => {
          const cls = !done ? "" : o === q.ans ? " right" : k === x.picked ? " wrong" : " dim";
          return `<button class="opt${cls}" data-k="${k}"${done ? " disabled" : ""}><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`;
        }).join("")}</div>
        ${done ? `<p class="why" aria-live="polite">${esc(q.why)}</p>` : ""}
      </article>
      ${done ? `<div class="actions"><button class="btn primary big" id="nextq"><kbd>Enter</kbd>${x.i + 1 < x.qs.length ? "Siguiente" : "Ver resultado"}</button></div>` : ""}
      <button class="link" id="examquit">Salir del examen</button>`;
    if (done) $("#nextq").focus({ preventScroll: true });
  }

  function choose(k) {
    const x = exam, q = x.qs[x.i];
    if (x.picked !== null) return;
    x.picked = k;
    if (q.opts[k] === q.ans) { x.score++; if (x.hits) x.hits.push(q.card); }
    else {
      x.misses.push(q);
      const p = S.p[q.card];
      if (p) { p.b = 1; p.due = today(); save(); }
    }
    renderQuestion();
  }

  /* ── Guía ── */
  const CAM_ICO = '<svg class="ico-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const STLABEL = { new: "Sin estudiar", learn: "Aprendiendo", ok: "Dominado" };
  function itemState(it) {
    const cs = CARDS.filter(c => c.it === it);
    if (cs.length && cs.every(mastered)) return "ok";
    return cs.some(seen) ? "learn" : "new";
  }
  function itemRow(it) {
    const st = itemState(it);
    const text = norm([it.name, it.alias, it.desc, ...it.ing || [], ...it.comp || [], it.gar, it.esc, it.vaso, it.prep, it.origin, it.grape, it.notes, it.note].filter(Boolean).join(" "));
    const img = imgOf(it);
    const body = it.wine
      ? `<p class="ri-ing">${esc(it.origin)} · <b>${esc(it.grape)}</b></p><p class="ri-ing muted">${esc(it.notes)}</p>`
      : it.ing.length ? `<p class="ri-ing">${it.ing.map(esc).join('<span class="sep"> · </span>')}</p>` : "";
    const meta = [];
    if (it.comp) meta.push(`<span class="pill">Sale con: ${esc(it.comp.join(" + "))}</span>`);
    if (it.gar) meta.push(`<span class="pill soft">Garnitura: ${esc(it.gar)}</span>`);
    if (it.esc) meta.push(`<span class="pill soft">Escarcha: ${esc(it.esc)}</span>`);
    if (it.vaso) meta.push(`<span class="pill soft">Vaso: ${esc(it.vaso)}</span>`);
    if (it.copa) meta.push('<span class="pill soft">También por copa</span>');
    if (it.alias) meta.push(`<span class="pill soft">En la tabla: ${esc(it.alias)}</span>`);
    if (it.note) meta.push(`<span class="pill warn">${esc(it.note)}</span>`);
    const proc = procHTML(it);
    const fid = esc(it.id);
    const cam = ADMIN && !it.wine && !it.list ? `<p class="ri-cam">
        <label class="chip cam" for="cam-${fid}">${CAM_ICO}${img ? "Cambiar foto" : "Tomar foto"}</label>
        <input id="cam-${fid}" type="file" accept="image/*" capture="environment" data-photo="${fid}" hidden>
        <label class="chip" for="gal-${fid}">Desde galería</label>
        <input id="gal-${fid}" type="file" accept="image/*" data-photo="${fid}" hidden>
        ${localPhoto(it) ? `<button class="chip" data-unphoto="${fid}">Quitar foto</button>` : ""}
      </p>` : "";
    return `<div class="row-i${img ? " with-img" : ""}" data-text="${esc(text)}">${img ? `<img class="ri-img" src="${esc(img)}" alt="Foto de ${esc(it.name)}" loading="lazy" decoding="async">` : ""}<p class="ri-name"><i class="st st-${st}" title="${STLABEL[st]}"></i><span class="sr">${STLABEL[st]}: </span>${esc(it.name)}</p>${it.desc ? `<p class="ri-desc">${esc(it.desc)}</p>` : ""}${body}${meta.length ? `<p class="ri-meta">${meta.join("")}</p>` : ""}${proc ? `<details class="ri-proc"><summary>Cómo se monta</summary>${proc}</details>` : ""}${cam}</div>`;
  }
  function guideHTML() {
    const lastSt = {};
    M.items.forEach(it => { lastSt[it.cat] = Math.max(lastSt[it.cat] || 0, it.st); });
    return M.stages.map(s => {
      const items = M.items.filter(it => it.st === s.n);
      let h = `<section class="g-stage" id="e${s.n}"><header class="g-sh"><span class="g-num">Etapa ${s.n}</span><h2>${esc(s.t)}</h2></header>`;
      uniq(items.map(it => it.cat)).forEach(cat => {
        h += `<div class="g-cat"><h3>${esc(cat)}</h3>${items.filter(it => it.cat === cat).map(itemRow).join("")}`;
        if (lastSt[cat] === s.n && M.hints[cat]) h += `<aside class="hint"><p class="hint-t">Patrones para memorizar</p><ul>${M.hints[cat].map(x => `<li>${esc(x)}</li>`).join("")}</ul></aside>`;
        h += "</div>";
      });
      if (s.n === 10) {
        h += `<div class="g-cat"><h3>Códigos de marcaje</h3>${M.codes.map(c => `<div class="row-i code-row" data-text="${esc(norm(c.c + " " + c.m))}"><p class="ri-name"><span class="code">${esc(c.c)}</span>${esc(c.m)}</p></div>`).join("")}
          <p class="note">La Etapa 10 del manual (Secuencia de servicio) está en blanco. Pide ese contenido a tu capacitador y agrégalo a tus notas.</p></div>`;
      }
      const rules = M.rules.filter(r => r.st === s.n);
      if (rules.length) h += `<div class="g-cat"><h3>Reglas</h3>${rules.map(r => `<div class="row-i" data-text="${esc(norm(r.q + " " + r.a))}"><p class="ri-name">${esc(r.q)}</p><p class="ri-ing">${esc(r.a)}</p></div>`).join("")}</div>`;
      return h + "</section>";
    }).join("");
  }
  let guideQuery = "";
  function renderGuia() {
    $("#v-guia").innerHTML = `
      <div class="g-tools">
        <label class="sr" for="gq">Buscar en el menú</label>
        <input id="gq" type="search" placeholder="Busca platillo o ingrediente: pulpo, mezcal, Tajín…" autocomplete="off" value="${esc(guideQuery)}">
        <nav class="g-nav" aria-label="Etapas">${M.stages.map(s => `<button class="chip" data-jump="e${s.n}">E${s.n}</button>`).join("")}</nav>
        <p class="g-count" id="gcount" aria-live="polite"></p>
      </div>
      ${DOCS.length ? `<section class="panel docs">
        <h3>Documentos del restaurante</h3>
        <p class="note">Se abren aparte y siempre muestran la versión más reciente.</p>
        <ul class="doc-list">${DOCS.map(d => `<li><a class="doc" href="${esc(safeUrl(d.url))}" target="_blank" rel="noopener"><span class="doc-t">${esc(d.t)}</span>${d.d ? `<span class="muted">${esc(d.d)}</span>` : ""}<span class="doc-go" aria-hidden="true">↗</span></a></li>`).join("")}</ul>
      </section>` : ""}
      <div id="glist">${guideHTML()}</div>`;
    if (guideQuery) filterGuide(guideQuery);
  }
  function filterGuide(q) {
    guideQuery = q;
    const n = norm(q.trim());
    let count = 0;
    $$("#glist .row-i").forEach(r => { const show = !n || r.dataset.text.includes(n); r.hidden = !show; if (show && n) count++; });
    $$("#glist .hint, #glist .g-cat > .note").forEach(h => { h.hidden = !!n; });
    $$("#glist .g-cat").forEach(c => { c.hidden = !!n && !c.querySelector(".row-i:not([hidden])"); });
    $$("#glist .g-stage").forEach(s => { s.hidden = !!n && !s.querySelector(".row-i:not([hidden])"); });
    $("#gcount").textContent = n ? `${count} resultado${count === 1 ? "" : "s"} con «${q.trim()}»` : "";
  }

  /* ── Plan ── */
  let confirmReset = false;
  function renderPlan() {
    const t = today(), pc = pace(), left = daysBetween(t, PLAN[PLAN.length - 1].from);
    const nSeen = CARDS.filter(seen).length, nMast = CARDS.filter(mastered).length;
    const weeks = PLAN.map((w, i) => {
      const cs = CARDS.filter(c => w.st.includes(c.st));
      const allSeen = cs.length && cs.every(seen);
      const chip = i === pc.w ? '<span class="chip on">Ahora</span>' : i < pc.w ? (allSeen || !cs.length ? '<span class="chip ok">Completa</span>' : '<span class="chip warn">Pendiente</span>') : '<span class="chip">Próxima</span>';
      const bars = w.st.map(n => {
        const sc = stageCards(n), v = sc.filter(seen).length, m = sc.filter(mastered).length;
        return `<li><span class="b-name">E${n} · ${esc(M.stages[n - 1].t)}</span><span class="bar" role="img" aria-label="${m} de ${sc.length} dominadas"><span class="m-seen" style="width:${(v / sc.length) * 100}%"></span><span class="m-mast" style="width:${(m / sc.length) * 100}%"></span></span><span class="b-num">${m}/${sc.length}</span></li>`;
      }).join("");
      return `<li class="wk${i === pc.w ? " now" : ""}"><div class="wk-h"><b>${esc(w.t)}</b><span class="muted">${fmt(w.from)}${i === PLAN.length - 1 ? " en adelante" : ` – ${fmt(w.to)}`}</span>${chip}</div><p class="wk-f">${esc(w.focus)}</p>${bars ? `<ul class="bars">${bars}</ul>` : ""}</li>`;
    }).join("");
    const opts = [6, 8, 10, 12, 15, 20].map(n => `<option value="${n}"${n === S.newPer ? " selected" : ""}>${n} nuevas por día</option>`).join("");
    $("#v-plan").innerHTML = `
      <section class="panel">
        <p class="eyebrow">${left > 0 ? `Faltan ${left} días para terminar tu plan` : "Plan terminado: toca mantener"}</p>
        <h2 class="h-display">Plan de 4 semanas</h2>
        <div class="counts"><div><b>${nMast}</b><span>dominadas</span></div><div><b>${nSeen}</b><span>vistas</span></div><div><b>${CARDS.length}</b><span>en total</span></div></div>
        <ol class="weeks">${weeks}</ol>
      </section>
      <section class="panel">
        <h3>Tu nivel</h3>
        ${S.lvl
          ? `<p><b>${esc(LEVEL[S.lvl.n].t)}</b>${S.lvl.of ? ` · diagnóstico del ${fmt(S.lvl.d)}: ${S.lvl.s} de ${S.lvl.of}` : " · elegiste empezar desde cero"}</p><p class="note">${esc(LEVEL[S.lvl.n].d)}</p>`
          : '<p class="note">Todavía no haces el diagnóstico. Sirve para saltarte lo que ya sabes.</p>'}
        <button class="btn ghost" id="diaggo">${S.lvl ? "Repetir diagnóstico" : "Hacer diagnóstico"}</button>
      </section>
      <section class="panel">
        <h3>Ritmo</h3>
        <div class="field">
          <label for="newper">Tarjetas nuevas por día</label>
          <select id="newper">${opts}</select>
        </div>
        <p class="note">${pc.pending ? `Para terminar las etapas de ${esc(pc.W.t.toLowerCase())} a tiempo te conviene ver unas <b>${pc.perDay}</b> nuevas por día.` : "Vas al día con las etapas de esta semana."}</p>
      </section>
      <section class="panel howto">
        <h3>Rutina diaria · 15 a 20 minutos</h3>
        <ol>
          <li><b>Hoy:</b> termina tu sesión de tarjetas. Primero los repasos, luego las nuevas.</li>
          <li><b>En voz alta:</b> di la respuesta completa antes de voltear. Recordar cuesta más que leer, y por eso se queda.</li>
          <li><b>Guía:</b> después de la sesión, lee los «Patrones» de la categoría que estás viendo.</li>
          <li><b>En el turno:</b> con cada plato que lleves, recita sus ingredientes y compáralo con lo que ves.</li>
          <li><b>Domingo:</b> examen de 10 preguntas de «Lo que ya estudié».</li>
        </ol>
      </section>
      <section class="panel">
        <h3>Progreso</h3>
        <p class="note" id="sync2">${esc($("#sync").textContent)}</p>
        ${R && !R.demo ? `<p class="note">Sesión: <b>${esc(R.email)}</b> · ${esc(R.org)}</p><button class="btn ghost" id="logout">Cerrar sesión</button>` : ""}
        ${confirmReset
          ? '<p class="warn">Esto borra todas tus tarjetas y exámenes. No se puede deshacer.</p><div class="row"><button class="btn danger" id="resetyes">Sí, borrar todo</button><button class="btn" id="resetno">Cancelar</button></div>'
          : '<button class="btn ghost" id="reset">Borrar mi progreso</button>'}
      </section>`;
  }

  /* ── Equipo (solo administrador): frecuencia, tiempo y resultados de cada persona ── */
  let team = null, teamErr = "", teamMsg = "", teamLoading = false;
  async function loadTeam() {
    if (teamLoading) return;
    teamLoading = true;
    try { team = await R.team(); teamErr = ""; } catch (e) { team = []; teamErr = e.message; }
    teamLoading = false;
    if (current === "equipo") renderEquipo();
  }
  function renderEquipo() {
    const el = $("#v-equipo");
    if (!team) { el.innerHTML = '<section class="panel"><p class="lead">Cargando a tu equipo…</p></section>'; loadTeam(); return; }
    const active = team.filter(r => r.activo).length;
    el.innerHTML = `
      <section class="panel">
        <p class="eyebrow">${esc(R.org)} · ${active} de ${R.limite ?? "?"} usuarios activos</p>
        <h2 class="h-display">Equipo</h2>
        ${teamErr ? `<p class="warn">${esc(teamErr)}</p>` : ""}
        ${teamMsg ? `<p class="note" aria-live="polite">${esc(teamMsg)}</p>` : ""}
        <div class="table-wrap"><table class="team">
          <thead><tr><th>Persona</th><th>Último acceso</th><th>Días activos<br>7 / 30</th><th>Minutos</th><th>Dominadas</th><th>Último examen</th><th><span class="sr">Acción</span></th></tr></thead>
          <tbody>${team.map(r => `<tr class="${r.activo ? "" : "off"}">
            <td><b>${esc(r.nombre || r.correo)}</b><span class="muted">${esc([r.nombre ? r.correo : "", r.rol === "admin" ? "admin" : "", r.activo ? "" : "inactivo"].filter(Boolean).join(" · ")) || "&nbsp;"}</span></td>
            <td>${r.ultimo_acceso ? fmt(r.ultimo_acceso) : "Nunca"}</td>
            <td>${r.dias_7} / ${r.dias_30}</td>
            <td>${r.minutos}</td>
            <td>${r.total ? Math.round((r.dominadas / r.total) * 100) + "%" : "—"}</td>
            <td>${esc(r.ultimo_examen || "—")}</td>
            <td class="td-act"><button class="chip on-soft" data-usage="${esc(r.miembro_id)}">Ver uso</button><button class="chip" data-toggle="${esc(r.miembro_id)}" data-on="${r.activo ? 1 : 0}">${r.activo ? "Desactivar" : "Activar"}</button></td>
          </tr>`).join("")}</tbody>
        </table></div>
        <div class="row"><button class="btn" id="csv">Descargar CSV</button><button class="btn ghost" id="teamreload">Actualizar</button></div>
      </section>
      <section class="panel">
        <h3>Dar de alta</h3>
        <form id="addform" class="field">
          <label for="newmail">Correo de Google de la persona</label>
          <input id="newmail" type="email" required placeholder="nombre@gmail.com" autocomplete="off">
          <label for="newrol">Rol</label>
          <select id="newrol"><option value="personal">Personal</option><option value="admin">Administrador</option></select>
          <button class="btn primary" type="submit">Dar de alta</button>
        </form>
        <p class="note">Cada persona activa ocupa un lugar de la licencia. Desactiva a quien ya no trabaje aquí para liberar su lugar; su historial se conserva.</p>
      </section>`;
  }
  /* ── EXPERIMENTO: uso de cada persona en gráficas (abre desde "Ver uso" en Equipo) ── */
  // Gráficas en SVG, sin librerías, para que abran sin señal. Colores: el verde de la app en tres tonos (de claro a oscuro).
  const svgEsc = esc;
  function donutSVG(parts, label) {
    const tot = parts.reduce((s, p) => s + p.v, 0) || 1, R0 = 54, R1 = 34, C = 64;
    let a = -Math.PI / 2;
    const arcs = parts.filter(p => p.v > 0).map(p => {
      const sweep = (p.v / tot) * Math.PI * 2, gap = parts.filter(x => x.v > 0).length > 1 ? 0.035 : 0;
      const a0 = a + gap / 2, a1 = a + sweep - gap / 2; a += sweep;
      if (sweep >= Math.PI * 2 - 1e-6) return `<circle cx="${C}" cy="${C}" r="${(R0 + R1) / 2}" fill="none" stroke="${p.c}" stroke-width="${R0 - R1}"><title>${svgEsc(p.t)}: ${p.v}</title></circle>`;
      const pt = (r, t) => `${(C + r * Math.cos(t)).toFixed(2)} ${(C + r * Math.sin(t)).toFixed(2)}`;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      return `<path d="M ${pt(R0, a0)} A ${R0} ${R0} 0 ${big} 1 ${pt(R0, a1)} L ${pt(R1, a1)} A ${R1} ${R1} 0 ${big} 0 ${pt(R1, a0)} Z" fill="${p.c}"><title>${svgEsc(p.t)}: ${p.v} (${Math.round(100 * p.v / tot)}%)</title></path>`;
    }).join("");
    return `<svg class="donut" viewBox="0 0 128 128" role="img" aria-label="${svgEsc(label)}">${arcs}
      <text x="${C}" y="${C - 2}" text-anchor="middle" class="d-big">${Math.round(100 * parts[0].v / tot)}%</text>
      <text x="${C}" y="${C + 14}" text-anchor="middle" class="d-sm">${svgEsc(parts[0].t.toLowerCase())}</text></svg>`;
  }
  function barsSVG(vals, labels, { max, unit, aria, hi = -1 }) {
    const W = 320, H = 140, P = { t: 18, r: 6, b: 22, l: 28 }, n = vals.length;
    const top = max || Math.max(1, ...vals), iw = W - P.l - P.r, ih = H - P.t - P.b, bw = iw / n, gap = 2;
    const y = v => P.t + ih - (v / top) * ih;
    const grid = [0, top / 2, top].map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" class="${v ? "gl" : "base"}"/><text x="${P.l - 5}" y="${y(v) + 3}" text-anchor="end" class="ax">${Math.round(v)}</text>`).join("");
    const bars = vals.map((v, i) => {
      const x = P.l + i * bw + gap / 2, w = bw - gap, h = Math.max(v ? 2 : 0, (v / top) * ih);
      const r = Math.min(4, w / 2, h);
      const path = h ? `M ${x} ${P.t + ih} V ${P.t + ih - h + r} Q ${x} ${P.t + ih - h} ${x + r} ${P.t + ih - h} H ${x + w - r} Q ${x + w} ${P.t + ih - h} ${x + w} ${P.t + ih - h + r} V ${P.t + ih} Z` : "";
      return `<g class="bar-g"><rect x="${P.l + i * bw}" y="${P.t}" width="${bw}" height="${ih}" class="hit"/>${path ? `<path d="${path}" class="${i === hi ? "b-hi" : "b"}"/>` : ""}<title>${svgEsc(labels[i])}: ${v} ${unit}</title></g>`;
    }).join("");
    const step = Math.ceil(n / 7);
    const xl = labels.map((l, i) => (i % step === 0 || i === n - 1) && !(i !== n - 1 && n - 1 - i < step) ? `<text x="${P.l + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" class="ax">${svgEsc(l.split(" ")[0])}</text>` : "").join("");
    return `<svg class="bars-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${svgEsc(aria)}">${grid}${bars}${xl}</svg>`;
  }
  // Modo demostración: detalle inventado pero coherente con los totales de la tabla. Con un restaurante real
  // se pediría a la base (R.usage); mientras no exista esa función, solo se muestran los totales.
  function demoUsage(r) {
    let s = [...String(r.miembro_id)].reduce((a, c) => a + c.charCodeAt(0) * 97, 7);
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const days = [], t = new Date();
    const activeDays = Math.round((r.dias_30 / 30) * 14);
    const perDay = activeDays ? r.minutos / Math.max(r.dias_30, 1) : 0;
    for (let i = 13; i >= 0; i--) {
      const d = new Date(t); d.setDate(t.getDate() - i);
      const on = i < 7 ? rnd() < r.dias_7 / 7 : rnd() < activeDays / 14;
      days.push({ d: ymd(d), m: on ? Math.max(3, Math.round(perDay * (0.5 + rnd()))) : 0 });
    }
    const last = parseInt(r.ultimo_examen, 10) || 0;
    const exams = Array.from({ length: r.num_examenes }, (_, i) => i === r.num_examenes - 1 ? last : Math.max(2, Math.min(10, Math.round(last - (r.num_examenes - 1 - i) * (0.6 + rnd())))));
    const diag = r.num_examenes ? Math.max(1, Math.min(10, (exams[0] || last) - 1 - Math.round(rnd() * 2))) : null;
    // Aciertos por área sumando todos sus exámenes, con las categorías reales del menú (las que más platillos tienen).
    const avg = exams.length ? exams.reduce((a, b) => a + b, 0) / exams.length / 10 : 0;
    const count = {};
    M.items.forEach(it => { count[it.cat] = (count[it.cat] || 0) + 1; });
    const cats = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 7);
    const areas = exams.length ? cats.map(cat => {
      const n = Math.max(2, Math.round(exams.length * (1 + rnd() * 2)));
      const p = Math.max(0.1, Math.min(1, avg + (rnd() - 0.5) * 0.6));
      return { cat, ok: Math.round(p * n), n };
    }).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n) : [];
    return { days, exams, diag, areas };
  }
  async function openUsage(id) {
    const r = (team || []).find(x => String(x.miembro_id) === String(id));
    if (!r) return;
    let u = null, demo = false;
    if (R.usage) { try { u = await R.usage(id); } catch (e) { u = null; } }
    else if (R.demo) { u = demoUsage(r); demo = true; }
    const learning = Math.max(0, r.vistas - r.dominadas), unseen = Math.max(0, r.total - r.vistas);
    const C1 = "var(--accent)", C2 = "color-mix(in srgb, var(--accent) 45%, var(--surface))", C3 = "var(--line)";
    const parts = [{ t: "Dominadas", v: r.dominadas, c: C1 }, { t: "Aprendiendo", v: learning, c: C2 }, { t: "Sin ver", v: unseen, c: C3 }];
    const lvl = u && u.diag != null ? (u.diag >= DIAG_PASS ? "exp" : "nuevo") : null;
    const days = u ? u.days : [], mins = days.map(d => d.m), labs = days.map(d => fmt(d.d));
    const exams = u ? u.exams : [];
    const areas = u && Array.isArray(u.areas) ? u.areas : [];
    const avg = days.filter(d => d.m).length ? Math.round(mins.reduce((a, b) => a + b, 0) / days.filter(d => d.m).length) : 0;
    const box = document.createElement("div");
    box.className = "sheet-backdrop";
    box.innerHTML = `
      <div class="sheet usage" role="dialog" aria-modal="true" aria-labelledby="usageT">
        <div class="row-sp"><div><p class="eyebrow">Uso de la app${demo ? " · datos de ejemplo" : ""}</p><h3 id="usageT">${esc(r.nombre || r.correo)}</h3></div><button class="icon-btn" id="usageX" aria-label="Cerrar"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="tiles">
          <div><b>${r.minutos}</b><span>minutos en total</span></div>
          <div><b>${r.dias_7}<small>/7</small></b><span>días activos esta semana</span></div>
          <div><b>${esc((r.ultimo_examen || "—").replace("/", " / "))}</b><span>último examen</span></div>
          <div><b>${u && u.diag != null ? `${u.diag}<small>/10</small>` : "—"}</b><span>${lvl ? esc(LEVEL[lvl].t) : "diagnóstico"}</span></div>
        </div>
        <section class="chart">
          <h4>Tarjetas del menú</h4>
          <div class="donut-row">${donutSVG(parts, `Tarjetas: ${r.dominadas} dominadas, ${learning} aprendiendo, ${unseen} sin ver`)}
            <ul class="legend">${parts.map(p => `<li><i style="background:${p.c}"></i><span>${p.t}</span><b>${p.v}</b></li>`).join("")}</ul></div>
        </section>
        ${u ? `
        <section class="chart">
          <div class="row-sp"><h4>Minutos por día · últimos 14 días</h4><span class="muted">promedio ${avg} min</span></div>
          ${barsSVG(mins, labs, { unit: "min", aria: `Minutos por día en los últimos 14 días; promedio ${avg} minutos los días que entró`, hi: mins.length - 1 })}
        </section>
        <section class="chart">
          <div class="row-sp"><h4>Exámenes</h4><span class="muted">calificación sobre 10</span></div>
          ${exams.length ? barsSVG(exams, exams.map((_, i) => `Examen ${i + 1}`), { max: 10, unit: "de 10", aria: `Calificaciones de ${exams.length} exámenes: ${exams.join(", ")}`, hi: exams.length - 1 }) : '<p class="note">Todavía no hace exámenes.</p>'}
        </section>
        ${areas.length ? areaSection(areas, "Resultados por área") : ""}
        <details class="tbl"><summary>Ver como tabla</summary>
          <table class="team"><thead><tr><th>Día</th><th>Minutos</th></tr></thead><tbody>${days.map(d => `<tr><td>${fmt(d.d)}</td><td>${d.m}</td></tr>`).join("")}</tbody></table>
          ${areas.length ? `<table class="team"><thead><tr><th>Área</th><th>Correctas</th><th>Preguntas</th><th>%</th></tr></thead><tbody>${areas.map(a => `<tr><td>${esc(a.cat)}</td><td>${a.ok}</td><td>${a.n}</td><td>${Math.round(100 * a.ok / a.n)} %</td></tr>`).join("")}</tbody></table>` : ""}
        </details>` : '<p class="note">El detalle por día, el historial de exámenes y el diagnóstico necesitan un cambio en la base de datos (pendiente). Por ahora solo se ven los totales.</p>'}
      </div>`;
    const close = () => { box.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = e => { if (e.key === "Escape") close(); };
    box.addEventListener("click", e => { if (e.target === box || e.target.closest("#usageX")) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(box);
    box.querySelector("#usageX").focus();
  }

  async function toggleMember(id, on) {
    teamMsg = "";
    try { await R.setActive(id, !on); } catch (e) { teamMsg = e.message; }
    team = null;
    renderEquipo();
  }
  async function addMember() {
    const mail = $("#newmail").value.trim().toLowerCase(), rol = $("#newrol").value;
    if (!mail) return;
    try { await R.addMember(mail, rol); teamMsg = `Listo: ${mail} ya puede entrar con su cuenta de Google.`; }
    catch (e) { teamMsg = e.message; }
    team = null;
    renderEquipo();
  }
  function downloadCSV() {
    const head = ["Correo", "Nombre", "Rol", "Activo", "Último acceso", "Días activos (7)", "Días activos (30)", "Minutos", "Tarjetas repasadas", "Vistas", "Dominadas", "Total de tarjetas", "Exámenes", "Último examen"];
    const cell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = (team || []).map(r => [r.correo, r.nombre, r.rol, r.activo ? "sí" : "no", r.ultimo_acceso, r.dias_7, r.dias_30, r.minutos,
      r.tarjetas, r.vistas, r.dominadas, r.total, r.num_examenes, (r.ultimo_examen || "").replace("/", " de ")]);
    const csv = "﻿" + [head, ...rows].map(r => r.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `equipo-${today()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ── Navegación ── */
  // "news" es un experimento (news.js): solo existe en la rama "experimentos".
  const VIEWS = ["hoy", "examen", "guia", "plan"].concat(R && R.rol === "admin" ? ["equipo"] : [], window.renderNews ? ["news"] : []);
  let current = "hoy";
  function render(v) {
    if (v === "hoy") renderHoy();
    else if (v === "examen") renderExam();
    else if (v === "guia") renderGuia();
    else if (v === "equipo") renderEquipo();
    else if (v === "news") window.renderNews($("#v-news"), { admin: ADMIN });
    else renderPlan();
  }
  function go(v) {
    if (!VIEWS.includes(v)) v = "hoy";
    current = v;
    VIEWS.forEach(x => {
      $("#v-" + x).hidden = x !== v;
      $(`[data-tab="${x}"]`).setAttribute("aria-current", x === v ? "page" : "false");
    });
    render(v);
    try { history.replaceState(null, "", "#" + v); } catch (e) { /* vista sin historial */ }
    try { localStorage.setItem(KEY + "-tab", v); } catch (e) { /* sin almacenamiento */ }
    window.scrollTo(0, 0);
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab) return go(b.dataset.tab);
    if (b.dataset.go) return go(b.dataset.go);
    if (b.dataset.g) return grade(+b.dataset.g);
    if (b.dataset.k) return choose(+b.dataset.k);
    if (b.dataset.toggle) return toggleMember(b.dataset.toggle, b.dataset.on === "1");
    if (b.dataset.usage) return openUsage(b.dataset.usage);
    if (b.dataset.unphoto) return removePhoto(b.dataset.unphoto);
    if (b.dataset.jump) {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      return document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    }
    switch (b.id) {
      case "start": return startSession();
      case "more": return startSession(5);
      case "reveal": revealed = true; return renderCard();
      case "quit": session = null; return renderHoy();
      case "diaggo": return startDiag();
      case "diagskip": return skipDiag();
      case "examgo": return startExam();
      case "examagain": return startExam();
      case "nextq": exam.i++; exam.picked = null; return renderQuestion();
      case "examquit": exam = null; return renderExam();
      case "reset": confirmReset = true; return renderPlan();
      case "resetno": confirmReset = false; return renderPlan();
      case "resetyes": S = fresh(); PLAN = buildPlan(S.start); confirmReset = false; save(); return renderPlan();
      case "logout": return R.signOut();
      case "csv": return downloadCSV();
      case "teamreload": team = null; teamMsg = ""; return renderEquipo();
    }
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "addform") { e.preventDefault(); addMember(); }
  });
  document.addEventListener("change", e => {
    if (e.target.dataset.photo && e.target.files[0]) return void takePhoto(e.target.dataset.photo, e.target.files[0]);
    if (e.target.id === "scope") examScope = e.target.value;
    if (e.target.id === "newper") { S.newPer = +e.target.value; save(); renderPlan(); }
  });
  document.addEventListener("input", e => { if (e.target.id === "gq") filterGuide(e.target.value); });
  document.addEventListener("keydown", e => {
    if (e.target.closest("input, select, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (current === "hoy" && session) {
      if (!revealed && (e.key === " " || e.key === "Enter")) { e.preventDefault(); revealed = true; renderCard(); }
      else if (revealed && ["1", "2", "3"].includes(e.key)) { e.preventDefault(); grade(+e.key - 1); }
    } else if (current === "examen" && exam && exam.i < exam.qs.length) {
      const n = +e.key;
      if (exam.picked === null && n >= 1 && n <= exam.qs[exam.i].opts.length) { e.preventDefault(); choose(n - 1); }
      else if (exam.picked !== null && e.key === "Enter") { e.preventDefault(); exam.i++; exam.picked = null; renderQuestion(); }
    }
  });

  $(".tabs").hidden = false;
  if (VIEWS.includes("equipo")) $('[data-tab="equipo"]').hidden = false;
  let start = location.hash.slice(1);
  if (!VIEWS.includes(start)) { try { start = localStorage.getItem(KEY + "-tab") || "hoy"; } catch (e) { start = "hoy"; } }
  if (!VIEWS.includes(start)) start = "hoy";
  go(start);
  connect();
  window.__estudio = { CARDS, BY_ID, makeQ, get exam() { return exam; }, get S() { return S; } }; // para revisar desde la consola
};

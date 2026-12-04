// EXPERIMENTO (rama "experimentos"): boceto de "News", las novedades del grupo en formato de publicaciones y Reels,
// y la ruedita de configuración para cargar imágenes desde el teléfono.
// Todo está vacío a propósito: solo enseña la silueta de dónde iría cada cosa.
// Las imágenes que se eligen se quedan en la memoria de esta pestaña: no se suben a ningún lado ni se guardan.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const ICO = {
    img: '<path d="M4 5h16v14H4z"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-5 4 4 3-3 4 4"/>',
    video: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    text: '<path d="M5 6h14M12 6v12M9 18h6"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  };
  const ico = (n, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;

  // Imágenes elegidas en esta pestaña (URL temporal del navegador). Se pierden al recargar.
  const pics = [];
  let composerPic = null;
  function addFiles(files) {
    for (const f of files) if (f.type.startsWith("image/")) pics.push({ url: URL.createObjectURL(f), name: f.name });
  }

  const TYPES = ["Aviso", "Platillo nuevo", "Reconocimiento", "Evento", "Capacitación"];

  // Silueta de una línea de texto: barra gris del ancho indicado.
  const bar = (w, cls = "") => `<span class="sk-bar ${cls}" style="width:${w}%"></span>`;

  function postHTML(i) {
    const label = ["Aviso de la semana", "Platillo de temporada", "Reconocimiento al equipo"][i % 3];
    return `
      <article class="post" aria-label="Publicación vacía de ejemplo: ${esc(label)}">
        <header class="post-h">
          <span class="sk-avatar" aria-hidden="true"></span>
          <span class="post-who">${bar(46)}${bar(28, "thin")}</span>
          <span class="pill soft">${esc(label)}</span>
        </header>
        <div class="slot slot-media">${ico("img", "ico big")}<b>Insertar imagen o video</b><span>Formato vertical 4:5</span></div>
        <div class="post-act" aria-hidden="true">${ico("heart")}${ico("chat")}${ico("send")}</div>
        <div class="slot slot-text">${ico("text")}<span><b>Insertar texto</b> · título y descripción de la publicación</span></div>
      </article>`;
  }

  function reelThumb(i) {
    return `<button class="reel-th" data-reel="${i}" aria-label="Abrir Reel vacío ${i + 1}">
      <span class="reel-th-in">${ico("video", "ico big")}<b>Insertar video</b><span>9:16</span></span>
      <span class="reel-th-cap">${bar(70)}${bar(40, "thin")}</span>
    </button>`;
  }

  function composerHTML() {
    return `
      <section class="panel composer" aria-label="Nueva publicación (boceto)">
        <div class="row-sp"><h3>Nueva publicación</h3><span class="chip">Boceto</span></div>
        <label class="slot slot-media slot-pick${composerPic ? " has" : ""}" for="newsPick">
          ${composerPic
            ? `<img src="${esc(composerPic)}" alt="Imagen elegida para la publicación">`
            : `${ico("plus", "ico big")}<b>Insertar imagen o video</b><span>Desde la galería o la cámara del teléfono</span>`}
        </label>
        <input id="newsPick" type="file" accept="image/*" hidden>
        <div class="slot slot-text slot-input">${ico("text")}<span><b>Insertar título</b></span></div>
        <div class="slot slot-text slot-input tall">${ico("text")}<span><b>Insertar texto</b> · lo que quieres contarle al equipo</span></div>
        <div class="chips" role="group" aria-label="Tipo de publicación">${TYPES.map((t, k) => `<span class="chip${k === 0 ? " on" : ""}">${esc(t)}</span>`).join("")}</div>
        <button class="btn primary" disabled>Publicar · aún no funciona</button>
      </section>`;
  }

  window.renderNews = el => {
    el.innerHTML = `
      <section class="panel">
        <p class="eyebrow">Experimento · boceto vacío</p>
        <h2 class="h-display">News</h2>
        <p class="lead">El periódico del grupo, pero en Reels: avisos, platillos nuevos y reconocimientos de la semana, en el mismo lugar que la capacitación.</p>
      </section>
      <section class="panel">
        <div class="row-sp"><h3>Reels de la semana</h3><span class="muted">Toca uno</span></div>
        <div class="reel-strip">${[0, 1, 2, 3].map(reelThumb).join("")}</div>
      </section>
      ${composerHTML()}
      <div class="feed">${[0, 1, 2].map(postHTML).join("")}</div>`;
  };

  /* ── Visor de Reels a pantalla completa (scroll vertical, uno por pantalla) ── */
  function openReels(start) {
    const ov = document.createElement("div");
    ov.className = "reels";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "Reels (boceto vacío)");
    ov.innerHTML = `
      <button class="reels-x" aria-label="Cerrar">${ico("x")}</button>
      <div class="reels-scroll">${[0, 1, 2, 3].map(i => `
        <section class="reel" aria-label="Reel ${i + 1} de 4">
          <div class="reel-bars" aria-hidden="true">${[0, 1, 2, 3].map(k => `<span class="${k <= i ? "on" : ""}"></span>`).join("")}</div>
          <div class="slot reel-media">${ico("video", "ico huge")}<b>Insertar video o imagen</b><span>Vertical 9:16 · hasta 60 segundos</span></div>
          <div class="reel-side" aria-hidden="true"><span>${ico("heart")}</span><span>${ico("chat")}</span><span>${ico("send")}</span></div>
          <div class="reel-cap">
            <div class="reel-who"><span class="sk-avatar"></span>${bar(36)}</div>
            <div class="slot slot-text dark">${ico("text")}<span><b>Insertar texto</b> · título del Reel</span></div>
            <div class="slot slot-text dark">${ico("text")}<span><b>Insertar texto</b> · descripción corta</span></div>
          </div>
        </section>`).join("")}</div>`;
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    const sc = $(".reels-scroll", ov);
    sc.scrollTop = start * sc.clientHeight;
    const close = () => { ov.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
    const onKey = e => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    $(".reels-x", ov).addEventListener("click", close);
    $(".reels-x", ov).focus();
  }

  /* ── Ruedita de configuración ── */
  function settingsHTML() {
    return `
      <div class="sheet settings" role="dialog" aria-modal="true" aria-labelledby="setT">
        <div class="row-sp"><h3 id="setT">Configuración</h3><button class="icon-btn" id="setClose" aria-label="Cerrar">${ico("x")}</button></div>
        <p class="note">Boceto: las imágenes que elijas se ven solo aquí y se borran al recargar. Todavía no se suben a ningún lado.</p>
        <div class="set-row">
          <div><b>Cargar imágenes</b><span class="muted">Fotos de platillos o de publicaciones, desde la galería o la cámara</span></div>
          <label class="btn primary" for="setPick">${ico("plus")}Elegir</label>
          <input id="setPick" type="file" accept="image/*" multiple hidden>
        </div>
        <div class="pics">${pics.length
          ? pics.map(p => `<figure><img src="${esc(p.url)}" alt="${esc(p.name)}"><figcaption>${esc(p.name)}</figcaption></figure>`).join("")
          : `<div class="slot slot-empty">${ico("img", "ico big")}<span>Aquí aparecen las imágenes que cargues</span></div>`}</div>
        <div class="set-row off"><div><b>Asignar foto a un platillo</b><span class="muted">Próximamente</span></div></div>
        <div class="set-row off"><div><b>Ligas a documentos</b><span class="muted">Próximamente</span></div></div>
        <div class="set-row off"><div><b>Publicar en News</b><span class="muted">Próximamente · solo administradores</span></div></div>
      </div>`;
  }
  let sheet = null;
  function openSettings() {
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.className = "sheet-backdrop";
      sheet.addEventListener("click", e => { if (e.target === sheet) closeSettings(); });
      document.body.appendChild(sheet);
    }
    sheet.innerHTML = settingsHTML();
    $("#setClose").focus();
  }
  function closeSettings() { if (sheet) { sheet.remove(); sheet = null; $("#gear")?.focus(); } }

  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "gear") return openSettings();
    if (b.id === "setClose") return closeSettings();
    if (b.dataset.reel) return openReels(+b.dataset.reel);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet) closeSettings(); });
  document.addEventListener("change", e => {
    if (e.target.id === "setPick") { addFiles(e.target.files); openSettings(); }
    if (e.target.id === "newsPick" && e.target.files[0]) {
      addFiles(e.target.files);
      composerPic = pics[pics.length - 1].url;
      const v = $("#v-news"); if (v) window.renderNews(v);
    }
  });
})();

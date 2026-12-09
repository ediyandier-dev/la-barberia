(() => {
  "use strict";
  const C = window.BARBERIA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pending = (v) => !v || String(v).includes("[verificar");

  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const DIAS_CORTO = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const eur = (n) => (n == null ? "Consultar" : `${n.toLocaleString("es-ES")} €`);
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const fmt = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Datos básicos ---------- */
  $$("[data-bind]").forEach((el) => { const v = C[el.dataset.bind]; if (v) el.textContent = v; });
  document.title = `${C.nombre} · Reserva tu corte online`;
  $("#year").textContent = new Date().getFullYear();
  $("#maps-link").href = C.mapsUrl;
  $("#tel-link").href = `tel:${C.telefono.replace(/\s/g, "")}`;
  if (C.instagram) { const ig = $("#ig-link"); ig.href = `https://instagram.com/${C.instagram}`; ig.hidden = false; }
  if (C.valoracion) {
    $("#fact-rating").hidden = false;
    $("#rating-num").textContent = `${String(C.valoracion).replace(".", ",")}★`;
    if (C.numResenas) $("#fact-rating span").textContent = `${C.numResenas} reseñas en Google`;
  }

  /* ---------- Abierto / cerrado ---------- */
  (function estado() {
    const now = new Date();
    const m = now.getHours() * 60 + now.getMinutes();
    const tramos = C.horario[now.getDay()] || [];
    const abierto = tramos.find((t) => { const [a, b] = t.split("-").map(toMin); return m >= a && m < b; });
    const txt = $("#estado-abierto");
    if (abierto) { $(".eyebrow .dot").classList.add("open"); txt.textContent = `Abierto ahora · hasta las ${abierto.split("-")[1]}`; return; }
    // Buscar próxima apertura
    for (let i = 0; i < 8; i++) {
      const d = new Date(now); d.setDate(now.getDate() + i);
      const next = (C.horario[d.getDay()] || []).map((t) => t.split("-")[0]).find((a) => i > 0 || toMin(a) > m);
      if (next) { txt.textContent = `Cerrado · abre ${i === 0 ? "hoy" : i === 1 ? "mañana" : DIAS[d.getDay()].toLowerCase()} a las ${next}`; return; }
    }
    txt.textContent = "Reserva online 24/7";
  })();

  /* ---------- Servicios ---------- */
  $("#services-list").innerHTML = C.servicios.map((s) => `
    <article class="service reveal ${s.destacado ? "has-badge" : ""}" data-service="${s.id}" tabindex="0" role="button" aria-label="Reservar ${esc(s.nombre)}">
      ${s.destacado ? '<span class="badge">El más pedido</span>' : ""}
      <h3>${esc(s.nombre)}</h3><span class="price">${eur(s.precio)}</span>
      <p>${esc(s.desc)}</p>
      <div class="meta"><span>${s.min} min</span><span class="go">Reservar →</span></div>
    </article>`).join("");

  /* ---------- Equipo ---------- */
  $("#team-list").innerHTML = C.barberos.filter((b) => b.id !== "cualquiera").map((b) => `
    <article class="barber reveal">
      ${b.foto ? `<img class="avatar" src="${esc(b.foto)}" alt="${esc(b.nombre)}" loading="lazy">` : `<div class="avatar">${esc(b.inicial || b.nombre[0])}</div>`}
      <h3>${esc(b.nombre)}</h3><p>${esc(b.rol || "")}</p>
    </article>`).join("");

  /* ---------- Reseñas (solo reales) ---------- */
  if (C.resenas && C.resenas.length) {
    $("#resenas").hidden = false;
    $("#reviews-list").innerHTML = C.resenas.map((r) => `
      <figure class="review reveal"><div class="stars">${"★".repeat(r.estrellas || 5)}</div>
      <blockquote>“${esc(r.texto)}”</blockquote><cite>— ${esc(r.autor)}</cite></figure>`).join("");
  } else {
    $$('[data-hide-if-empty="resenas"]').forEach((el) => (el.hidden = true));
  }

  /* ---------- Horario ---------- */
  const today = new Date().getDay();
  $("#hours-list").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const t = C.horario[d] || [];
    const cls = d === today ? ' class="today"' : "";
    return `<dt${cls}>${DIAS[d]}</dt><dd${cls}>${t.length ? t.join(" · ").replace(/-/g, "–") : "Cerrado"}</dd>`;
  }).join("");

  /* =========================================================
     RESERVAS
     ========================================================= */
  const state = { step: 1, service: null, barber: null, date: null, time: null };
  const steps = $$(".steps li"), panels = $$(".panel");
  const next = $("#b-next"), back = $("#b-back");

  const choice = (attrs, inner) => `<button type="button" class="choice" role="radio" aria-checked="false" ${attrs}>${inner}</button>`;
  $("#b-services").innerHTML = C.servicios.map((s) => choice(`data-v="${s.id}"`,
    `<strong>${esc(s.nombre)}</strong><small>${s.min} min</small><span class="p">${eur(s.precio)}</span>`)).join("");
  $("#b-barbers").innerHTML = C.barberos.map((b) => choice(`data-v="${b.id}"`,
    `<strong>${esc(b.nombre)}</strong><small>${esc(b.rol || "")}</small>`)).join("");

  function selectIn(container, btn) {
    $$('[role="radio"]', container).forEach((b) => b.setAttribute("aria-checked", b === btn ? "true" : "false"));
  }

  $("#b-services").addEventListener("click", (e) => {
    const b = e.target.closest(".choice"); if (!b) return;
    selectIn(e.currentTarget, b); state.service = C.servicios.find((s) => s.id === b.dataset.v);
    state.time = null; update(); setTimeout(() => go(2), 220);
  });
  $("#b-barbers").addEventListener("click", (e) => {
    const b = e.target.closest(".choice"); if (!b) return;
    selectIn(e.currentTarget, b); state.barber = C.barberos.find((x) => x.id === b.dataset.v);
    update(); setTimeout(() => go(3), 220);
  });

  // Días
  function renderDays() {
    const out = [];
    const base = new Date(); base.setHours(0, 0, 0, 0);
    for (let i = 0; i < C.diasVista; i++) {
      const d = new Date(base); d.setDate(base.getDate() + i);
      const has = slotsFor(d).length > 0;
      const iso = isoDate(d);
      out.push(`<button type="button" class="day" role="radio" aria-checked="${state.date === iso}" data-v="${iso}" ${has ? "" : "disabled"} aria-label="${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}">
        <small>${i === 0 ? "Hoy" : i === 1 ? "Mañ" : DIAS_CORTO[d.getDay()]}</small><b>${d.getDate()}</b><small>${MESES[d.getMonth()]}</small></button>`);
    }
    $("#b-days").innerHTML = out.join("");
    if (!state.date) { const first = $(".day:not(:disabled)"); if (first) { state.date = first.dataset.v; first.setAttribute("aria-checked", "true"); } }
    renderSlots();
  }
  const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  function slotsFor(date) {
    const dur = state.service ? state.service.min : 30;
    const limit = Date.now() + C.antelacionMinHoras * 3600e3;
    const res = [];
    (C.horario[date.getDay()] || []).forEach((t) => {
      const [a, b] = t.split("-").map(toMin);
      for (let m = a; m + dur <= b; m += C.intervaloMin) {
        const dt = new Date(date); dt.setHours(0, m, 0, 0);
        if (dt.getTime() >= limit) res.push(m);
      }
    });
    return res;
  }

  function renderSlots() {
    const box = $("#b-slots");
    if (!state.date) { box.innerHTML = '<p class="slots-empty">No hay huecos disponibles en estos días.</p>'; return; }
    const list = slotsFor(fromIso(state.date));
    if (!list.length) { box.innerHTML = '<p class="slots-empty">Este día está completo. Prueba otro.</p>'; return; }
    const groups = { Mañana: list.filter((m) => m < 14 * 60), Tarde: list.filter((m) => m >= 14 * 60) };
    box.innerHTML = Object.entries(groups).filter(([, v]) => v.length).map(([k, v]) =>
      `<p class="slots-label">${k}</p>` + v.map((m) => `<button type="button" class="slot" role="radio" aria-checked="${state.time === fmt(m)}" data-v="${fmt(m)}">${fmt(m)}</button>`).join("")
    ).join("");
  }

  $("#b-days").addEventListener("click", (e) => {
    const b = e.target.closest(".day"); if (!b || b.disabled) return;
    selectIn(e.currentTarget, b); state.date = b.dataset.v; state.time = null; renderSlots(); update();
  });
  $("#b-slots").addEventListener("click", (e) => {
    const b = e.target.closest(".slot"); if (!b) return;
    selectIn(e.currentTarget, b); state.time = b.dataset.v; update();
    if (window.matchMedia("(max-width: 860px)").matches) next.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // Formulario
  const form = $("#b-form");
  form.addEventListener("input", (e) => { e.target.classList.remove("invalid"); update(); });
  form.addEventListener("submit", (e) => { e.preventDefault(); next.click(); });

  function formValid() {
    const f = form.elements;
    return f.nombre.value.trim().length > 1 && /^[+\d][\d\s]{8,14}$/.test(f.tel.value.trim()) && f.rgpd.checked;
  }

  function canNext() {
    return { 1: !!state.service, 2: !!state.barber, 3: !!(state.date && state.time), 4: formValid() }[state.step];
  }

  function go(n) {
    state.step = n;
    steps.forEach((li) => { const s = +li.dataset.step; li.classList.toggle("active", s === n); li.classList.toggle("done", s < n); });
    panels.forEach((p) => p.classList.toggle("active", +p.dataset.panel === n));
    if (n === 3) renderDays();
    if (n === 4) setTimeout(() => form.elements.nombre.focus({ preventScroll: true }), 300);
    update();
  }

  function fechaLarga() {
    const d = fromIso(state.date);
    return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  }

  function update() {
    back.hidden = state.step === 1;
    next.disabled = !canNext();
    next.textContent = state.step === 4 ? "Confirmar por WhatsApp" : "Continuar";
    const s = state.service;
    $("#b-summary").innerHTML = `<h4>Tu cita</h4><dl>
      <div><dt>Servicio</dt><dd>${s ? `${esc(s.nombre)} · ${s.min} min` : "—"}</dd></div>
      <div><dt>Barbero</dt><dd>${state.barber ? esc(state.barber.nombre) : "—"}</dd></div>
      <div><dt>Cuándo</dt><dd>${state.date && state.time ? `${fechaLarga()} · ${state.time}` : "—"}</dd></div>
    </dl>${s ? `<div class="total"><span>Total</span><span>${eur(s.precio)}</span></div>` : ""}`;
  }

  back.addEventListener("click", () => go(Math.max(1, state.step - 1)));
  next.addEventListener("click", () => {
    if (state.step === 4) {
      if (!formValid()) { $$("input[required]", form).forEach((i) => { if (!i.checkValidity() || (i.type === "checkbox" && !i.checked)) i.classList.add("invalid"); }); return; }
      return confirmar();
    }
    if (canNext()) go(state.step + 1);
  });

  function confirmar() {
    const f = form.elements;
    const nota = f.nota.value.trim();
    const msg = [
      `Hola, quiero reservar en ${C.nombre}:`,
      ``,
      `✂️ ${state.service.nombre} (${state.service.min} min${state.service.precio == null ? "" : " · " + eur(state.service.precio)})`,
      `💈 Barbero: ${state.barber.nombre}`,
      `📅 ${fechaLarga()} a las ${state.time}`,
      `👤 ${f.nombre.value.trim()} · ${f.tel.value.trim()}`,
      nota ? `📝 ${nota}` : "",
      ``,
      `¿Me confirmáis el hueco?`
    ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
    const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
    $("#b-wa-again").href = url;
    $("#b-ics").href = icsUrl();
    $("#b-done-detail").textContent = `${state.service.nombre} · ${fechaLarga()} · ${state.time}`;
    $("#booking").hidden = true; $("#b-done").hidden = false;
    $("#b-done").scrollIntoView({ behavior: "smooth", block: "center" });
    abrirWhatsApp(url);
  }

  // En móvil se navega directo (abre la app sin bloqueos de pop-ups ni de navegadores
  // integrados tipo Instagram). En ordenador, pestaña nueva y, si se bloquea, misma pestaña.
  function abrirWhatsApp(url) {
    const movil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1;
    if (movil) { location.href = url; return; }
    const w = window.open(url, "_blank");
    if (w) w.opener = null; else location.href = url;
  }

  function icsUrl() {
    const d = fromIso(state.date); const [h, m] = state.time.split(":").map(Number);
    d.setHours(h, m, 0, 0);
    const end = new Date(d.getTime() + state.service.min * 60e3);
    const z = (x) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Barberia//Reservas//ES", "BEGIN:VEVENT",
      `UID:${Date.now()}@barberia`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(d)}`, `DTEND:${z(end)}`,
      `SUMMARY:${state.service.nombre} · ${C.nombre}`, `LOCATION:${pending(C.direccion) ? C.nombre : C.direccion}`,
      `DESCRIPTION:Barbero: ${state.barber.nombre}`,
      "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:Cita en la barbería", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    return URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  }

  $("#b-restart").addEventListener("click", () => {
    Object.assign(state, { service: null, barber: null, date: null, time: null });
    form.reset(); $$('[role="radio"]').forEach((b) => b.setAttribute("aria-checked", "false"));
    $("#b-done").hidden = true; $("#booking").hidden = false; go(1);
  });

  // Clic en un servicio de la carta → preselecciona y baja a reservar
  $("#services-list").addEventListener("click", pickFromMenu);
  $("#services-list").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickFromMenu(e); } });
  function pickFromMenu(e) {
    const card = e.target.closest(".service"); if (!card) return;
    const btn = $(`#b-services [data-v="${card.dataset.service}"]`);
    selectIn($("#b-services"), btn);
    state.service = C.servicios.find((s) => s.id === card.dataset.service);
    go(2);
    $("#reservar").scrollIntoView({ behavior: "smooth" });
  }

  update();

  /* ---------- Interacciones ---------- */
  const nav = $("#nav"), fab = $("#fab"), reservar = $("#reservar");
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      nav.classList.toggle("scrolled", scrollY > 20);
      const r = reservar.getBoundingClientRect();
      const inBooking = r.top < innerHeight && r.bottom > 0;
      fab.classList.toggle("show", scrollY > innerHeight * .6 && !inBooking);
      ticking = false;
    });
  }, { passive: true });

  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 6) * 60}ms`; io.observe(el); });
})();

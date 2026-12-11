/* Movimiento e interacciones. Si algo falla aquí, la web sigue siendo usable. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  const endLoading = () => { root.classList.remove("is-loading"); const l = $("#loader"); if (l) l.style.display = "none"; };

  /* ---------- Menú móvil (no depende de GSAP) ---------- */
  const burger = $("#burger"), menu = $("#menu");
  const setMenu = (open) => {
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  };
  burger.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Anclas con scroll suave ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href"); if (id.length < 2 && id !== "#") return;
    const target = id === "#" || id === "#top" ? document.body : $(id); if (!target) return;
    e.preventDefault(); setMenu(false);
    if (window.__lenis) window.__lenis.scrollTo(id === "#top" || id === "#" ? 0 : target, { offset: -70, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- Nav + botón flotante ---------- */
  const nav = $("#nav"), fab = $("#fab"), reservar = $("#reservar");
  let lastY = 0;
  const onScroll = (y) => {
    nav.classList.toggle("scrolled", y > 30);
    nav.classList.toggle("hidden-up", y > lastY && y > innerHeight && !root.classList.contains("menu-open"));
    lastY = y;
    const r = reservar.getBoundingClientRect();
    fab.classList.toggle("show", y > innerHeight * .7 && !(r.top < innerHeight && r.bottom > 0));
  };

  if (!hasGsap || reduced) {
    endLoading();
    addEventListener("scroll", () => onScroll(scrollY), { passive: true });
    $$(".count").forEach((el) => (el.textContent = (+el.dataset.to).toLocaleString("es-ES", { minimumFractionDigits: +(el.dataset.dec || 0) })));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Scroll suave (Lenis) ---------- */
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  window.__lenis = lenis;
  lenis.stop();
  lenis.on("scroll", (l) => { ScrollTrigger.update(); onScroll(l.scroll); });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ---------- Partir textos ---------- */
  $$("h2.split").forEach((h) => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map((l) => `<span class="sl"><span>${l.trim()}</span></span>`).join("");
  });
  const mt = $("#manifesto-text");
  mt.innerHTML = mt.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");

  /* ---------- Carga + entrada ---------- */
  const heroWords = $$(".hero-title .word");
  gsap.set(heroWords, { yPercent: 115 });
  gsap.set([".hero-top", ".hero-bottom"], { autoAlpha: 0, y: 30 });
  gsap.set("#hero-media", { clipPath: "inset(18% 12% 18% 12% round 28px)", scale: 1.15 });

  const counter = { v: 0 };
  const intro = gsap.timeline({ paused: true });
  intro
    .to(".loader-line > span", { yPercent: -110, duration: .7, ease: "power3.in", stagger: .06 })
    .to("#loader", { yPercent: -100, duration: 1, ease: "expo.inOut" }, "-=.15")
    .add(() => { root.classList.remove("is-loading"); lenis.start(); }, "-=.5")
    .to("#hero-media", { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1, duration: 1.6, ease: "expo.out" }, "-=.55")
    .to(heroWords, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: .09 }, "<.1")
    .to([".hero-top", ".hero-bottom"], { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: .1 }, "<.35")
    .add(() => { $("#loader").style.display = "none"; });

  gsap.timeline()
    .fromTo(".loader-line > span", { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: .08 })
    .to(counter, {
      v: 100, duration: 1.6, ease: "power2.inOut",
      onUpdate: () => { $("#loader-count").textContent = Math.round(counter.v); $("#loader-bar").style.width = counter.v + "%"; }
    }, 0.1)
    .add(() => {
      const go = () => intro.play();
      if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
    });
  setTimeout(() => { if (root.classList.contains("is-loading")) intro.progress(1); }, 5000);

  /* ---------- Hero: parallax al salir ---------- */
  gsap.to("#hero-media", { yPercent: 18, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-title", { yPercent: -30, opacity: .2, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true } });

  /* ---------- Cintas que reaccionan a la velocidad del scroll ---------- */
  $$(".marquee-row").forEach((row) => {
    const track = $(".marquee-track", row);
    track.innerHTML += track.innerHTML;
    const dir = +row.dataset.dir;
    const tween = gsap.fromTo(track, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 38, ease: "none", repeat: -1 });
    let boost = 0;
    lenis.on("scroll", (l) => { boost = Math.min(Math.abs(l.velocity) / 8, 5); });
    gsap.ticker.add(() => { tween.timeScale(gsap.utils.interpolate(tween.timeScale(), 1 + boost, .08)); boost *= .92; });
  });

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  gsap.to("#manifesto-text .w", {
    opacity: 1, stagger: .08, ease: "none",
    scrollTrigger: { trigger: "#manifesto", start: "top 75%", end: "bottom 55%", scrub: true }
  });

  /* ---------- Contadores ---------- */
  $$(".count").forEach((el) => {
    const to = +el.dataset.to, dec = +(el.dataset.dec || 0), o = { v: 0 };
    el.textContent = "0";
    ScrollTrigger.create({
      trigger: el, start: "top 88%", once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 2, ease: "power3.out", onUpdate: () => (el.textContent = o.v.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec })) })
    });
  });

  /* ---------- Títulos que suben línea a línea ---------- */
  $$("h2.split").forEach((h) => {
    gsap.from($$(".sl > span", h), { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: h, start: "top 85%" } });
  });
  $$(".kicker").forEach((k) => gsap.from(k, { autoAlpha: 0, x: -20, duration: .8, ease: "power3.out", scrollTrigger: { trigger: k, start: "top 90%" } }));

  /* ---------- Entradas en bloque ---------- */
  ScrollTrigger.batch(".barber, .review, .stat, .booking, .visit-info .addr, .hours, .map-wrap, .booking-done", {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: .1, overwrite: true })
  });
  gsap.set(".barber, .review, .stat, .booking, .visit-info .addr, .hours, .map-wrap", { autoAlpha: 0 });

  /* ---------- Servicios: galería horizontal anclada (escritorio) ---------- */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 861px)", () => {
    const track = $("#services-list"), pin = $("#services-pin");
    const dist = () => Math.max(0, track.scrollWidth - (innerWidth - track.getBoundingClientRect().left) + parseFloat(getComputedStyle(pin).paddingRight));
    gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: "#servicios", pin: pin, start: "top top", end: () => "+=" + dist(), scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    gsap.from(".service", { autoAlpha: 0, x: 120, rotateY: -12, duration: 1.2, ease: "expo.out", stagger: .1, scrollTrigger: { trigger: "#servicios", start: "top 70%" } });
  });
  mm.add("(max-width: 860px)", () => {
    gsap.from(".service", { autoAlpha: 0, x: 60, duration: 1, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: "#servicios", start: "top 70%" } });
  });

  /* ---------- Galería: fotos que se abren + parallax ---------- */
  $$(".g-reveal").forEach((g) => {
    gsap.timeline({ scrollTrigger: { trigger: g, start: "top 85%" } })
      .to(g, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" })
      .to($("img", g), { scale: 1, duration: 1.8, ease: "expo.out" }, "<");
    gsap.to($("img", g), { yPercent: -8, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- Footer gigante ---------- */
  gsap.from(".footer-big", { yPercent: 30, autoAlpha: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".footer", start: "top 80%" } });

  /* ---------- Solo escritorio: cursor, imanes, inclinación 3D ---------- */
  if (finePointer) {
    root.classList.add("has-cursor");
    const cur = $("#cursor"), label = $("#cursor-label");
    gsap.set(cur, { autoAlpha: 0 });
    addEventListener("pointermove", () => gsap.to(cur, { autoAlpha: 1, duration: .3 }), { once: true });
    const xTo = gsap.quickTo(cur, "x", { duration: .35, ease: "power3" });
    const yTo = gsap.quickTo(cur, "y", { duration: .35, ease: "power3" });
    addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      const lab = e.target.closest("[data-cursor]");
      const hov = e.target.closest("a, button, [role='button'], input, label");
      cur.classList.toggle("is-label", !!lab);
      cur.classList.toggle("is-hover", !lab && !!hov);
      label.textContent = lab ? lab.dataset.cursor : "";
    });
    document.addEventListener("pointerleave", () => gsap.to(cur, { autoAlpha: 0, duration: .2 }));
    document.addEventListener("pointerenter", () => gsap.to(cur, { autoAlpha: 1, duration: .2 }));

    $$(".magnetic").forEach((btn) => {
      const inner = btn.firstElementChild;
      const bx = gsap.quickTo(btn, "x", { duration: .6, ease: "elastic.out(1, .4)" }), by = gsap.quickTo(btn, "y", { duration: .6, ease: "elastic.out(1, .4)" });
      const ix = inner ? gsap.quickTo(inner, "x", { duration: .6, ease: "elastic.out(1, .4)" }) : null, iy = inner ? gsap.quickTo(inner, "y", { duration: .6, ease: "elastic.out(1, .4)" }) : null;
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        bx(dx * .35); by(dy * .45); if (ix) { ix(dx * .15); iy(dy * .2); }
      });
      btn.addEventListener("pointerleave", () => { bx(0); by(0); if (ix) { ix(0); iy(0); } });
    });

    const bindTilt = (el) => {
      const t = el.classList.contains("service") ? $(".service-in", el) : el.classList.contains("barber") ? $(".barber-media", el) : el;
      const rx = gsap.quickTo(t, "rotateX", { duration: .6, ease: "power3" }), ry = gsap.quickTo(t, "rotateY", { duration: .6, ease: "power3" });
      gsap.set(t, { transformPerspective: 900 });
      el.addEventListener("pointermove", (e) => {
        const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        rx((.5 - py) * 12); ry((px - .5) * 14);
        t.style.setProperty("--mx", px * 100 + "%"); t.style.setProperty("--my", py * 100 + "%");
      });
      el.addEventListener("pointerleave", () => { rx(0); ry(0); });
    };
    $$(".tilt").forEach(bindTilt);
  }

  /* ---------- Recalcular cuando cargan fuentes e imágenes ---------- */
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
})();

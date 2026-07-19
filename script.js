/* MEMESTOCK — magical interactions */

(() => {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ---------- Magical custom cursor + sparkle trail ---------- */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  const trailCanvas = document.getElementById("cursorTrail");
  const trailCtx = trailCanvas?.getContext("2d");

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  const sparks = [];
  const MAX_SPARKS = 48;

  function resizeTrail() {
    if (!trailCanvas) return;
    trailCanvas.width = window.innerWidth;
    trailCanvas.height = window.innerHeight;
  }

  function spawnSpark(x, y, force = false) {
    if (prefersReduced || !trailCtx) return;
    if (!force && sparks.length > MAX_SPARKS) sparks.shift();
    const hue = Math.random() > 0.55 ? 75 : Math.random() * 360;
    sparks.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 3.2,
      vy: (Math.random() - 0.5) * 3.2 - 0.6,
      life: 1,
      decay: 0.018 + Math.random() * 0.025,
      size: 1.5 + Math.random() * 3.5,
      hue,
      glow: Math.random() > 0.7,
    });
  }

  function drawSparks() {
    if (!trailCtx || !trailCanvas) return;
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.04;
      s.life -= s.decay;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      trailCtx.beginPath();
      trailCtx.globalAlpha = s.life;
      if (s.glow) {
        trailCtx.shadowBlur = 12;
        trailCtx.shadowColor = `hsla(${s.hue}, 100%, 60%, ${s.life})`;
      } else {
        trailCtx.shadowBlur = 0;
      }
      trailCtx.fillStyle =
        s.hue === 75
          ? `rgba(200, 255, 0, ${s.life})`
          : `hsla(${s.hue}, 90%, 62%, ${s.life})`;
      trailCtx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
      trailCtx.fill();
    }
    trailCtx.globalAlpha = 1;
    trailCtx.shadowBlur = 0;
  }

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    if (dot) {
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    }
    if (ring) {
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
    }
    drawSparks();
    requestAnimationFrame(animateCursor);
  }

  if (!isTouch) {
    resizeTrail();
    window.addEventListener("resize", resizeTrail);
    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (Math.random() > 0.35) spawnSpark(mouseX, mouseY);
    });
    document.addEventListener("mousedown", () => {
      document.body.classList.add("cursor-click");
      for (let i = 0; i < 12; i++) spawnSpark(mouseX, mouseY, true);
    });
    document.addEventListener("mouseup", () => {
      document.body.classList.remove("cursor-click");
    });

    const hoverables = "a, button, .gallery-item, .copy-btn, .btn, .social-btn";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverables))
        document.body.classList.add("cursor-hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverables))
        document.body.classList.remove("cursor-hover");
    });

    animateCursor();
  }

  /* ---------- Ambient particles ---------- */
  const pCanvas = document.getElementById("particles");
  const pCtx = pCanvas?.getContext("2d");
  let particles = [];
  let w = 0;
  let h = 0;

  function resizeParticles() {
    if (!pCanvas) return;
    w = pCanvas.width = window.innerWidth;
    h = pCanvas.height = window.innerHeight;
    const count = Math.min(70, Math.floor((w * h) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35,
      a: Math.random() * 0.45 + 0.1,
      hue: Math.random() > 0.6 ? 75 : Math.random() * 360,
    }));
  }

  function tickParticles() {
    if (!pCtx || prefersReduced) return;
    pCtx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      pCtx.beginPath();
      pCtx.globalAlpha = p.a;
      pCtx.fillStyle =
        p.hue === 75 ? "rgb(200,255,0)" : `hsl(${p.hue}, 85%, 60%)`;
      pCtx.shadowBlur = 8;
      pCtx.shadowColor =
        p.hue === 75 ? "rgba(200,255,0,0.6)" : `hsla(${p.hue},85%,60%,0.5)`;
      pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      pCtx.fill();
    }
    pCtx.globalAlpha = 1;
    pCtx.shadowBlur = 0;
    requestAnimationFrame(tickParticles);
  }

  if (pCanvas && !prefersReduced) {
    resizeParticles();
    window.addEventListener("resize", resizeParticles);
    tickParticles();
  }

  /* ---------- Nav scroll + mobile menu ---------- */
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  window.addEventListener(
    "scroll",
    () => {
      nav?.classList.toggle("scrolled", window.scrollY > 24);
    },
    { passive: true }
  );

  navToggle?.addEventListener("click", () => {
    mobileMenu?.classList.toggle("open");
    document.body.classList.toggle("menu-open");
  });

  mobileMenu?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      document.body.classList.remove("menu-open");
    });
  });

  /* ---------- Copy contract ---------- */
  const copyBtn = document.getElementById("copyBtn");
  const contractAddr = document.getElementById("contractAddr");
  const toast = document.getElementById("toast");

  copyBtn?.addEventListener("click", async () => {
    const text =
      contractAddr?.textContent?.trim() ||
      "0x4c2d4ecaa4fcfffcd8da40533a0a1aed8a3c4157";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast?.classList.add("show");
    setTimeout(() => toast?.classList.remove("show"), 1800);
  });

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Gallery lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      const src = item.getAttribute("data-src");
      const caption = item.getAttribute("data-caption") || "";
      if (!src || !lightbox) return;
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      lightboxCaption.textContent = caption;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  /* ---------- Magnetic buttons (subtle magic) ---------- */
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll(".btn-primary").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Click burst on primary CTAs ---------- */
  document.querySelectorAll(".btn-primary").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (isTouch || prefersReduced) return;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      for (let i = 0; i < 18; i++) spawnSpark(cx, cy, true);
    });
  });
})();

/**
 * ============================================================
 *  YILBAŞI KUTLAMA MODU (js/newyear.js)
 *  - config.js -> newYearMode üzerinden tamamen düzenlenebilir
 *  - Hafif & 60 FPS optimize <canvas> kar yağışı (mobilde max 26 kar tanesi)
 *  - Canlı 2027 geri sayımı (tarih geçince "2027'ye Hoş Geldin!")
 *  - İşaretlenebilir & localStorage kayıtlı hedef listesi
 *  - Altın parıltı/konfeti patlatan 2027 Dilek Kartı
 * ============================================================
 */

(function () {
  "use strict";

  const GOALS_STORAGE_KEY = "elif_newyear_goals_v1";

  function isMobile() {
    return window.innerWidth <= 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }

  function loadCheckedGoals() {
    try {
      const raw = localStorage.getItem(GOALS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveCheckedGoals(indices) {
    try {
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(indices));
    } catch (_err) {}
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  /* ----------------------------------------------------------
   * 1. HAFİF KAR YAĞIŞI CANVAS MOTORU (Sadece Yılbaşı Modunda Aktif)
   * ---------------------------------------------------------- */
  function createSnowEngine() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) {
      return { start() {}, stop() {} };
    }
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      return { start() {}, stop() {} };
    }

    let w = 0;
    let h = 0;
    let mobile = isMobile();
    let flakes = [];
    let rafId = null;
    let running = false;
    let lastTime = 0;

    function resize() {
      mobile = isMobile();
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      flakes = [];
      // Mobilde en fazla 26, masaüstünde en fazla 42 kar tanesi
      const count = mobile ? 26 : 42;
      for (let i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 2.4 + 1.2,
          vy: Math.random() * 0.9 + 0.45,
          vx: (Math.random() - 0.5) * 0.35,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: Math.random() * 0.015 + 0.008,
          alpha: Math.random() * 0.55 + 0.35,
          gold: i % 8 === 0
        });
      }
    }

    function loop(now) {
      rafId = null;
      if (!running || document.hidden) return;

      const minInterval = mobile ? 28 : 16;
      if (lastTime && now - lastTime < minInterval) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      const dt = lastTime ? Math.min(2, (now - lastTime) / 16.67) : 1;
      lastTime = now;

      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.sway += f.swaySpeed * dt;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.sway) * 0.35) * dt;

        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x < -6) f.x = w + 6;
        if (f.x > w + 6) f.x = -6;

        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.gold ? "#ffe5a3" : "#f4f8ff";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(loop);
    }

    function start() {
      canvas.hidden = false;
      running = true;
      resize();
      seed();
      if (!rafId && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
      }
    }

    function stop() {
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      ctx.clearRect(0, 0, w, h);
      canvas.hidden = true;
    }

    document.addEventListener("visibilitychange", () => {
      if (!running) return;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
      }
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      if (!running) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        seed();
      }, 180);
    });

    return { start, stop };
  }

  /* ----------------------------------------------------------
   * 2. YILBAŞI MODU DENETLEYİCİSİ
   * ---------------------------------------------------------- */
  const snow = createSnowEngine();
  let countdownTimer = null;
  let bound = false;

  function getCfg() {
    return (window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.newYearMode) || {};
  }

  function renderGoals() {
    const cfg = getCfg();
    const goalsCfg = cfg.goals || {};
    const listEl = document.getElementById("ny-goals-list");
    const progressEl = document.getElementById("ny-goals-progress");
    if (!listEl) return;

    const items = Array.isArray(goalsCfg.items) && goalsCfg.items.length
      ? goalsCfg.items
      : ["Birlikte ilk yeni yıl kahvesini içmek ☕"];

    const checked = new Set(loadCheckedGoals().filter((i) => i >= 0 && i < items.length));

    listEl.innerHTML = items.map((text, idx) => {
      const isDone = checked.has(idx);
      return `
        <li class="ny-goal-item ${isDone ? "done" : ""}">
          <label class="ny-goal-label">
            <input type="checkbox" class="ny-goal-checkbox" data-goal-idx="${idx}" ${isDone ? "checked" : ""} />
            <span class="ny-check-box" aria-hidden="true">${isDone ? "✓" : ""}</span>
            <span class="ny-goal-text">${text}</span>
          </label>
        </li>
      `;
    }).join("");

    if (progressEl) {
      progressEl.textContent = `${checked.size} / ${items.length}`;
    }
  }

  function updateCountdown() {
    const cfg = getCfg();
    const cd = cfg.countdown || {};
    const targetMs = Date.parse(cd.targetDate || "2027-01-01T00:00:00");
    const nowMs = Date.now();
    const diff = targetMs - nowMs;

    const gridEl = document.getElementById("ny-countdown-grid");
    const arrivedEl = document.getElementById("ny-arrived-box");
    const dEl = document.getElementById("ny-days");
    const hEl = document.getElementById("ny-hours");
    const mEl = document.getElementById("ny-minutes");
    const sEl = document.getElementById("ny-seconds");

    if (Number.isNaN(targetMs) || diff <= 0) {
      if (gridEl) gridEl.hidden = true;
      if (arrivedEl) arrivedEl.hidden = false;
      return;
    }

    if (gridEl) gridEl.hidden = false;
    if (arrivedEl) arrivedEl.hidden = true;

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (dEl) dEl.textContent = pad2(days);
    if (hEl) hEl.textContent = pad2(hours);
    if (mEl) mEl.textContent = pad2(mins);
    if (sEl) sEl.textContent = pad2(secs);
  }

  function hydrate() {
    const cfg = getCfg();
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    setText("ny-eyebrow", cfg.eyebrow || "Yeni Yıl Sürprizi · 2027");
    setText("ny-title", cfg.title || "Mutlu Yıllar! ✨");
    setText("ny-subtitle", cfg.subtitle || "");
    setText("ny-romantic-note", cfg.romanticNote || "");
    setText("ny-switch-birthday", cfg.switchToBirthdayLabel || "🎂 Doğum Günü Moduna Dön");
    setText("ny-logout-btn", cfg.logoutLabel || "Çıkış Yap");

    const cd = cfg.countdown || {};
    setText("ny-countdown-title", cd.title || "2027'ye Kalan Süre");
    setText("ny-arrived-title", cd.arrivedTitle || "2027'ye Hoş Geldin! 🎉");
    setText("ny-arrived-subtitle", cd.arrivedSubtitle || "");

    const goals = cfg.goals || {};
    setText("ny-goals-title", goals.title || "2027 Birlikte Yapacaklarımız");
    setText("ny-goals-subtitle", goals.subtitle || "");

    const wish = cfg.wishCard || {};
    setText("ny-wish-card-title", wish.title || "2027 Dilek Kartı");
    setText("ny-wish-closed-hint", wish.closedHint || "Sürpriz yeni yıl dileğini açmak için karta dokun 🎁");
    setText("ny-wish-open-label", wish.openButton || "Kartı Aç ✨");
    setText("ny-wish-title", wish.wishTitle || "En Büyük Dileğim Sensin");
    setText("ny-wish-message", wish.wishMessage || "");
    setText("ny-wish-sign", wish.wishSign || "Mutlu Yıllar · 2027");

    renderGoals();
    updateCountdown();
  }

  function bindEvents() {
    if (bound) return;
    bound = true;

    const listEl = document.getElementById("ny-goals-list");
    if (listEl) {
      listEl.addEventListener("change", (e) => {
        const cb = e.target.closest(".ny-goal-checkbox");
        if (!cb) return;
        const checkedIndices = [];
        listEl.querySelectorAll(".ny-goal-checkbox").forEach((input) => {
          if (input.checked) checkedIndices.push(Number(input.dataset.goalIdx));
        });
        saveCheckedGoals(checkedIndices);
        renderGoals();
      });
    }

    const wishCard = document.getElementById("ny-wish-card");
    const wishFront = document.getElementById("ny-wish-front");
    const wishBack = document.getElementById("ny-wish-back");
    if (wishCard && wishFront && wishBack) {
      const toggleWishCard = () => {
        const isOpen = wishCard.classList.toggle("opened");
        wishCard.setAttribute("aria-expanded", String(isOpen));
        wishFront.hidden = isOpen;
        wishBack.hidden = !isOpen;
        if (isOpen && window.BirthdayFX) {
          window.BirthdayFX.playChime();
          const rect = wishCard.getBoundingClientRect();
          window.BirthdayFX.burst({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height * 0.4,
            count: isMobile() ? 22 : 40,
            palette: ["#ffd875", "#ffefb0", "#d93b52", "#ffffff", "#f0b94b"]
          });
        }
      };

      wishCard.addEventListener("click", toggleWishCard);
      wishCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleWishCard();
        }
      });
    }
  }

  window.NewYearMode = {
    hydrate,
    enter() {
      bindEvents();
      hydrate();
      const nyApp = document.getElementById("newyear-app");
      const bdApp = document.getElementById("app");
      const bottomNav = document.getElementById("bottom-nav");
      const ambientCanvas = document.getElementById("ambient-canvas");

      if (bdApp) bdApp.hidden = true;
      if (bottomNav) bottomNav.hidden = true;
      if (nyApp) nyApp.hidden = false;
      if (ambientCanvas) ambientCanvas.hidden = true;

      document.body.classList.add("newyear-mode");
      snow.start();

      clearInterval(countdownTimer);
      countdownTimer = setInterval(updateCountdown, 1000);
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    exit() {
      const nyApp = document.getElementById("newyear-app");
      const ambientCanvas = document.getElementById("ambient-canvas");

      if (nyApp) nyApp.hidden = true;
      if (ambientCanvas) ambientCanvas.hidden = false;
      document.body.classList.remove("newyear-mode");
      snow.stop();
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  };
})();

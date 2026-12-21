/**
 * ============================================================
 *  ANA UYGULAMA MOTORU (script.js)
 *  - Arka plan yıldızlar & süzülen kalp parçacıkları animasyonu
 *  - Konfeti & kalp patlaması efekti (BirthdayFX.burst)
 *  - Giriş kilidi ("2312" veya "23 12" boşluklu kabul)
 *  - Mini müzik çalar (MP3 + yerleşik yumuşak müzik kutusu)
 *  - Modal yönetimi, kaydırma animasyonları ve alt navigasyon
 * ============================================================
 */

(function () {
  "use strict";

  const CFG = window.BIRTHDAY_CONFIG;

  // Diğer modüllerin ortak kullanabileceği yardımcılar
  const BirthdayFX = {
    burst: function () {},
    playChime: function () {},
    openModal: function () {},
    closeModal: function () {},
    setAmbientMode: function () {}
  };
  window.BirthdayFX = BirthdayFX;

  function isMobileViewport() {
    return window.innerWidth <= 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }

  /* ----------------------------------------------------------
   * 1. ARKA PLAN: HAFİF YILDIZLAR & SÜZÜLEN KALPLER (60 FPS)
   * ---------------------------------------------------------- */
  function initAmbientCanvas() {
    const canvas = document.getElementById("ambient-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let mobile = isMobileViewport();
    let mode = "lock"; // "lock" | "app"
    let rafId = null;
    let lastFrameAt = 0;
    let isPageHidden = document.hidden;

    const stars = [];
    const hearts = [];
    const shootingStars = [];

    function resize() {
      mobile = isMobileViewport();
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawHeartPath(size) {
      ctx.beginPath();
      const top = size * 0.3;
      ctx.moveTo(0, top);
      ctx.bezierCurveTo(0, 0, -size, 0, -size, top);
      ctx.bezierCurveTo(-size, (size + top) * 0.5, 0, (size + top) * 0.9, 0, size * 1.12);
      ctx.bezierCurveTo(0, (size + top) * 0.9, size, (size + top) * 0.5, size, top);
      ctx.bezierCurveTo(size, 0, 0, 0, 0, top);
      ctx.closePath();
    }

    function seedParticles() {
      stars.length = 0;
      hearts.length = 0;
      shootingStars.length = 0;

      // Toplam parçacık: mobilde <= 22, masaüstünde <= 40
      const starCount = mobile ? 16 : 28;
      const heartCount = mobile ? 6 : 12;

      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.5 + 0.55,
          alpha: Math.random() * 0.55 + 0.25,
          twinkleSpeed: Math.random() * 0.02 + 0.008,
          phase: Math.random() * Math.PI * 2,
          driftY: Math.random() * 0.08 + 0.03,
          tint: i % 5 === 0 ? "#ffe5bd" : i % 7 === 0 ? "#ffd4e3" : "#f8fbff"
        });
      }

      const colors = [
        "#f598b4",
        "#f8d098",
        "#ffb2c6",
        "#e880a6"
      ];
      for (let i = 0; i < heartCount; i++) {
        hearts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() * 5.2 + 3.8,
          speedY: Math.random() * 0.42 + 0.2,
          swayAmp: Math.random() * 16 + 8,
          swaySpeed: Math.random() * 0.012 + 0.006,
          phase: Math.random() * Math.PI * 2,
          alpha: Math.random() * 0.28 + 0.14,
          color: colors[i % colors.length],
          tilt: (Math.random() - 0.5) * 0.35
        });
      }
    }

    function drawStaticAppSky() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.globalAlpha = s.alpha * 0.8;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function maybeSpawnShootingStar() {
      if (mobile || mode !== "lock") return;
      if (shootingStars.length < 1 && Math.random() < 0.004) {
        shootingStars.push({
          x: Math.random() * w * 0.72,
          y: Math.random() * h * 0.32,
          vx: 5.5 + Math.random() * 2.5,
          vy: 2.2 + Math.random() * 1.4,
          len: 10,
          life: 1
        });
      }
    }

    let time = 0;
    function tick(now) {
      rafId = null;
      if (isPageHidden) return;

      // Giriş ekranı geçildikten sonra arka planı statik tutarak CPU/GPU tasarrufu sağla
      if (mode === "app") {
        drawStaticAppSky();
        return;
      }

      const frameInterval = mobile ? 33 : 16; // mobilde 30 FPS, masaüstünde 60 FPS
      if (now - lastFrameAt < frameInterval) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastFrameAt = now;
      time += 1;

      ctx.clearRect(0, 0, w, h);

      // 1. Yıldızlar (shadowBlur yok)
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y -= s.driftY;
        if (s.y < -4) {
          s.y = h + 4;
          s.x = Math.random() * w;
        }
        const twinkle = 0.6 + 0.4 * Math.sin(time * s.twinkleSpeed + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Kayan yıldız (yalnızca masaüstü giriş ekranında, sade çizgi)
      maybeSpawnShootingStar();
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.02;
        if (st.life <= 0 || st.x > w + 100 || st.y > h + 100) {
          shootingStars.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = st.life * 0.72;
        ctx.strokeStyle = "#fff0d4";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * st.len, st.y - st.vy * st.len);
        ctx.stroke();
      }

      // 3. Hafif süzülen kalpler (shadowBlur tamamen kaldırıldı)
      for (let i = 0; i < hearts.length; i++) {
        const ht = hearts[i];
        ht.y -= ht.speedY;
        const swayX = Math.sin(time * ht.swaySpeed + ht.phase) * ht.swayAmp;
        if (ht.y < -ht.size * 3) {
          ht.y = h + ht.size * 2;
          ht.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(ht.x + swayX, ht.y);
        ctx.rotate(ht.tilt);
        ctx.globalAlpha = ht.alpha;
        ctx.fillStyle = ht.color;
        drawHeartPath(ht.size);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (isPageHidden) return;
      if (mode === "app") {
        drawStaticAppSky();
        return;
      }
      if (!rafId) {
        lastFrameAt = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    BirthdayFX.setAmbientMode = function (nextMode) {
      mode = nextMode === "app" ? "app" : "lock";
      stopLoop();
      if (mode === "app") {
        drawStaticAppSky();
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", () => {
      isPageHidden = document.hidden;
      if (isPageHidden) stopLoop();
      else startLoop();
    });

    resize();
    seedParticles();
    startLoop();

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        seedParticles();
        if (mode === "app") drawStaticAppSky();
      }, 180);
    });
  }

  /* ----------------------------------------------------------
   * 2. KONFETİ & KALP PATLAMASI EFEKTİ (GPU / CANVAS OPTİMİZE)
   * ---------------------------------------------------------- */
  function initBurstCanvas() {
    const canvas = document.getElementById("burst-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let mobile = isMobileViewport();
    let particles = [];
    let rafId = null;
    let lastTime = 0;

    function getMaxParticles() {
      return mobile ? 24 : 42;
    }

    function resize() {
      mobile = isMobileViewport();
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawMiniHeart(size) {
      ctx.beginPath();
      const t = size * 0.3;
      ctx.moveTo(0, t);
      ctx.bezierCurveTo(0, 0, -size, 0, -size, t);
      ctx.bezierCurveTo(-size, (size + t) * 0.5, 0, (size + t) * 0.9, 0, size * 1.12);
      ctx.bezierCurveTo(0, (size + t) * 0.9, size, (size + t) * 0.5, size, t);
      ctx.bezierCurveTo(size, 0, 0, 0, 0, t);
      ctx.closePath();
      ctx.fill();
    }

    function loop(now) {
      rafId = null;
      if (document.hidden) {
        particles.length = 0;
        ctx.clearRect(0, 0, w, h);
        return;
      }

      const dt = lastTime ? Math.min(2, (now - lastTime) / 16.67) : 1;
      lastTime = now;

      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.988;
        p.rot += p.vRot * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0 || p.y > h + 30) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.shape === "heart") {
          drawMiniHeart(p.size);
        } else if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size, -p.size * 0.42, p.size * 2, p.size * 0.84);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        lastTime = 0;
        ctx.clearRect(0, 0, w, h);
      }
    }

    BirthdayFX.burst = function (options = {}) {
      if (document.hidden) return;
      const maxTotal = getMaxParticles();
      const originX = options.x !== undefined ? options.x : w * 0.5;
      const originY = options.y !== undefined ? options.y : h * 0.45;
      const requested = options.count || maxTotal;
      const count = Math.min(requested, maxTotal);
      const palette = options.palette || ["#f797b4", "#fae0b0", "#ff6b93", "#fff5e6", "#d99cff", "#f0c98d"];

      // Eski parçacıkları temizleyerek maksimum sınırı asla aşma
      if (particles.length + count > maxTotal) {
        particles.splice(0, particles.length + count - maxTotal);
      }

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 7.8 + 3.0;
        const r = Math.random();
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (Math.random() * 4.2 + 2.0),
          gravity: 0.18 + Math.random() * 0.08,
          size: Math.random() * 5.2 + 4.2,
          color: palette[i % palette.length],
          shape: r < 0.35 ? "heart" : r < 0.72 ? "rect" : "circle",
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.009
        });
      }

      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        particles.length = 0;
        ctx.clearRect(0, 0, w, h);
      }
    });

    resize();
    window.addEventListener("resize", resize);
  }

  /* ----------------------------------------------------------
   * 3. MİNİ MÜZİK ÇALAR (MP3 + YERLEŞİK MÜZİK KUTUSU)
   * ---------------------------------------------------------- */
  function createMusicController() {
    const playerEl = document.getElementById("music-player");
    const audio = document.getElementById("bg-audio");
    const toggleBtn = document.getElementById("music-toggle");
    const nextBtn = document.getElementById("music-next");
    const iconPlay = document.getElementById("music-icon-play");
    const iconPause = document.getElementById("music-icon-pause");
    const titleEl = document.getElementById("music-title");
    const artistEl = document.getElementById("music-artist");

    const tracks = (CFG.music && CFG.music.tracks) || [];
    let currentIdx = 0;
    let isPlaying = false;
    let usingSynth = false;
    let audioCtx = null;
    let synthTimer = null;
    let noteStep = 0;

    // Yumuşak romantik müzik kutusu melodisi (MP3 yoksa devreye girer)
    const melodies = [
      [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 440.0, 349.23],
      [392.0, 440.0, 493.88, 587.33, 523.25, 493.88, 440.0, 392.0, 329.63, 392.0, 440.0, 493.88]
    ];

    function ensureAudioCtx() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playBellNote(freq, duration = 0.9, gainLevel = 0.05) {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.04);
      osc2.stop(now + duration + 0.04);
    }

    BirthdayFX.playChime = function () {
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, idx) => {
        setTimeout(() => playBellNote(f, 1.15, 0.055), idx * 95);
      });
    };

    function updateUI() {
      const track = tracks[currentIdx] || { title: "Müzik Kutusu", artist: "Doğum Günü" };
      titleEl.textContent = track.title;
      artistEl.textContent = usingSynth ? "Yerleşik Müzik Kutusu" : track.artist;
      iconPlay.hidden = isPlaying;
      iconPause.hidden = !isPlaying;
      playerEl.classList.toggle("playing", isPlaying);
    }

    function stopSynth() {
      if (synthTimer) {
        clearInterval(synthTimer);
        synthTimer = null;
      }
    }

    function startSynth() {
      stopSynth();
      usingSynth = true;
      isPlaying = true;
      updateUI();
      const notes = melodies[currentIdx % melodies.length];
      playBellNote(notes[noteStep % notes.length], 1.1, 0.045);
      noteStep += 1;
      synthTimer = setInterval(() => {
        if (!isPlaying) return;
        playBellNote(notes[noteStep % notes.length], 1.15, 0.042);
        noteStep += 1;
      }, 620);
    }

    function playCurrent() {
      const track = tracks[currentIdx];
      if (!track || !track.src) {
        if (CFG.music.enableBuiltInFallback) startSynth();
        return;
      }

      audio.volume = CFG.music.defaultVolume ?? 0.55;
      if (audio.dataset.src !== track.src) {
        audio.src = track.src;
        audio.dataset.src = track.src;
      }

      usingSynth = false;
      audio
        .play()
        .then(() => {
          stopSynth();
          isPlaying = true;
          updateUI();
        })
        .catch(() => {
          // Dosya henüz eklenmediyse veya tarayıcı izin vermediyse müzik kutusuna geç
          if (CFG.music.enableBuiltInFallback) {
            startSynth();
          } else {
            isPlaying = false;
            updateUI();
          }
        });
    }

    function pauseAll() {
      isPlaying = false;
      audio.pause();
      stopSynth();
      updateUI();
    }

    audio.addEventListener("ended", () => {
      if (tracks.length > 0) {
        currentIdx = (currentIdx + 1) % tracks.length;
        playCurrent();
      }
    });

    audio.addEventListener("error", () => {
      if (isPlaying && CFG.music.enableBuiltInFallback && !usingSynth) {
        startSynth();
      }
    });

    toggleBtn.addEventListener("click", () => {
      if (isPlaying) pauseAll();
      else playCurrent();
    });

    nextBtn.addEventListener("click", () => {
      if (tracks.length === 0) return;
      currentIdx = (currentIdx + 1) % tracks.length;
      noteStep = 0;
      if (isPlaying) playCurrent();
      else updateUI();
    });

    updateUI();

    return {
      activate() {
        playerEl.hidden = false;
        if (CFG.music && CFG.music.autoplayOnUnlock) {
          playCurrent();
        }
      }
    };
  }

  /* ----------------------------------------------------------
   * 4. METİNLERİ CONFIG.JS'DEN DOLDUR
   * ---------------------------------------------------------- */
  function hydrateStaticText() {
    const C = window.BIRTHDAY_CONFIG;
    document.title = C.meta.siteTitle;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    setText("lock-eyebrow", C.lock.eyebrow);
    setText("lock-title", C.lock.title);
    setText("lock-subtitle", C.lock.subtitle);
    setText("lock-hint", C.lock.hint);
    const lockInput = document.getElementById("lock-input");
    if (lockInput) lockInput.placeholder = C.lock.inputPlaceholder;
    const lockBtnSpan = document.querySelector("#lock-submit span");
    if (lockBtnSpan) lockBtnSpan.textContent = C.lock.buttonText;

    setText("hero-eyebrow", C.meta.heroEyebrow);
    setText("hero-title", C.meta.heroTitle);
    setText("hero-subtitle", C.meta.heroSubtitle);
    const heroCtaSpan = document.querySelector("#hero-cta span");
    if (heroCtaSpan) heroCtaSpan.textContent = C.meta.heroButton;
    setText("hero-date-badge", C.meta.birthdayDate);

    setText("timeline-eyebrow", C.timeline.eyebrow);
    setText("timeline-title", C.timeline.title);
    setText("timeline-subtitle", C.timeline.subtitle);

    setText("games-eyebrow", C.games.eyebrow);
    setText("games-title", C.games.title);
    setText("games-subtitle", C.games.subtitle);
    setText("tab-memory", C.games.memory && C.games.memory.tabLabel);
    setText("tab-wheel", C.games.wheel && C.games.wheel.tabLabel);
    setText("tab-catch", C.games.catch && C.games.catch.tabLabel);
    setText("tab-scratch", C.games.scratch && C.games.scratch.tabLabel);
    setText("tab-whoMore", C.games.whoMore && C.games.whoMore.tabLabel);
    setText("tab-puzzle", C.games.puzzle && C.games.puzzle.tabLabel);

    setText("slap-eyebrow", C.slapGame.eyebrow);
    setText("slap-title", C.slapGame.title);
    setText("slap-subtitle", C.slapGame.subtitle);

    setText("cake-eyebrow", C.cake.eyebrow);
    setText("cake-title", C.cake.title);
    setText("cake-subtitle", C.cake.subtitle);
    setText("footer-text", `Sevgiyle hazırlandı · ${C.meta.recipientName} için · ${C.meta.birthdayDate}`);
  }

  // Edit Modu "Önizle / Kaydet" yaptığında tüm bölümleri anında günceller
  window.refreshBirthdayApp = function () {
    hydrateStaticText();
    if (window.initTimelineSection) window.initTimelineSection();
    if (window.initGamesSection) window.initGamesSection();
    if (window.initSlapSection) window.initSlapSection();
    if (window.initCakeSection) window.initCakeSection();
    if (window.initWheelRedraw) window.initWheelRedraw();
    if (window.NewYearMode && window.NewYearMode.hydrate) window.NewYearMode.hydrate();
  };

  /* ----------------------------------------------------------
   * 5. MODAL YÖNETİMİ
   * ---------------------------------------------------------- */
  function initModals() {
    BirthdayFX.openModal = function (id) {
      const modal = document.getElementById(id);
      if (!modal) return;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    };

    BirthdayFX.closeModal = function (id) {
      const modal = document.getElementById(id);
      if (!modal) return;
      modal.hidden = true;
      document.body.style.overflow = "";
    };

    document.addEventListener("click", (e) => {
      const closeTarget = e.target.closest("[data-close]");
      if (closeTarget) {
        BirthdayFX.closeModal(closeTarget.dataset.close);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal:not([hidden])").forEach((m) => {
          BirthdayFX.closeModal(m.id);
        });
      }
    });
  }

  /* ----------------------------------------------------------
   * 6. KAYDIRMA ANİMASYONU & ALT NAVİGASYON
   * ---------------------------------------------------------- */
  function initScrollRevealAndNav() {
    const revealEls = document.querySelectorAll(".reveal");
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
        { threshold: 0.14 }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("visible"));
    }

    const navLinks = document.querySelectorAll(".bottom-nav .nav-link");
    const sections = ["timeline", "games", "slap", "cake"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const secObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.dataset.section === id);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px" }
      );
      sections.forEach((sec) => secObs.observe(sec));
    }
  }

  /* ----------------------------------------------------------
   * 7. ÇOKLU ŞİFRE GİRİŞ KİLİDİ (2312 = DOĞUM GÜNÜ, 2401 = YILBAŞI)
   * ---------------------------------------------------------- */
  function initLockScreen(musicCtrl) {
    const lockScreen = document.getElementById("lock-screen");
    const appEl = document.getElementById("app");
    const bottomNav = document.getElementById("bottom-nav");
    const form = document.getElementById("lock-form");
    const input = document.getElementById("lock-input");
    const feedback = document.getElementById("lock-feedback");
    const nySwitchBirthdayBtn = document.getElementById("ny-switch-birthday");
    const nyLogoutBtn = document.getElementById("ny-logout-btn");

    let birthdayUnlockedOnce = false;

    function openBirthdayMode(withBurst) {
      if (window.NewYearMode && window.NewYearMode.exit) {
        window.NewYearMode.exit();
      }
      lockScreen.classList.add("unlocked");
      document.body.classList.remove("locked");
      appEl.hidden = false;
      bottomNav.hidden = false;

      // Giriş ekranı geçildiğinde arka plan animasyonunu hafif statik moda al
      BirthdayFX.setAmbientMode("app");

      if (!birthdayUnlockedOnce) {
        birthdayUnlockedOnce = true;
        musicCtrl.activate();
        initScrollRevealAndNav();
      }

      if (withBurst) {
        const rect = form.getBoundingClientRect();
        BirthdayFX.burst({
          x: rect.left + rect.width / 2,
          y: rect.top,
          count: isMobileViewport() ? 22 : 40
        });
      }

      // Canvas şans çarkı görünür olunca düzgün çizilsin
      if (window.initWheelRedraw) window.initWheelRedraw();
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    function unlockBirthday() {
      const lockCfg = window.BIRTHDAY_CONFIG.lock;
      feedback.textContent = lockCfg.unlockMessage;
      feedback.classList.add("success");

      const rect = form.getBoundingClientRect();
      BirthdayFX.burst({
        x: rect.left + rect.width / 2,
        y: rect.top,
        count: isMobileViewport() ? 22 : 40
      });

      setTimeout(() => openBirthdayMode(false), 420);
    }

    function unlockNewYear() {
      const nyCfg = window.BIRTHDAY_CONFIG.newYearMode || {};
      feedback.textContent = nyCfg.unlockMessage || "Mutlu Yıllar! Gizli yılbaşı modu açıldı ❄️✨";
      feedback.classList.add("success");

      const rect = form.getBoundingClientRect();
      BirthdayFX.burst({
        x: rect.left + rect.width / 2,
        y: rect.top,
        count: isMobileViewport() ? 22 : 40,
        palette: ["#ffd875", "#ffefb0", "#d93b52", "#ffffff", "#f0b94b"]
      });

      setTimeout(() => {
        lockScreen.classList.add("unlocked");
        document.body.classList.remove("locked");
        BirthdayFX.setAmbientMode("app");
        if (window.NewYearMode && window.NewYearMode.enter) {
          window.NewYearMode.enter();
        }
      }, 420);
    }

    function logoutToLock() {
      if (window.NewYearMode && window.NewYearMode.exit) {
        window.NewYearMode.exit();
      }
      appEl.hidden = true;
      bottomNav.hidden = true;
      lockScreen.classList.remove("unlocked");
      document.body.classList.add("locked");
      input.value = "";
      feedback.textContent = "";
      feedback.classList.remove("success");
      BirthdayFX.setAmbientMode("lock");
      setTimeout(() => input.focus({ preventScroll: true }), 250);
    }

    if (nySwitchBirthdayBtn) {
      nySwitchBirthdayBtn.addEventListener("click", () => openBirthdayMode(false));
    }
    if (nyLogoutBtn) {
      nyLogoutBtn.addEventListener("click", logoutToLock);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const lockCfg = window.BIRTHDAY_CONFIG.lock;
      const nyCfg = window.BIRTHDAY_CONFIG.newYearMode || {};
      const birthdayPass = String(lockCfg.password || "2312").replace(/\s+/g, "").toLowerCase();
      const newYearPass = String(nyCfg.password || "2401").replace(/\s+/g, "").toLowerCase();
      const normalized = input.value.replace(/\s+/g, "").toLowerCase();

      if (normalized === birthdayPass) {
        unlockBirthday();
      } else if (newYearPass && normalized === newYearPass) {
        unlockNewYear();
      } else {
        feedback.textContent = lockCfg.wrongMessage;
        feedback.classList.remove("success");
        input.classList.remove("shake");
        void input.offsetWidth;
        input.classList.add("shake");
        input.focus();
      }
    });

    // İlk yüklemede odaklan
    setTimeout(() => input.focus({ preventScroll: true }), 450);
  }

  /* ----------------------------------------------------------
   * 8. BAŞLATMA
   * ---------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    hydrateStaticText();
    initAmbientCanvas();
    initBurstCanvas();
    initModals();

    // Bölüm modüllerini başlat
    if (window.initTimelineSection) window.initTimelineSection();
    if (window.initGamesSection) window.initGamesSection();
    if (window.initSlapSection) window.initSlapSection();
    if (window.initCakeSection) window.initCakeSection();

    const musicCtrl = createMusicController();
    initLockScreen(musicCtrl);
  });
})();

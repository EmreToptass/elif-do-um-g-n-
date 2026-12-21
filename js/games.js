/**
 * ============================================================
 *  3. MİNİ OYUN MERKEZİ (js/games.js)
 *  1) Hafıza Kartları (Memory Match)
 *  2) Ödül Kuponlu Şans Çarkı (Spin Wheel)
 *  3) Kalp & Hediye Yakalama Oyunu (Catch)
 *  4) Dijital Kazı Kazan Kartları (Scratch)
 *  5) "Hangisi Daha Çok?" Çift Oyunu (Who More)
 *  6) Mini Fotoğraf Yapbozu 3×3 (Puzzle)
 * ============================================================
 */

(function () {
  "use strict";

  let stopCatchLoop = null;

  window.initGamesSection = function () {
    const cfg = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.games;
    if (!cfg) return;

    if (stopCatchLoop) {
      stopCatchLoop();
      stopCatchLoop = null;
    }

    initTabs();
    initMemory(cfg.memory);
    initWheel(cfg.wheel);
    initCatch(cfg.catch);
    initScratch(cfg.scratch);
    initWhoMore(cfg.whoMore);
    initPuzzle(cfg.puzzle);
  };

  /* ----------------------------------------------------------
   * SEKME GEÇİŞLERİ
   * ---------------------------------------------------------- */
  function initTabs() {
    const tabsWrap = document.querySelector(".game-tabs");
    if (tabsWrap && tabsWrap.dataset.bound) return;
    if (tabsWrap) tabsWrap.dataset.bound = "1";

    const tabs = document.querySelectorAll(".game-tab");
    const panels = document.querySelectorAll(".game-panel");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          p.classList.toggle("active", p.id === `panel-${target}`);
        });
        if (target !== "catch" && stopCatchLoop) stopCatchLoop();
        if (target === "wheel" && window.initWheelRedraw) window.initWheelRedraw();
        if (target === "scratch" && window.initScratchResize) window.initScratchResize();
      });
    });
  }

  /* ----------------------------------------------------------
   * 1) FOTOĞRAF EŞLEŞTİRME OYUNU (MEMORY MATCH)
   * ---------------------------------------------------------- */
  function initMemory(memCfg) {
    const container = document.getElementById("panel-memory");
    if (!container || !memCfg) return;

    const baseCards = memCfg.cards || [];
    let deck = [];
    let flipped = [];
    let matchedCount = 0;
    let moves = 0;
    let lockBoard = false;
    let seconds = 0;
    let timerId = null;
    let timerStarted = false;

    function shuffle(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startTimer() {
      if (timerStarted) return;
      timerStarted = true;
      timerId = setInterval(() => {
        seconds += 1;
        const timeEl = document.getElementById("mem-time");
        if (timeEl) timeEl.textContent = `${seconds}s`;
      }, 1000);
    }

    function buildBoard() {
      stopTimer();
      flipped = [];
      matchedCount = 0;
      moves = 0;
      seconds = 0;
      timerStarted = false;
      lockBoard = false;

      deck = shuffle([...baseCards, ...baseCards]);

      container.innerHTML = `
        <div class="game-heading">
          <h3>${memCfg.title}</h3>
          <p>${memCfg.subtitle || ""}</p>
        </div>
        <div class="memory-stats">
          <span class="stat-pill">Hamle: <strong id="mem-moves">0</strong></span>
          <span class="stat-pill">Eşleşme: <strong id="mem-pairs">0 / ${baseCards.length}</strong></span>
          <span class="stat-pill">Süre: <strong id="mem-time">0s</strong></span>
        </div>
        <div class="memory-grid" id="mem-grid">
          ${deck
            .map(
              (c, i) => `
            <button type="button" class="mem-card" data-index="${i}" data-id="${c.id}" aria-label="Hafıza kartı ${i + 1}">
              <div class="mem-inner">
                <div class="mem-face mem-front"><span>♡</span></div>
                <div class="mem-face mem-back">
                  <img src="${c.image}" alt="${c.label}" />
                </div>
              </div>
            </button>`
            )
            .join("")}
        </div>
        <div id="mem-win-area"></div>
        <div class="quiz-actions">
          <button type="button" class="btn btn-ghost" id="mem-reset">Kartları Karıştır</button>
        </div>
      `;

      container.querySelectorAll(".mem-card").forEach((card) => {
        card.addEventListener("click", () => flipCard(card));
      });
      document.getElementById("mem-reset").addEventListener("click", buildBoard);
    }

    function flipCard(card) {
      if (lockBoard || card.classList.contains("flipped") || card.classList.contains("matched")) {
        return;
      }

      startTimer();
      card.classList.add("flipped");
      flipped.push(card);

      if (flipped.length === 2) {
        moves += 1;
        document.getElementById("mem-moves").textContent = String(moves);
        const [a, b] = flipped;

        if (a.dataset.id === b.dataset.id) {
          a.classList.add("matched");
          b.classList.add("matched");
          flipped = [];
          matchedCount += 1;
          document.getElementById("mem-pairs").textContent = `${matchedCount} / ${baseCards.length}`;
          window.BirthdayFX.playChime();

          if (matchedCount === baseCards.length) {
            stopTimer();
            const winArea = document.getElementById("mem-win-area");
            winArea.innerHTML = `
              <div class="memory-win">
                <h4 style="margin:0 0 6px;font-family:var(--font-display);font-size:1.35rem;color:var(--accent-gold-soft)">
                  ${memCfg.winTitle}
                </h4>
                <p style="margin:0;font-size:0.9rem;color:var(--text-cream)">
                  ${memCfg.winMessage} (${moves} hamle · ${seconds} sn)
                </p>
              </div>
            `;
            window.BirthdayFX.burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.48, count: 95 });
          }
        } else {
          lockBoard = true;
          setTimeout(() => {
            a.classList.remove("flipped");
            b.classList.remove("flipped");
            flipped = [];
            lockBoard = false;
          }, 760);
        }
      }
    }

    buildBoard();
  }

  /* ----------------------------------------------------------
   * 2) ÖDÜL KUPONLU ŞANS ÇARKI (SPIN WHEEL)
   * ---------------------------------------------------------- */
  function initWheel(wheelCfg) {
    const container = document.getElementById("panel-wheel");
    if (!container || !wheelCfg) return;

    const prizes = wheelCfg.prizes || [];
    const wonHistory = [];

    container.innerHTML = `
      <div class="game-heading">
        <h3>${wheelCfg.title}</h3>
        <p>${wheelCfg.subtitle || ""}</p>
      </div>
      <div class="wheel-layout">
        <div class="wheel-stage">
          <div class="wheel-pointer" aria-hidden="true"></div>
          <canvas id="wheel-canvas" width="420" height="420" aria-label="Ödül çarkı"></canvas>
          <div class="wheel-center-cap" aria-hidden="true">♡</div>
        </div>
        <button type="button" class="btn btn-primary" id="btn-spin-wheel">${wheelCfg.spinButton || "Çarkı Çevir"}</button>
        <div class="won-coupons" id="won-coupons"></div>
      </div>
    `;

    const canvas = document.getElementById("wheel-canvas");
    const ctx = canvas.getContext("2d");
    const spinBtn = document.getElementById("btn-spin-wheel");
    const wonEl = document.getElementById("won-coupons");

    let currentAngle = 0;
    let spinning = false;

    function drawWheel() {
      const size = canvas.width;
      const center = size / 2;
      const radius = size / 2 - 8;
      if (!prizes.length) return;
      const slice = (Math.PI * 2) / prizes.length;

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(currentAngle);

      prizes.forEach((p, i) => {
        const start = i * slice;
        const end = start + slice;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = p.color || (i % 2 === 0 ? "#7c2d52" : "#243366");
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 232, 200, 0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.rotate(start + slice / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#fff8ef";
        ctx.font = "600 17px 'Plus Jakarta Sans', sans-serif";
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 4;
        ctx.fillText(p.label, radius - 22, 6);
        ctx.restore();
      });

      for (let i = 0; i < prizes.length * 2; i++) {
        const a = (i * Math.PI) / prizes.length;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (radius - 2), Math.sin(a) * (radius - 2), 3.5, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? "#ffe7be" : "#f69bb6";
        ctx.fill();
      }

      ctx.restore();
    }

    function showPrizeModal(prize) {
      document.getElementById("prize-title").textContent = prize.label;
      document.getElementById("prize-desc").textContent = prize.description;
      document.getElementById("prize-code").textContent = prize.code;
      const copyBtn = document.getElementById("btn-copy-coupon");
      copyBtn.textContent = "Kopyala";
      copyBtn.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(prize.code).catch(() => {});
        copyBtn.textContent = "Kopyalandı ✓";
      };

      if (!wonHistory.includes(prize.code)) {
        wonHistory.push(prize.code);
        const tag = document.createElement("span");
        tag.className = "mini-coupon";
        tag.textContent = `🎟️ ${prize.label} (${prize.code})`;
        wonEl.appendChild(tag);
      }

      window.BirthdayFX.playChime();
      window.BirthdayFX.burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.42, count: 90 });
      window.BirthdayFX.openModal("prize-modal");
    }

    function spin() {
      if (spinning || !prizes.length) return;
      spinning = true;
      spinBtn.disabled = true;

      const slice = (Math.PI * 2) / prizes.length;
      const winnerIdx = Math.floor(Math.random() * prizes.length);
      const targetAngleMod = -Math.PI / 2 - (winnerIdx * slice + slice / 2);
      const extraSpins = (5 + Math.floor(Math.random() * 2)) * Math.PI * 2;
      const startAngle = currentAngle;
      const normalizedStart = ((startAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const normalizedTarget = ((targetAngleMod % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const delta = extraSpins + ((normalizedTarget - normalizedStart + Math.PI * 2) % (Math.PI * 2));

      const duration = 4200;
      const startTime = performance.now();

      function animate(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = 1 - Math.pow(1 - t, 4);
        currentAngle = startAngle + delta * ease;
        drawWheel();
        if (t < 1) requestAnimationFrame(animate);
        else {
          spinning = false;
          spinBtn.disabled = false;
          showPrizeModal(prizes[winnerIdx]);
        }
      }

      requestAnimationFrame(animate);
    }

    spinBtn.addEventListener("click", spin);
    window.initWheelRedraw = drawWheel;
    drawWheel();
  }

  /* ----------------------------------------------------------
   * 3) KALP & HEDİYE YAKALAMA OYUNU (CATCH GAME)
   * ---------------------------------------------------------- */
  function initCatch(catchCfg) {
    const container = document.getElementById("panel-catch");
    if (!container || !catchCfg) return;

    const targetScore = Math.max(30, Number(catchCfg.targetScore) || 150);

    container.innerHTML = `
      <div class="game-heading">
        <h3>${catchCfg.title || "Kalp & Hediye Yakalama"}</h3>
        <p>${catchCfg.subtitle || ""}</p>
      </div>
      <div class="memory-stats">
        <span class="stat-pill">Puan: <strong id="catch-score">0</strong> / ${targetScore}</span>
        <span class="stat-pill">Yakalanan: <strong id="catch-count">0</strong></span>
      </div>
      <div class="catch-stage">
        <canvas id="catch-canvas" width="380" height="420" aria-label="Kalp yakalama oyunu"></canvas>
        <div class="catch-overlay" id="catch-overlay">
          <div class="catch-overlay-card">
            <div style="font-size:2.2rem;margin-bottom:6px">💖 🎁 ⭐</div>
            <h4 id="catch-ov-title">Hazır mısın?</h4>
            <p id="catch-ov-msg">Parmağını veya fareyi kaydırarak sepeti yönet, kırık kalplerden kaç!</p>
            <button type="button" class="btn btn-primary" id="catch-start-btn">Başla ✨</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById("catch-canvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("catch-score");
    const countEl = document.getElementById("catch-count");
    const overlay = document.getElementById("catch-overlay");
    const ovTitle = document.getElementById("catch-ov-title");
    const ovMsg = document.getElementById("catch-ov-msg");
    const startBtn = document.getElementById("catch-start-btn");

    const W = canvas.width;
    const H = canvas.height;
    const basket = { x: W / 2, y: H - 40, w: 86, h: 28 };
    let score = 0;
    let caught = 0;
    let items = [];
    let popups = [];
    let running = false;
    let rafId = null;
    let spawnTick = 0;
    let damageFlash = 0;

    const itemTypes = [
      { emoji: "💖", pts: 10, prob: 0.45, color: "#ff9bb5" },
      { emoji: "⭐", pts: 15, prob: 0.25, color: "#ffe3a3" },
      { emoji: "🎁", pts: 25, prob: 0.12, color: "#f7c8e0" },
      { emoji: "💔", pts: -20, prob: 0.18, color: "#ff6b8b" }
    ];

    function pickItemType() {
      const r = Math.random();
      let acc = 0;
      for (let i = 0; i < itemTypes.length; i++) {
        acc += itemTypes[i].prob;
        if (r <= acc) return itemTypes[i];
      }
      return itemTypes[0];
    }

    function setBasketByClientX(clientX) {
      const rect = canvas.getBoundingClientRect();
      const relX = ((clientX - rect.left) / rect.width) * W;
      basket.x = Math.max(basket.w / 2, Math.min(W - basket.w / 2, relX));
    }

    function stopGame() {
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
    stopCatchLoop = stopGame;

    function startGame() {
      stopGame();
      score = 0;
      caught = 0;
      items = [];
      popups = [];
      spawnTick = 0;
      damageFlash = 0;
      basket.x = W / 2;
      scoreEl.textContent = "0";
      countEl.textContent = "0";
      overlay.hidden = true;
      running = true;
      loop();
    }

    function winGame() {
      stopGame();
      ovTitle.textContent = catchCfg.winTitle || "Bravo Sevgilim! 💖";
      ovMsg.textContent = catchCfg.winMessage || "Tüm kalpleri topladın!";
      startBtn.textContent = "Tekrar Oyna ✨";
      overlay.hidden = false;
      window.BirthdayFX.playChime();
      window.BirthdayFX.burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.45, count: 110 });
    }

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);

      // Hafif koyu gece gradyanı
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "rgba(15, 22, 50, 0.92)");
      bg.addColorStop(1, "rgba(38, 18, 44, 0.94)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      if (damageFlash > 0) {
        ctx.fillStyle = `rgba(255, 70, 100, ${damageFlash * 0.3})`;
        ctx.fillRect(0, 0, W, H);
        damageFlash = Math.max(0, damageFlash - 0.08);
      }

      // Düşen simgeler
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "28px sans-serif";
      items.forEach((it) => {
        ctx.fillText(it.emoji, it.x, it.y);
      });

      // Puan efektleri
      ctx.font = "700 17px 'Plus Jakarta Sans', sans-serif";
      popups.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      });
      ctx.globalAlpha = 1;

      // Cam efektli sepet
      const bx = basket.x - basket.w / 2;
      const by = basket.y - basket.h / 2;
      const grad = ctx.createLinearGradient(bx, by, bx, by + basket.h);
      grad.addColorStop(0, "#f69bb6");
      grad.addColorStop(1, "#a2335e");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx, by, basket.w, basket.h, [8, 8, 18, 18]);
      ctx.fill();
      ctx.strokeStyle = "#fae4c1";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = "16px sans-serif";
      ctx.fillStyle = "#fff";
      ctx.fillText("🧺", basket.x, basket.y + 1);
    }

    function loop() {
      if (!running) return;
      spawnTick += 1;
      if (spawnTick >= 30) {
        spawnTick = 0;
        const t = pickItemType();
        items.push({
          x: 28 + Math.random() * (W - 56),
          y: -20,
          vy: 2.3 + Math.random() * 1.9,
          emoji: t.emoji,
          pts: t.pts,
          color: t.color
        });
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;

        const hitX = Math.abs(it.x - basket.x) < basket.w * 0.56;
        const hitY = Math.abs(it.y - basket.y) < 26;
        if (hitX && hitY) {
          score = Math.max(0, score + it.pts);
          if (it.pts > 0) {
            caught += 1;
            countEl.textContent = String(caught);
            if (window.BirthdayFX && it.pts >= 25) window.BirthdayFX.playChime();
          } else {
            damageFlash = 1;
            if (navigator.vibrate) try { navigator.vibrate(40); } catch (_e) {}
          }
          scoreEl.textContent = String(score);
          popups.push({
            x: it.x,
            y: it.y - 10,
            text: it.pts > 0 ? `+${it.pts}` : `${it.pts}`,
            color: it.color,
            alpha: 1
          });
          items.splice(i, 1);

          if (score >= targetScore) {
            drawFrame();
            winGame();
            return;
          }
          continue;
        }

        if (it.y > H + 30) items.splice(i, 1);
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        popups[i].y -= 1.2;
        popups[i].alpha -= 0.025;
        if (popups[i].alpha <= 0) popups.splice(i, 1);
      }

      drawFrame();
      rafId = requestAnimationFrame(loop);
    }

    canvas.addEventListener("pointermove", (e) => {
      if (running) setBasketByClientX(e.clientX);
    });
    canvas.addEventListener("pointerdown", (e) => {
      if (running) setBasketByClientX(e.clientX);
    });
    canvas.addEventListener("touchmove", (e) => {
      if (!running) return;
      e.preventDefault();
      if (e.touches && e.touches[0]) setBasketByClientX(e.touches[0].clientX);
    }, { passive: false });

    document.addEventListener("keydown", (e) => {
      if (!running) return;
      if (e.key === "ArrowLeft") basket.x = Math.max(basket.w / 2, basket.x - 24);
      if (e.key === "ArrowRight") basket.x = Math.min(W - basket.w / 2, basket.x + 24);
    });

    startBtn.addEventListener("click", startGame);
    drawFrame();
  }

  /* ----------------------------------------------------------
   * 4) DİJİTAL KAZI KAZAN KARTLARI (SCRATCH CARDS)
   * ---------------------------------------------------------- */
  function initScratch(scratchCfg) {
    const container = document.getElementById("panel-scratch");
    if (!container || !scratchCfg) return;

    const cards = scratchCfg.cards || [];
    const canvasControllers = [];

    function render() {
      canvasControllers.length = 0;
      container.innerHTML = `
        <div class="game-heading">
          <h3>${scratchCfg.title || "Dijital Kazı Kazan Kartları"}</h3>
          <p>${scratchCfg.subtitle || ""}</p>
        </div>
        <div class="scratch-grid">
          ${cards
            .map(
              (c, idx) => `
            <div class="scratch-card" data-scard="${idx}">
              <div class="scratch-prize">
                <span class="scratch-tag">${c.tag || "Sürpriz"}</span>
                <h4>${c.title || ""}</h4>
                <p>${c.text || ""}</p>
                ${c.code ? `<span class="scratch-code">${c.code}</span>` : ""}
              </div>
              <canvas class="scratch-foil" data-scanvas="${idx}" aria-label="${c.tag || "Kart"} kazı kazan"></canvas>
            </div>`
            )
            .join("")}
        </div>
        <div class="quiz-actions">
          <button type="button" class="btn btn-ghost" id="scratch-reset-btn">Kartları Yeniden Kapla ✨</button>
        </div>
      `;

      container.querySelectorAll(".scratch-foil").forEach((canvas) => {
        setupFoilCanvas(canvas);
      });

      document.getElementById("scratch-reset-btn").addEventListener("click", render);
    }

    function paintFoil(canvas) {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = Math.max(180, Math.round(rect.width || 240));
      const h = Math.max(140, Math.round(rect.height || 170));
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#cfd6e4");
      grad.addColorStop(0.32, "#f0dfe6");
      grad.addColorStop(0.65, "#aeb7cc");
      grad.addColorStop(1, "#e5c8d6");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Parıltılı çapraz şeritler
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 10;
      for (let x = -h; x < w + h; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 0.6, h);
        ctx.stroke();
      }

      ctx.fillStyle = "#3c233a";
      ctx.font = "700 15px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Kazımak için sürt ✨", w / 2, h / 2);
      canvas.dataset.revealed = "";
      canvas.style.opacity = "1";
      canvas.style.pointerEvents = "auto";
    }

    function setupFoilCanvas(canvas) {
      const ctx = canvas.getContext("2d");
      let drawing = false;
      let strokeCount = 0;

      const initPaint = () => {
        if (!canvas.dataset.revealed) paintFoil(canvas);
      };
      canvasControllers.push(initPaint);
      initPaint();

      function scratchAt(clientX, clientY) {
        if (canvas.dataset.revealed === "1") return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((clientX - rect.left) / rect.width) * canvas.width;
        const y = ((clientY - rect.top) / rect.height) * canvas.height;

        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 24, 0, Math.PI * 2);
        ctx.fill();
        strokeCount += 1;

        if (strokeCount % 12 === 0) checkCleared();
      }

      function checkCleared() {
        if (canvas.dataset.revealed === "1") return;
        try {
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let transparent = 0;
          let total = 0;
          // Hızlı örnekleme
          for (let i = 3; i < data.length; i += 32) {
            total += 1;
            if (data[i] < 128) transparent += 1;
          }
          if (total && transparent / total >= 0.45) {
            canvas.dataset.revealed = "1";
            canvas.style.opacity = "0";
            canvas.style.pointerEvents = "none";
            if (window.BirthdayFX) {
              window.BirthdayFX.playChime();
              const r = canvas.getBoundingClientRect();
              window.BirthdayFX.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 40 });
            }
          }
        } catch (_e) {}
      }

      canvas.addEventListener("pointerdown", (e) => {
        drawing = true;
        scratchAt(e.clientX, e.clientY);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!drawing) return;
        scratchAt(e.clientX, e.clientY);
      });
      window.addEventListener("pointerup", () => {
        if (drawing) {
          drawing = false;
          checkCleared();
        }
      });
      canvas.addEventListener("touchmove", (e) => {
        e.preventDefault();
        if (e.touches && e.touches[0]) scratchAt(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: false });
    }

    window.initScratchResize = () => {
      canvasControllers.forEach((fn) => fn());
    };

    render();
  }

  /* ----------------------------------------------------------
   * 5) "HANGİSİ DAHA ÇOK?" (ÇİFT OYUNU)
   * ---------------------------------------------------------- */
  function initWhoMore(wmCfg) {
    const container = document.getElementById("panel-whoMore");
    if (!container || !wmCfg) return;

    const questions = wmCfg.questions || [];
    const meLabel = wmCfg.meLabel || "Ben";
    const partnerLabel = wmCfg.partnerLabel || "Elif";
    let idx = 0;
    let mePicks = 0;
    let partnerPicks = 0;
    let answered = false;

    function renderQuestion() {
      if (!questions.length) {
        container.innerHTML = `<p class="section-subtitle" style="text-align:center">Henüz soru eklenmedi.</p>`;
        return;
      }
      const q = questions[idx];
      const pct = Math.round((idx / questions.length) * 100);
      answered = false;

      container.innerHTML = `
        <div class="game-heading">
          <h3>${wmCfg.title || "Hangisi Daha Çok?"}</h3>
          <p>${wmCfg.subtitle || ""}</p>
        </div>
        <div class="quiz-progress-wrap">
          <span>Soru ${idx + 1} / ${questions.length}</span>
          <div class="quiz-progress-bar">
            <div class="quiz-progress-fill" style="width:${pct}%"></div>
          </div>
          <span>${mePicks} / ${partnerPicks}</span>
        </div>
        <div class="who-card">
          <p class="who-question">${q.question}</p>
          <div class="who-choices">
            <button type="button" class="who-btn" data-who="me">
              <span class="who-emoji">😎</span>
              <span>${meLabel}</span>
            </button>
            <button type="button" class="who-btn" data-who="partner">
              <span class="who-emoji">🥰</span>
              <span>${partnerLabel}</span>
            </button>
          </div>
          <div id="who-comment-area"></div>
        </div>
      `;

      container.querySelectorAll(".who-btn").forEach((btn) => {
        btn.addEventListener("click", () => handlePick(btn.dataset.who, btn));
      });
    }

    function handlePick(choice, btn) {
      if (answered) return;
      answered = true;
      const q = questions[idx];
      container.querySelectorAll(".who-btn").forEach((b) => (b.disabled = true));
      btn.classList.add("picked");

      let comment = "";
      if (choice === "me") {
        mePicks += 1;
        comment = q.meComment || "Haklısın!";
      } else {
        partnerPicks += 1;
        comment = q.partnerComment || "Çok tatlısın!";
      }

      if (window.BirthdayFX) window.BirthdayFX.playChime();
      const isLast = idx === questions.length - 1;
      document.getElementById("who-comment-area").innerHTML = `
        <p class="quiz-note">${comment}</p>
        <div class="quiz-actions">
          <button type="button" class="btn btn-primary" id="who-next-btn">
            ${isLast ? "Sonucu Gör ✨" : "Sonraki Soru →"}
          </button>
        </div>
      `;

      document.getElementById("who-next-btn").addEventListener("click", () => {
        if (isLast) renderDone();
        else {
          idx += 1;
          renderQuestion();
        }
      });
    }

    function renderDone() {
      container.innerHTML = `
        <div class="quiz-result">
          <div style="font-size:2.6rem;margin-bottom:8px">💑 ✨</div>
          <h3 class="memory-title">Harika Bir Çiftiz!</h3>
          <p class="section-subtitle" style="margin-bottom:14px">
            <strong>${meLabel}:</strong> ${mePicks} kez · <strong>${partnerLabel}:</strong> ${partnerPicks} kez seçildi!
          </p>
          <p class="quiz-note" style="max-width:440px;margin:0 auto 20px">
            Kim daha çok ne olursa olsun, en çok birbirimizi seviyoruz! 💖
          </p>
          <button type="button" class="btn btn-primary" id="who-restart">Tekrar Oyna</button>
        </div>
      `;
      window.BirthdayFX.burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.45, count: 90 });
      document.getElementById("who-restart").addEventListener("click", () => {
        idx = 0;
        mePicks = 0;
        partnerPicks = 0;
        renderQuestion();
      });
    }

    renderQuestion();
  }

  /* ----------------------------------------------------------
   * 6) MİNİ FOTOĞRAF YAPBOZU (3×3 PUZZLE)
   * ---------------------------------------------------------- */
  function initPuzzle(puzCfg) {
    const container = document.getElementById("panel-puzzle");
    if (!container || !puzCfg) return;

    const imgUrl = puzCfg.image || "images/ani-1.svg";
    let order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    let selectedPos = null;
    let moves = 0;
    let solved = false;
    let showHint = false;

    function shuffleOrder() {
      const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      do {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      } while (arr.every((v, i) => v === i));
      return arr;
    }

    function render() {
      const escapedUrl = imgUrl.replace(/"/g, "&quot;");
      container.innerHTML = `
        <div class="game-heading">
          <h3>${puzCfg.title || "Mini Fotoğraf Yapbozu (3×3)"}</h3>
          <p>${puzCfg.subtitle || ""}</p>
        </div>
        <div class="memory-stats">
          <span class="stat-pill">Hamle: <strong id="puz-moves">${moves}</strong></span>
          <button type="button" class="stat-pill puz-hint-toggle" id="puz-hint-btn">
            ${showHint ? "İpucunu Gizle" : "Fotoğrafı Gör 👁️"}
          </button>
        </div>
        <div class="puzzle-wrap">
          <div class="puzzle-grid ${solved ? "solved" : ""}" id="puz-grid">
            ${order
              .map((pieceIdx, pos) => {
                const row = Math.floor(pieceIdx / 3);
                const col = pieceIdx % 3;
                const posX = col * 50;
                const posY = row * 50;
                const sel = selectedPos === pos ? "selected" : "";
                return `
                  <button
                    type="button"
                    class="puzzle-tile ${sel}"
                    data-pos="${pos}"
                    aria-label="Parça ${pos + 1}"
                    style="background-image:url('${escapedUrl}');background-position:${posX}% ${posY}%;"
                  ></button>`;
              })
              .join("")}
          </div>
          ${showHint ? `<img class="puzzle-hint-img" src="${escapedUrl}" alt="Yapboz ipucu" />` : ""}
        </div>
        ${solved ? `
          <div class="memory-win" style="max-width:440px;margin:18px auto 0">
            <h4 style="margin:0 0 6px;font-family:var(--font-display);font-size:1.35rem;color:var(--accent-gold-soft)">
              ${puzCfg.winTitle || "Harika! Yapbozu Tamamladın ✨"}
            </h4>
            <p style="margin:0;font-size:0.94rem;color:var(--text-cream)">
              ${puzCfg.memoryNote || ""}
            </p>
          </div>
        ` : ""}
        <div class="quiz-actions">
          <button type="button" class="btn btn-ghost" id="puz-shuffle-btn">Yeniden Karıştır 🔀</button>
        </div>
      `;

      container.querySelectorAll(".puzzle-tile").forEach((tile) => {
        tile.addEventListener("click", () => handleTileClick(Number(tile.dataset.pos)));
      });
      document.getElementById("puz-hint-btn").addEventListener("click", () => {
        showHint = !showHint;
        render();
      });
      document.getElementById("puz-shuffle-btn").addEventListener("click", () => {
        order = shuffleOrder();
        selectedPos = null;
        moves = 0;
        solved = false;
        render();
      });
    }

    function handleTileClick(pos) {
      if (solved) return;
      if (selectedPos === null) {
        selectedPos = pos;
        render();
        return;
      }
      if (selectedPos === pos) {
        selectedPos = null;
        render();
        return;
      }

      // İki parçanın yerini değiştir
      [order[selectedPos], order[pos]] = [order[pos], order[selectedPos]];
      selectedPos = null;
      moves += 1;

      if (order.every((v, i) => v === i)) {
        solved = true;
        window.BirthdayFX.playChime();
        window.BirthdayFX.burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.45, count: 100 });
      }
      render();
    }

    order = shuffleOrder();
    render();
  }
})();

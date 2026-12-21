/**
 * ============================================================
 *  5. FİNAL PASTA EKRANI (js/cake.js)
 *  - Mumlara tek tek dokunarak söndürme
 *  - "Mumları Üfle" butonu
 *  - Gerçek mikrofonla üfleme algılama (Web Audio API)
 *  - Tüm mumlar sönünce kutlama efekti & final mesajı
 * ============================================================
 */

(function () {
  "use strict";

  window.initCakeSection = function () {
    const cfg = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.cake;
    const candlesRow = document.getElementById("candles-row");
    const statusEl = document.getElementById("cake-status");
    const blowBtn = document.getElementById("btn-blow-all");
    const micBtn = document.getElementById("btn-mic-blow");
    const relightBtn = document.getElementById("btn-relight");
    const micHint = document.getElementById("mic-hint");
    const finalWish = document.getElementById("final-wish");

    if (!cfg || !candlesRow) return;

    blowBtn.textContent = cfg.blowButton || "Mumları Üfle ✨";
    micBtn.textContent = cfg.micButton || "Mikrofonla Üfle 🎙️";
    relightBtn.textContent = cfg.relightButton || "Mumları Tekrar Yak";
    document.getElementById("final-wish-title").textContent = cfg.finalTitle;
    document.getElementById("final-wish-message").textContent = cfg.finalMessage;
    document.getElementById("final-wish-sign").textContent = cfg.finalSignature;

    const candleCount = Math.max(1, Math.min(9, cfg.candleCount || 5));
    let candles = [];
    let celebrated = false;
    let micStream = null;
    let micRaf = null;
    let micCtx = null;

    // Canlı yeniden çizimde buton listener'larının üst üste binmemesi için
    const freshBlow = blowBtn.dataset.bound;
    if (freshBlow) {
      window.__cakeActiveCfg = cfg;
      buildCandlesOnly();
      return;
    }
    blowBtn.dataset.bound = "1";
    window.__cakeActiveCfg = cfg;

    function getLiveCandles() {
      return Array.from(candlesRow.querySelectorAll(".candle"));
    }

    function buildCandlesOnly() {
      candlesRow.innerHTML = "";
      candles = [];
      const count = Math.max(1, Math.min(9, (window.__cakeActiveCfg && window.__cakeActiveCfg.candleCount) || candleCount));
      for (let i = 0; i < count; i++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "candle";
        btn.setAttribute("aria-label", `${i + 1}. mumu söndür`);
        btn.innerHTML = `
          <span class="candle-wick"></span>
          <span class="candle-flame"></span>
          <span class="candle-smoke"></span>
        `;
        btn.addEventListener("click", () => extinguishOne(btn));
        candlesRow.appendChild(btn);
        candles.push(btn);
      }
      updateStatus();
    }

    function buildCandles() {
      buildCandlesOnly();
    }

    function updateStatus() {
      const live = getLiveCandles();
      const lit = live.filter((c) => !c.classList.contains("out")).length;
      if (lit === 0) {
        statusEl.textContent = "Tüm mumlar söndü! Dileğin gerçek olsun ✨";
        if (!celebrated) celebrate();
      } else if (lit === live.length) {
        statusEl.textContent = "Mumlara dokunarak veya aşağıdan üfleyerek söndür ✨";
      } else {
        statusEl.textContent = `Harika! Sadece ${lit} mum kaldı...`;
      }
    }

    function extinguishOne(candleEl) {
      if (candleEl.classList.contains("out")) return;
      candleEl.classList.add("out", "smoking");
      setTimeout(() => candleEl.classList.remove("smoking"), 1500);
      updateStatus();
    }

    function blowAll() {
      stopMic();
      getLiveCandles().forEach((c, idx) => {
        setTimeout(() => extinguishOne(c), idx * 140);
      });
    }

    function relightAll() {
      celebrated = false;
      finalWish.hidden = true;
      relightBtn.hidden = true;
      blowBtn.hidden = false;
      micBtn.hidden = false;
      micHint.textContent = "";
      getLiveCandles().forEach((c) => c.classList.remove("out", "smoking"));
      updateStatus();
    }

    function celebrate() {
      celebrated = true;
      stopMic();
      finalWish.hidden = false;
      blowBtn.hidden = true;
      micBtn.hidden = true;
      relightBtn.hidden = false;

      if (window.BirthdayFX) {
        window.BirthdayFX.playChime();
        const rect = candlesRow.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top;
        window.BirthdayFX.burst({ x: cx, y: cy, count: 120 });
        setTimeout(() => window.BirthdayFX.burst({ x: window.innerWidth * 0.25, y: window.innerHeight * 0.35, count: 65 }), 260);
        setTimeout(() => window.BirthdayFX.burst({ x: window.innerWidth * 0.75, y: window.innerHeight * 0.35, count: 65 }), 420);
      }

      setTimeout(() => {
        finalWish.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 280);
    }

    function stopMic() {
      if (micRaf) {
        cancelAnimationFrame(micRaf);
        micRaf = null;
      }
      if (micStream) {
        micStream.getTracks().forEach((t) => t.stop());
        micStream = null;
      }
      if (micCtx) {
        micCtx.close().catch(() => {});
        micCtx = null;
      }
      micBtn.classList.remove("active");
    }

    async function startMicBlow() {
      if (micStream) {
        stopMic();
        micHint.textContent = "";
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        micHint.textContent = cfg.micUnavailable;
        return;
      }

      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const Ctx = window.AudioContext || window.webkitAudioContext;
        micCtx = new Ctx();
        const source = micCtx.createMediaStreamSource(micStream);
        const analyser = micCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        micHint.textContent = cfg.micListening;
        micBtn.classList.add("active");

        let loudFrames = 0;
        const detect = () => {
          if (!micStream) return;
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;

          if (avg > 44) {
            loudFrames += 1;
            if (loudFrames >= 5) {
              blowAll();
              micHint.textContent = "Harika bir üflemeydi! 🎉";
              return;
            }
          } else {
            loudFrames = Math.max(0, loudFrames - 1);
          }

          micRaf = requestAnimationFrame(detect);
        };

        detect();
      } catch (_err) {
        micHint.textContent = cfg.micUnavailable;
      }
    }

    blowBtn.addEventListener("click", blowAll);
    micBtn.addEventListener("click", startMicBlow);
    relightBtn.addEventListener("click", relightAll);

    buildCandles();
  };
})();

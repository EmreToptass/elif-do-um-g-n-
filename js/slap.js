/**
 * ============================================================
 *  4. GELİŞMİŞ "BENİ TOKATLA!" / SİNİR ATMA KÖŞESİ (js/slap.js)
 *  - Stres Lirası (TL) ekonomisi, Dükkan & Yükseltme sistemi
 *  - Tüm fiyatlar ve artış katsayıları config.js (slapGame.shopPrices) üzerinden okunur
 *  - ULTİ (Süper Güç) Sistemi (%0 -> %100 dolum, 5 sn seri otomatik tokat + büyük bonus)
 *  - Öfke (Fever) Modu (2x para)
 *  - 4 Seviyeli Güçlendirme, 3 Otomatik Yardımcı, 16 Silahlık Cephanelik
 *  - Optimize <canvas> parçacık motoru (mobil 60 FPS)
 *  - localStorage otomatik kayıt sistemi
 * ============================================================
 */

(function () {
  "use strict";

  const STORAGE_KEY = "elif_slap_economy_v1";

  const UPGRADE_META = [
    {
      id: "power",
      name: "Daha Sert El",
      emoji: "💪",
      desc: "Tıklama başına kazanılan parayı ve hasarı +1 artırır.",
      fallback: { baseCost: 30, growth: 1.45, maxLevel: 50 },
      statText: (lvl) => `+${lvl} TL & +${lvl} Hasar`
    },
    {
      id: "crit",
      name: "Altın Yüzük",
      emoji: "💍",
      desc: "Kritik vuruş şansını (%) ve kritik para çarpanını artırır.",
      fallback: { baseCost: 60, growth: 1.55, maxLevel: 20 },
      statText: (lvl) => `%${Math.min(65, 5 + lvl * 4)} Şans · ${(1.8 + lvl * 0.25).toFixed(2)}x`
    },
    {
      id: "combo",
      name: "Kombo Ustası",
      emoji: "🔥",
      desc: "Kombo süresini uzatır ve kombo para bonusunu büyütür.",
      fallback: { baseCost: 85, growth: 1.52, maxLevel: 15 },
      statText: (lvl) => `${((700 + lvl * 200) / 1000).toFixed(1)}sn · +%${lvl * 25} Bonus`
    },
    {
      id: "fever",
      name: "Hızlı Öfke",
      emoji: "⚡",
      desc: "Öfke (Fever) ve ULTİ barının daha hızlı dolmasını sağlar.",
      fallback: { baseCost: 110, growth: 1.55, maxLevel: 15 },
      statText: (lvl) => `+${4 + lvl * 1.5} Öfke / Vuruş`
    }
  ];

  const HELPER_META = [
    {
      id: "robot",
      name: "Mini Robot El",
      emoji: "🤖",
      desc: "Saniyede otomatik tokat atıp düzenli para kazandırır.",
      fallback: { baseCost: 100, growth: 1.5, maxLevel: 25, dpsPerLevel: 2 },
      badge: "Otomatik"
    },
    {
      id: "slipper_bot",
      name: "Uçan Anne Terliği",
      emoji: "🩴",
      desc: "Kendi kendine ekranda süzülüp vurarak ekstra para getirir.",
      fallback: { baseCost: 320, growth: 1.55, maxLevel: 20, dpsPerLevel: 9 },
      badge: "Süzülen"
    },
    {
      id: "angry_cat",
      name: "Sinirli Kedi",
      emoji: "🐱",
      desc: "Rastgele aralıklarla pati atıp büyük para bonusu verir.",
      fallback: { baseCost: 950, growth: 1.6, maxLevel: 15, dpsPerLevel: 28 },
      badge: "Büyük Bonus"
    }
  ];

  const WEAPON_META = [
    { id: "hand", name: "El", emoji: "👋", fallbackCost: 0, dmg: 1, earn: 1, sound: "hand", words: ["ŞRAK!", "PAT!", "ÇAT!"] },
    { id: "slipper", name: "Terlik", emoji: "🩴", fallbackCost: 25, dmg: 1, earn: 2, sound: "slipper", words: ["ŞLAP!", "ÇAT!", "TERLİK!"] },
    { id: "pillow", name: "Yastık", emoji: "🛏️", fallbackCost: 60, dmg: 1, earn: 3, sound: "pillow", words: ["PÜF!", "POF!", "PUF!"] },
    { id: "boxing", name: "Boks Eldiveni", emoji: "🥊", fallbackCost: 120, dmg: 2, earn: 5, sound: "heavy", words: ["BAM!", "GÜM!", "KO!"] },
    { id: "mom_slipper", name: "Anne Terliği", emoji: "🩰", fallbackCost: 240, dmg: 3, earn: 8, sound: "slipper", words: ["ISABET!", "ŞLAPPP!", "YAKALADIM!"] },
    { id: "pan", name: "Tava", emoji: "🍳", fallbackCost: 420, dmg: 4, earn: 12, sound: "clang", words: ["DANNG!", "ÇINNN!", "TAVA!"] },
    { id: "chicken", name: "Lastik Tavuk", emoji: "🐔", fallbackCost: 680, dmg: 5, earn: 17, sound: "squeak", words: ["VİYAK!", "CIK!", "GUGUK!"] },
    { id: "newspaper", name: "Rulo Gazete", emoji: "📰", fallbackCost: 980, dmg: 6, earn: 24, sound: "slipper", words: ["ŞPAK!", "HABER!", "MANŞET!"] },
    { id: "guitar", name: "Akustik Gitar", emoji: "🎸", fallbackCost: 1450, dmg: 7, earn: 32, sound: "clang", words: ["TRANG!", "ROCK!", "SOLO!"] },
    { id: "pie", name: "Kremalı Pasta", emoji: "🥧", fallbackCost: 2100, dmg: 8, earn: 42, sound: "pillow", words: ["ŞLOP!", "KREMA!", "TATLI!"] },
    { id: "cactus", name: "Minik Kaktüs", emoji: "🌵", fallbackCost: 3000, dmg: 10, earn: 56, sound: "hand", words: ["DİKEN!", "AUÇ!", "AYY!"] },
    { id: "trumpet", name: "Dev Borazan", emoji: "🎺", fallbackCost: 4300, dmg: 12, earn: 75, sound: "squeak", words: ["BÜÜÜT!", "DAAT!", "FANFAR!"] },
    { id: "boomerang", name: "Altın Bumerang", emoji: "🪃", fallbackCost: 6200, dmg: 15, earn: 100, sound: "slipper", words: ["VUUŞ!", "DÖNDÜ!", "ZAP!"] },
    { id: "wand", name: "Aşk Asası", emoji: "🪄", fallbackCost: 9000, dmg: 18, earn: 135, sound: "magic", words: ["SİHİR!", "PARILTI!", "AŞK!"] },
    { id: "mjolnir", name: "Thor'un Çekici", emoji: "🔨", fallbackCost: 13500, dmg: 24, earn: 190, sound: "thunder", words: ["THOR!", "ŞİMŞEK!", "GÜMMM!"] },
    { id: "heart_bomb", name: "Dev Kalp Bombası", emoji: "💣", fallbackCost: 20000, dmg: 35, earn: 280, sound: "thunder", words: ["BOOM!", "KALP!", "EFSANE!"] }
  ];

  /* ----------------------------------------------------------
   * config.js -> shopPrices OKUYUCULAR (Canlı Okuma)
   * ---------------------------------------------------------- */
  function getShopPricesCfg() {
    const sg = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.slapGame;
    return (sg && sg.shopPrices) || {};
  }

  function getUpgradeDef(id) {
    const meta = UPGRADE_META.find((u) => u.id === id);
    if (!meta) return null;
    const cfgMap = getShopPricesCfg().upgrades || {};
    const live = cfgMap[id] || {};
    return {
      ...meta,
      baseCost: Number.isFinite(Number(live.baseCost)) ? Math.max(0, Number(live.baseCost)) : meta.fallback.baseCost,
      growth: Number.isFinite(Number(live.growth)) ? Math.max(1, Number(live.growth)) : meta.fallback.growth,
      maxLevel: Number.isFinite(Number(live.maxLevel)) ? Math.max(1, Number(live.maxLevel)) : meta.fallback.maxLevel
    };
  }

  function getAllUpgrades() {
    return UPGRADE_META.map((m) => getUpgradeDef(m.id));
  }

  function getHelperDef(id) {
    const meta = HELPER_META.find((h) => h.id === id);
    if (!meta) return null;
    const cfgMap = getShopPricesCfg().helpers || {};
    const live = cfgMap[id] || {};
    return {
      ...meta,
      baseCost: Number.isFinite(Number(live.baseCost)) ? Math.max(0, Number(live.baseCost)) : meta.fallback.baseCost,
      growth: Number.isFinite(Number(live.growth)) ? Math.max(1, Number(live.growth)) : meta.fallback.growth,
      maxLevel: Number.isFinite(Number(live.maxLevel)) ? Math.max(1, Number(live.maxLevel)) : meta.fallback.maxLevel,
      dpsPerLevel: Number.isFinite(Number(live.dpsPerLevel)) ? Math.max(1, Number(live.dpsPerLevel)) : meta.fallback.dpsPerLevel
    };
  }

  function getAllHelpers() {
    return HELPER_META.map((m) => getHelperDef(m.id));
  }

  function getWeaponDef(id) {
    const meta = WEAPON_META.find((w) => w.id === id);
    if (!meta) return null;
    const cfgMap = getShopPricesCfg().weapons || {};
    const rawCost = cfgMap[id];
    const cost = Number.isFinite(Number(rawCost)) ? Math.max(0, Number(rawCost)) : meta.fallbackCost;
    return { ...meta, cost };
  }

  function getAllWeapons() {
    return WEAPON_META.map((m) => getWeaponDef(m.id));
  }

  function isMobile() {
    return window.innerWidth <= 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }

  function formatMoney(n) {
    const val = Math.floor(Number(n) || 0);
    if (val >= 1000000) return `${(val / 1000000).toFixed(2).replace(/\.00$/, "")}M ₺`;
    if (val >= 10000) return `${(val / 1000).toFixed(1).replace(/\.0$/, "")}K ₺`;
    return `${val.toLocaleString("tr-TR")} ₺`;
  }

  function getItemCost(def, currentLevel) {
    return Math.round(def.baseCost * Math.pow(def.growth, currentLevel));
  }

  function defaultEconomy() {
    return {
      money: 0,
      totalEarned: 0,
      totalSlaps: 0,
      unlockedWeapons: ["hand"],
      selectedWeapon: "hand",
      upgrades: { power: 0, crit: 0, combo: 0, fever: 0 },
      helpers: { robot: 0, slipper_bot: 0, angry_cat: 0 }
    };
  }

  function loadEconomy() {
    const base = defaultEconomy();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return base;

      base.money = Math.max(0, Number(parsed.money) || 0);
      base.totalEarned = Math.max(0, Number(parsed.totalEarned) || 0);
      base.totalSlaps = Math.max(0, Number(parsed.totalSlaps) || 0);

      if (Array.isArray(parsed.unlockedWeapons)) {
        const valid = parsed.unlockedWeapons.filter((id) => Boolean(WEAPON_META.some((w) => w.id === id)));
        if (!valid.includes("hand")) valid.unshift("hand");
        base.unlockedWeapons = Array.from(new Set(valid));
      }
      if (parsed.selectedWeapon && base.unlockedWeapons.includes(parsed.selectedWeapon)) {
        base.selectedWeapon = parsed.selectedWeapon;
      }
      if (parsed.upgrades && typeof parsed.upgrades === "object") {
        getAllUpgrades().forEach((u) => {
          base.upgrades[u.id] = Math.max(0, Math.min(u.maxLevel, Number(parsed.upgrades[u.id]) || 0));
        });
      }
      if (parsed.helpers && typeof parsed.helpers === "object") {
        getAllHelpers().forEach((h) => {
          base.helpers[h.id] = Math.max(0, Math.min(h.maxLevel, Number(parsed.helpers[h.id]) || 0));
        });
      }
    } catch (_err) {}
    return base;
  }

  const slapState = {
    cfg: null,
    soundOn: true,
    combo: 0,
    lastTapAt: 0,
    comboTimer: null,
    dizzyTimer: null,
    fever: 0,
    feverActive: false,
    feverTimer: null,
    ulti: 0, // 0..100
    ultiActive: false,
    ultiDrainTimer: null,
    ultiBarrageTimer: null,
    lastReactionIdx: -1,
    reactions: [],
    audioCtx: null,
    shopTab: "upgrades",
    eco: loadEconomy(),
    saveTimer: null,
    passiveTimer: null,
    catTimer: null,
    helperAnimTick: 0
  };

  function saveEconomySoon() {
    clearTimeout(slapState.saveTimer);
    slapState.saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slapState.eco));
      } catch (_err) {}
    }, 250);
  }

  function saveEconomyNow() {
    clearTimeout(slapState.saveTimer);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slapState.eco));
    } catch (_err) {}
  }

  function getActiveWeapon() {
    return getWeaponDef(slapState.eco.selectedWeapon) || getWeaponDef("hand");
  }

  function getTotalDps() {
    let total = 0;
    getAllHelpers().forEach((h) => {
      total += (slapState.eco.helpers[h.id] || 0) * h.dpsPerLevel;
    });
    return total;
  }

  function hasAffordableShopItem() {
    const money = slapState.eco.money;
    for (const u of getAllUpgrades()) {
      const lvl = slapState.eco.upgrades[u.id] || 0;
      if (lvl < u.maxLevel && money >= getItemCost(u, lvl)) return true;
    }
    for (const h of getAllHelpers()) {
      const lvl = slapState.eco.helpers[h.id] || 0;
      if (lvl < h.maxLevel && money >= getItemCost(h, lvl)) return true;
    }
    for (const w of getAllWeapons()) {
      if (!slapState.eco.unlockedWeapons.includes(w.id) && money >= w.cost) return true;
    }
    return false;
  }

  window.initSlapSection = function () {
    const cfg = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.slapGame;
    const targetBtn = document.getElementById("slap-target");
    if (!cfg || !targetBtn) return;

    const stageEl = document.getElementById("slap-stage");
    const arenaEl = document.getElementById("slap-arena");
    const fxCanvas = document.getElementById("slap-fx-canvas");
    const photoEl = document.getElementById("slap-photo");
    const blushEl = document.getElementById("slap-blush");
    const flashEl = document.getElementById("slap-hit-flash");
    const dizzyEl = document.getElementById("slap-dizzy");
    const bubblesEl = document.getElementById("slap-bubbles");
    const helpersStage = document.getElementById("slap-helpers-stage");
    const fxLayer = document.getElementById("slap-fx-layer");

    const moneyEl = document.getElementById("slap-money");
    const dpsEl = document.getElementById("slap-dps");
    const shopToggleBtn = document.getElementById("slap-shop-toggle");
    const shopDot = document.getElementById("slap-shop-dot");
    const shopModal = document.getElementById("slap-shop-modal");
    const shopBody = document.getElementById("slap-shop-body");
    const shopMoneyEl = document.getElementById("shop-money-display");
    const shopDpsEl = document.getElementById("shop-dps-display");
    const shopResetBtn = document.getElementById("shop-reset-save-btn");

    const countEl = document.getElementById("slap-count");
    const comboEl = document.getElementById("slap-combo");
    const activeWeaponEmoji = document.getElementById("slap-active-weapon-emoji");
    const activeWeaponName = document.getElementById("slap-active-weapon-name");

    const ultiLabel = document.getElementById("ulti-label");
    const ultiFill = document.getElementById("ulti-fill");
    const ultiPercent = document.getElementById("ulti-percent");
    const ultiBar = document.getElementById("ulti-progressbar");
    const ultiActionWrap = document.getElementById("slap-ulti-action");
    const ultiBtn = document.getElementById("slap-ulti-btn");

    const feverFill = document.getElementById("fever-fill");
    const feverPercent = document.getElementById("fever-percent");
    const feverBar = document.getElementById("fever-progressbar");

    const toolsWrap = document.getElementById("slap-tools");
    const soundBtn = document.getElementById("slap-sound-toggle");

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    slapState.cfg = cfg;
    slapState.reactions = Array.isArray(cfg.reactions) && cfg.reactions.length
      ? cfg.reactions
      : ["Ah!", "Tamam hak ettim", "ULTİ açma lütfen!"];

    setText("slap-eyebrow", cfg.eyebrow);
    setText("slap-title", cfg.title);
    setText("slap-subtitle", cfg.subtitle);
    setText("slap-counter-label", cfg.counterLabel || "Toplam Tokat");
    setText("slap-tap-hint", cfg.tapHint || "Fotoğrafa dokun, Stres Lirası kazan ve ULTİ barını doldur! ⚡");
    if (ultiLabel) ultiLabel.textContent = cfg.ultiLabel || "⚡ ULTİ BAR";
    if (ultiBtn) ultiBtn.textContent = cfg.ultiReadyText || "⚡ ULTİ HAZIR! (TIKLA)";

    delete photoEl.dataset.fallback;
    photoEl.src = cfg.photo || "images/ben.jpg";
    photoEl.alt = cfg.photoAlt || "Benim fotoğrafım";

    /* ----------------------------------------------------------
     * OPTIMIZE <canvas> PARÇACIK MOTORU (DOM SPAM YOK)
     * ---------------------------------------------------------- */
    const fxCtx = fxCanvas ? fxCanvas.getContext("2d", { alpha: true }) : null;
    let fxW = 0;
    let fxH = 0;
    let fxParticles = [];
    let fxRafId = null;
    let fxLastTime = 0;

    function resizeFxCanvas() {
      if (!fxCanvas || !arenaEl || !fxCtx) return;
      const rect = arenaEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.25 : 1.5);
      fxW = Math.max(1, Math.floor(rect.width));
      fxH = Math.max(1, Math.floor(rect.height));
      fxCanvas.width = Math.floor(fxW * dpr);
      fxCanvas.height = Math.floor(fxH * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function fxLoop(now) {
      fxRafId = null;
      if (!fxCtx || document.hidden) {
        fxParticles.length = 0;
        if (fxCtx) fxCtx.clearRect(0, 0, fxW, fxH);
        return;
      }

      const dt = fxLastTime ? Math.min(2, (now - fxLastTime) / 16.67) : 1;
      fxLastTime = now;
      fxCtx.clearRect(0, 0, fxW, fxH);

      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const p = fxParticles[i];
        if (p.kind === "ring") {
          p.r += p.vr * dt;
          p.alpha -= p.decay * dt;
          if (p.alpha <= 0) {
            fxParticles.splice(i, 1);
            continue;
          }
          fxCtx.globalAlpha = p.alpha;
          fxCtx.strokeStyle = p.color;
          fxCtx.lineWidth = p.lineWidth;
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          fxCtx.stroke();
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += p.gravity * dt;
          p.vx *= 0.96;
          p.rot += p.vRot * dt;
          p.alpha -= p.decay * dt;
          if (p.alpha <= 0) {
            fxParticles.splice(i, 1);
            continue;
          }
          fxCtx.save();
          fxCtx.translate(p.x, p.y);
          fxCtx.rotate(p.rot);
          fxCtx.globalAlpha = p.alpha;
          fxCtx.fillStyle = p.color;
          if (p.kind === "circle") {
            fxCtx.beginPath();
            fxCtx.arc(0, 0, p.size, 0, Math.PI * 2);
            fxCtx.fill();
          } else {
            fxCtx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
          }
          fxCtx.restore();
        }
      }
      fxCtx.globalAlpha = 1;

      if (fxParticles.length > 0) {
        fxRafId = requestAnimationFrame(fxLoop);
      } else {
        fxLastTime = 0;
        fxCtx.clearRect(0, 0, fxW, fxH);
      }
    }

    function emitCanvasBurst(x, y, opts = {}) {
      if (!fxCtx || document.hidden) return;
      if (fxW === 0 || fxH === 0) resizeFxCanvas();
      const maxP = isMobile() ? 24 : 40;
      const count = opts.count || (isMobile() ? 6 : 10);
      const isCrit = Boolean(opts.isCrit);
      const isUlti = Boolean(opts.isUlti);
      const palette = opts.palette || (isUlti
        ? ["#00f5ff", "#ffe066", "#ff4d94", "#ffffff"]
        : isCrit
          ? ["#ffe066", "#ff9f1c", "#ff5e92", "#fff5cc"]
          : ["#f797b4", "#fae0b0", "#ff7aa2", "#ffffff"]);

      fxParticles.push({
        kind: "ring",
        x,
        y,
        r: 12,
        vr: isUlti ? 7.5 : isCrit ? 6.2 : 4.5,
        alpha: 0.9,
        decay: 0.045,
        color: isUlti ? "#00f5ff" : isCrit ? "#ffe066" : "#ffe0b8",
        lineWidth: isUlti ? 4 : isCrit ? 3.5 : 2.2
      });

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = (isUlti ? 5.2 : isCrit ? 4.2 : 2.8) + Math.random() * 3.8;
        fxParticles.push({
          kind: i % 2 === 0 ? "circle" : "rect",
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          gravity: opts.isPillow ? 0.06 : 0.16,
          size: (isUlti ? 5 : isCrit ? 4.5 : 3.5) + Math.random() * 2.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.28,
          color: palette[i % palette.length],
          alpha: 1,
          decay: opts.isPillow ? 0.022 : 0.032 + Math.random() * 0.015
        });
      }

      if (fxParticles.length > maxP) {
        fxParticles.splice(0, fxParticles.length - maxP);
      }

      if (!fxRafId) {
        fxLastTime = 0;
        fxRafId = requestAnimationFrame(fxLoop);
      }
    }

    /* ----------------------------------------------------------
     * UI GÜNCELLEME FONKSİYONLARI
     * ---------------------------------------------------------- */
    const updateSoundBtn = () => {
      soundBtn.textContent = slapState.soundOn ? "🔊" : "🔇";
      soundBtn.setAttribute("aria-pressed", String(slapState.soundOn));
    };

    const updateEconomyUI = () => {
      const moneyStr = formatMoney(slapState.eco.money);
      const dpsVal = getTotalDps();
      const dpsStr = `${dpsVal.toLocaleString("tr-TR")} ₺/sn`;

      if (moneyEl) moneyEl.textContent = moneyStr;
      if (dpsEl) dpsEl.textContent = dpsStr;
      if (shopMoneyEl) shopMoneyEl.textContent = moneyStr;
      if (shopDpsEl) shopDpsEl.textContent = dpsStr;
      if (shopDot) shopDot.hidden = !hasAffordableShopItem();
      if (countEl) countEl.textContent = slapState.eco.totalSlaps.toLocaleString("tr-TR");

      const w = getActiveWeapon();
      if (activeWeaponEmoji) activeWeaponEmoji.textContent = w.emoji;
      if (activeWeaponName) activeWeaponName.textContent = w.name;
    };

    const updateUltiUI = () => {
      const pct = Math.round(Math.max(0, Math.min(100, slapState.ulti)));
      const ready = pct >= 100 && !slapState.ultiActive;

      if (ultiFill) {
        ultiFill.style.width = `${pct}%`;
        ultiFill.classList.toggle("ready", ready);
        ultiFill.classList.toggle("active", slapState.ultiActive);
      }
      if (ultiPercent) {
        ultiPercent.textContent = slapState.ultiActive
          ? (slapState.cfg.ultiActiveText || "🔥 AKTİF!")
          : ready
            ? "HAZIR! %100"
            : `%${pct}`;
      }
      if (ultiBar) ultiBar.setAttribute("aria-valuenow", String(pct));
      if (ultiActionWrap) ultiActionWrap.hidden = !ready;
      if (stageEl) stageEl.classList.toggle("ulti-on", slapState.ultiActive);
      if (blushEl) {
        blushEl.style.opacity = slapState.ultiActive ? "0.72" : String(Math.min(0.45, (pct / 100) * 0.45));
      }
    };

    const updateFeverUI = () => {
      const pct = Math.round(Math.max(0, Math.min(100, slapState.fever)));
      if (feverFill) {
        feverFill.style.width = `${pct}%`;
        feverFill.classList.toggle("active", slapState.feverActive);
      }
      if (feverPercent) {
        feverPercent.textContent = slapState.feverActive ? "AKTİF! 2x" : `%${pct}`;
      }
      if (feverBar) feverBar.setAttribute("aria-valuenow", String(pct));
      if (stageEl) stageEl.classList.toggle("fever-on", slapState.feverActive);
    };

    function renderHelperBadges() {
      if (!helpersStage) return;
      const nodes = [];
      if ((slapState.eco.helpers.robot || 0) > 0) {
        nodes.push(`<span class="helper-orb helper-robot" title="Mini Robot El">🤖</span>`);
      }
      if ((slapState.eco.helpers.slipper_bot || 0) > 0) {
        nodes.push(`<span class="helper-orb helper-slipper" title="Uçan Anne Terliği">🩴</span>`);
      }
      if ((slapState.eco.helpers.angry_cat || 0) > 0) {
        nodes.push(`<span class="helper-orb helper-cat" title="Sinirli Kedi">🐱</span>`);
      }
      helpersStage.innerHTML = nodes.join("");
    }

    function renderWeaponBar() {
      if (!toolsWrap) return;
      const unlocked = slapState.eco.unlockedWeapons;
      const selected = slapState.eco.selectedWeapon;

      toolsWrap.innerHTML = getAllWeapons().map((w) => {
        const isUnlocked = unlocked.includes(w.id);
        const isActive = isUnlocked && selected === w.id;
        if (!isUnlocked) {
          return `
            <button type="button" class="slap-tool locked" data-locked-weapon="${w.id}" aria-label="${w.name} kilitli, dükkandan ${formatMoney(w.cost)}">
              <span class="tool-emoji" aria-hidden="true">${w.emoji}</span>
              <span class="tool-name">${w.name}</span>
              <span class="tool-lock-price">🔒 ${formatMoney(w.cost)}</span>
            </button>
          `;
        }
        return `
          <button type="button" class="slap-tool ${isActive ? "active" : ""}" data-tool="${w.id}" aria-pressed="${isActive}">
            <span class="tool-emoji" aria-hidden="true">${w.emoji}</span>
            <span class="tool-name">${w.name}</span>
            <span class="tool-earn-tag">+${w.earn} ₺</span>
          </button>
        `;
      }).join("");
    }

    function renderShop() {
      if (!shopBody) return;
      const money = slapState.eco.money;
      const tab = slapState.shopTab;

      if (tab === "upgrades") {
        shopBody.innerHTML = `<div class="shop-list">` + getAllUpgrades().map((u) => {
          const lvl = slapState.eco.upgrades[u.id] || 0;
          const isMax = lvl >= u.maxLevel;
          const cost = getItemCost(u, lvl);
          const canBuy = !isMax && money >= cost;
          return `
            <div class="shop-card">
              <div class="shop-card-icon">${u.emoji}</div>
              <div class="shop-card-info">
                <div class="shop-card-title-row">
                  <h4>${u.name}</h4>
                  <span class="shop-lvl-pill">Sv. ${lvl}/${u.maxLevel}</span>
                </div>
                <p>${u.desc}</p>
                <span class="shop-stat-hint">${u.statText(lvl)}</span>
              </div>
              <button type="button" class="shop-buy-btn ${canBuy ? "affordable" : ""}" data-buy-upgrade="${u.id}" ${isMax || !canBuy ? "disabled" : ""}>
                ${isMax ? "MAKS" : formatMoney(cost)}
              </button>
            </div>
          `;
        }).join("") + `</div>`;
      } else if (tab === "helpers") {
        shopBody.innerHTML = `<div class="shop-list">` + getAllHelpers().map((h) => {
          const lvl = slapState.eco.helpers[h.id] || 0;
          const isMax = lvl >= h.maxLevel;
          const cost = getItemCost(h, lvl);
          const canBuy = !isMax && money >= cost;
          return `
            <div class="shop-card">
              <div class="shop-card-icon">${h.emoji}</div>
              <div class="shop-card-info">
                <div class="shop-card-title-row">
                  <h4>${h.name}</h4>
                  <span class="shop-lvl-pill">Sv. ${lvl}/${h.maxLevel}</span>
                </div>
                <p>${h.desc}</p>
                <span class="shop-stat-hint">${h.badge} · +${h.dpsPerLevel} ₺/sn (Toplam: +${lvl * h.dpsPerLevel} ₺/sn)</span>
              </div>
              <button type="button" class="shop-buy-btn ${canBuy ? "affordable" : ""}" data-buy-helper="${h.id}" ${isMax || !canBuy ? "disabled" : ""}>
                ${isMax ? "MAKS" : formatMoney(cost)}
              </button>
            </div>
          `;
        }).join("") + `</div>`;
      } else {
        shopBody.innerHTML = `<div class="shop-weapons-grid">` + getAllWeapons().map((w) => {
          const unlocked = slapState.eco.unlockedWeapons.includes(w.id);
          const equipped = slapState.eco.selectedWeapon === w.id;
          const canBuy = !unlocked && money >= w.cost;
          return `
            <div class="shop-weapon-card ${unlocked ? "unlocked" : ""} ${equipped ? "equipped" : ""}">
              <div class="shop-weapon-top">
                <span class="shop-weapon-emoji">${w.emoji}</span>
                <span class="shop-weapon-stats">+${w.earn} ₺ · ${w.dmg} Hasar</span>
              </div>
              <h4>${w.name}</h4>
              ${
                equipped
                  ? `<button type="button" class="shop-buy-btn equipped-btn" disabled>Kuşanıldı ✓</button>`
                  : unlocked
                    ? `<button type="button" class="shop-buy-btn equip-btn" data-equip-weapon="${w.id}">Seç</button>`
                    : `<button type="button" class="shop-buy-btn ${canBuy ? "affordable" : ""}" data-buy-weapon="${w.id}" ${!canBuy ? "disabled" : ""}>${formatMoney(w.cost)}</button>`
              }
            </div>
          `;
        }).join("") + `</div>`;
      }
    }

    function openShop(tab) {
      if (tab) slapState.shopTab = tab;
      document.querySelectorAll(".shop-tab").forEach((t) => {
        const active = t.dataset.shopTab === slapState.shopTab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      updateEconomyUI();
      renderShop();
      if (shopModal) {
        shopModal.hidden = false;
        document.body.style.overflow = "hidden";
      }
      if (shopToggleBtn) shopToggleBtn.setAttribute("aria-expanded", "true");
    }

    function refreshShopIfOpen() {
      if (shopModal && !shopModal.hidden) renderShop();
    }

    updateSoundBtn();
    updateEconomyUI();
    updateUltiUI();
    updateFeverUI();
    renderWeaponBar();
    renderHelperBadges();

    if (targetBtn.dataset.bound) return;
    targetBtn.dataset.bound = "1";

    photoEl.addEventListener("error", () => {
      if (!photoEl.dataset.fallback) {
        photoEl.dataset.fallback = "1";
        photoEl.src = "images/ben.svg";
      }
    });

    /* ----------------------------------------------------------
     * WEB AUDIO API — KOMİK SES EFEKTLERİ
     * ---------------------------------------------------------- */
    function ensureAudioCtx() {
      if (!slapState.audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        slapState.audioCtx = new Ctx();
      }
      if (slapState.audioCtx.state === "suspended") {
        slapState.audioCtx.resume().catch(() => {});
      }
      return slapState.audioCtx;
    }

    function playToolSound(profile) {
      if (!slapState.soundOn) return;
      try {
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;

        if (profile === "heavy" || profile === "thunder") {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = profile === "thunder" ? "sawtooth" : "triangle";
          osc.frequency.setValueAtTime(profile === "thunder" ? 130 : 165, now);
          osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
          g.gain.setValueAtTime(profile === "thunder" ? 0.24 : 0.32, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        } else if (profile === "clang") {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(290, now + 0.16);
          g.gain.setValueAtTime(0.24, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.19);
        } else if (profile === "squeak" || profile === "magic") {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(profile === "magic" ? 660 : 540, now);
          osc.frequency.exponentialRampToValueAtTime(profile === "magic" ? 1180 : 920, now + 0.11);
          g.gain.setValueAtTime(0.16, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.14);
        } else if (profile === "pillow") {
          const len = Math.floor(ctx.sampleRate * 0.1);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(420, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.22, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          src.connect(lp);
          lp.connect(g);
          g.connect(ctx.destination);
          src.start(now);
        } else if (profile === "slipper") {
          const len = Math.floor(ctx.sampleRate * 0.08);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.setValueAtTime(760, now);
          bp.Q.setValueAtTime(2.0, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.28, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
          src.connect(bp);
          bp.connect(g);
          g.connect(ctx.destination);
          src.start(now);
        } else {
          const len = Math.floor(ctx.sampleRate * 0.07);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.3);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.setValueAtTime(1400, now);
          bp.Q.setValueAtTime(1.1, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.24, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
          src.connect(bp);
          bp.connect(g);
          g.connect(ctx.destination);
          src.start(now);
        }
      } catch (_err) {}
    }

    function playBuySound() {
      if (!slapState.soundOn) return;
      try {
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        [587.33, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.06);
          g.gain.setValueAtTime(0.11, now + i * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.16);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.06);
          osc.stop(now + i * 0.06 + 0.17);
        });
      } catch (_err) {}
    }

    function playUltiSound() {
      if (!slapState.soundOn) return;
      try {
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        [330, 440, 554.37, 659.25, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.045);
          g.gain.setValueAtTime(0.16, now + i * 0.045);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.32);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.045);
          osc.stop(now + i * 0.045 + 0.34);
        });
      } catch (_err) {}
    }

    /* ----------------------------------------------------------
     * FLOATING TEXT, BALON VE KOMİK YAZI (SINIRLI DOM)
     * ---------------------------------------------------------- */
    function pickReaction() {
      const list = slapState.reactions;
      if (list.length === 1) return list[0];
      let idx = Math.floor(Math.random() * list.length);
      if (idx === slapState.lastReactionIdx) idx = (idx + 1) % list.length;
      slapState.lastReactionIdx = idx;
      return list[idx];
    }

    function spawnBubble(text) {
      while (bubblesEl.children.length >= 2) {
        bubblesEl.removeChild(bubblesEl.firstChild);
      }
      const bubble = document.createElement("div");
      bubble.className = "slap-bubble";
      bubble.textContent = text;
      const sideLeft = Math.random() < 0.5;
      bubble.style.left = sideLeft ? `${16 + Math.random() * 14}%` : `${70 + Math.random() * 14}%`;
      bubble.style.top = `${10 + Math.random() * 24}%`;
      bubble.style.setProperty("--bubble-rot", `${(Math.random() - 0.5) * 12}deg`);
      bubblesEl.appendChild(bubble);
      setTimeout(() => bubble.remove(), 1400);
    }

    function spawnFloatingMoney(x, y, text, variant = "") {
      while (fxLayer.querySelectorAll(".floating-money").length >= 7) {
        const first = fxLayer.querySelector(".floating-money");
        if (first) first.remove();
        else break;
      }
      const el = document.createElement("span");
      el.className = `floating-money ${variant}`;
      el.textContent = text;
      const driftX = (Math.random() - 0.5) * 42;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--float-x", `${driftX}px`);
      fxLayer.appendChild(el);
      setTimeout(() => el.remove(), variant === "ulti" ? 1350 : 880);
    }

    function spawnComicWord(x, y, weapon) {
      while (fxLayer.querySelectorAll(".comic-word").length >= 2) {
        const first = fxLayer.querySelector(".comic-word");
        if (first) first.remove();
        else break;
      }
      const pool = weapon.words || ["ŞRAK!", "BAM!", "PAT!"];
      const word = pool[Math.floor(Math.random() * pool.length)];
      const el = document.createElement("span");
      el.className = `comic-word comic-${weapon.sound === "heavy" || weapon.sound === "thunder" ? "boxing" : weapon.sound === "pillow" ? "pillow" : "default"}`;
      el.textContent = word;
      el.style.left = `${x}px`;
      el.style.top = `${y - 24}px`;
      el.style.setProperty("--rot", `${(Math.random() - 0.5) * 22}deg`);
      fxLayer.appendChild(el);
      setTimeout(() => el.remove(), 660);
    }

    /* ----------------------------------------------------------
     * ULTİ (SÜPER GÜÇ) SİSTEMİ — 5 SANİYE SERİ VURUŞ & BONUS
     * ---------------------------------------------------------- */
    function addUlti(amount) {
      if (slapState.ultiActive || slapState.ulti >= 100) return;
      slapState.ulti = Math.min(100, slapState.ulti + amount);
      updateUltiUI();
      if (slapState.ulti >= 100) {
        spawnBubble("⚡ ULTİ HAZIR! Butona bas!");
      }
    }

    function triggerUlti() {
      if (slapState.ultiActive || slapState.ulti < 100) return;
      slapState.ultiActive = true;

      const durationSec = Math.max(2, Number(slapState.cfg.ultiDurationSec) || 5);
      const baseBonus = Math.max(50, Number(slapState.cfg.ultiBaseBonus) || 150);
      const weapon = getActiveWeapon();
      const powerLvl = slapState.eco.upgrades.power || 0;
      const helperTotal = (slapState.eco.helpers.robot || 0)
        + (slapState.eco.helpers.slipper_bot || 0) * 2
        + (slapState.eco.helpers.angry_cat || 0) * 3;

      // Seviyeye göre büyük ULTİ bonusu
      const ultiBonus = Math.round(baseBonus + (weapon.earn + powerLvl) * 18 + helperTotal * 40);

      slapState.eco.money += ultiBonus;
      slapState.eco.totalEarned += ultiBonus;
      updateEconomyUI();
      updateUltiUI();
      refreshShopIfOpen();
      saveEconomyNow();
      playUltiSound();

      if (navigator.vibrate) {
        try { navigator.vibrate([60, 30, 80, 30, 100]); } catch (_e) {}
      }

      if (arenaEl && fxW > 0) {
        spawnFloatingMoney(fxW * 0.5, fxH * 0.28, `⚡ ULTİ BONUSU! +${formatMoney(ultiBonus)}`, "ulti");
        emitCanvasBurst(fxW * 0.5, fxH * 0.5, { count: isMobile() ? 14 : 24, isUlti: true });
      }
      if (window.BirthdayFX) {
        window.BirthdayFX.burst({
          x: window.innerWidth * 0.5,
          y: window.innerHeight * 0.5,
          count: isMobile() ? 22 : 38,
          palette: ["#00f5ff", "#ffe066", "#ff4d94", "#ffffff"]
        });
      }
      spawnBubble("⚡ EYVAH! ULTİ AÇILDI!");
      dizzyEl.classList.add("active");

      // Saniyede ~8-9 otomatik seri tokat (115ms aralık)
      clearInterval(slapState.ultiBarrageTimer);
      slapState.ultiBarrageTimer = setInterval(() => {
        if (document.hidden || !slapState.ultiActive) return;
        const w = getActiveWeapon();
        const hitEarn = Math.max(1, Math.round((w.earn + (slapState.eco.upgrades.power || 0)) * 1.5));
        slapState.eco.money += hitEarn;
        slapState.eco.totalEarned += hitEarn;
        slapState.eco.totalSlaps += 1;

        targetBtn.classList.remove("hit-left", "hit-right", "hit-heavy");
        stageEl.classList.remove("micro-shake", "heavy-shake");
        flashEl.classList.remove("flash");
        void targetBtn.offsetWidth;
        targetBtn.classList.add(slapState.eco.totalSlaps % 2 === 0 ? "hit-left" : "hit-right");
        stageEl.classList.add("heavy-shake");
        flashEl.classList.add("flash");

        playToolSound(w.sound);
        if (fxW > 0) {
          const rx = fxW * (0.28 + Math.random() * 0.44);
          const ry = fxH * (0.28 + Math.random() * 0.44);
          emitCanvasBurst(rx, ry, { count: isMobile() ? 4 : 6, isUlti: true });
          spawnFloatingMoney(rx, ry, `+${formatMoney(hitEarn)}`, "fever");
        }
        updateEconomyUI();
      }, 115);

      // ULTİ barı 5 saniyede %100'den %0'a insin
      const stepMs = 100;
      const drainPerStep = 100 / ((durationSec * 1000) / stepMs);
      clearInterval(slapState.ultiDrainTimer);
      slapState.ultiDrainTimer = setInterval(() => {
        if (document.hidden) return;
        slapState.ulti = Math.max(0, slapState.ulti - drainPerStep);
        if (slapState.ulti <= 0) {
          slapState.ulti = 0;
          slapState.ultiActive = false;
          clearInterval(slapState.ultiBarrageTimer);
          clearInterval(slapState.ultiDrainTimer);
          slapState.ultiBarrageTimer = null;
          slapState.ultiDrainTimer = null;
          dizzyEl.classList.remove("active");
          saveEconomyNow();
          refreshShopIfOpen();
        }
        updateUltiUI();
      }, stepMs);
    }

    /* ----------------------------------------------------------
     * ÖFKE (FEVER) MODU & KOMBO
     * ---------------------------------------------------------- */
    function startFeverMode() {
      slapState.feverActive = true;
      slapState.fever = 100;
      updateFeverUI();
      spawnBubble("🔥 ÖFKE MODU! 2x Para!");
      if (window.BirthdayFX) {
        window.BirthdayFX.burst({
          x: window.innerWidth * 0.5,
          y: window.innerHeight * 0.5,
          count: isMobile() ? 16 : 24,
          palette: ["#ff9f1c", "#ff5e62", "#ffe066", "#f797b4"]
        });
      }

      clearInterval(slapState.feverTimer);
      slapState.feverTimer = setInterval(() => {
        if (document.hidden) return;
        slapState.fever = Math.max(0, slapState.fever - 2.5);
        if (slapState.fever <= 0) {
          slapState.feverActive = false;
          clearInterval(slapState.feverTimer);
          slapState.feverTimer = null;
        }
        updateFeverUI();
      }, 175);
    }

    function addFever() {
      if (slapState.feverActive) return;
      const feverLvl = slapState.eco.upgrades.fever || 0;
      slapState.fever = Math.min(100, slapState.fever + 4 + feverLvl * 1.5);
      if (slapState.fever >= 100) {
        startFeverMode();
      } else {
        updateFeverUI();
      }
    }

    function updateCombo() {
      const now = Date.now();
      const comboLvl = slapState.eco.upgrades.combo || 0;
      const windowMs = 700 + comboLvl * 200;

      if (now - slapState.lastTapAt < windowMs) {
        slapState.combo += 1;
      } else {
        slapState.combo = 1;
      }
      slapState.lastTapAt = now;

      clearTimeout(slapState.comboTimer);
      if (slapState.combo >= 3) {
        comboEl.textContent = `${slapState.combo}x Kombo!`;
        comboEl.hidden = false;
        comboEl.classList.remove("pop");
        void comboEl.offsetWidth;
        comboEl.classList.add("pop");
      }
      slapState.comboTimer = setTimeout(() => {
        slapState.combo = 0;
        comboEl.hidden = true;
      }, windowMs + 250);
    }

    /* ----------------------------------------------------------
     * PASİF GELİR (YARDIMCILAR)
     * ---------------------------------------------------------- */
    function startPassiveLoops() {
      if (slapState.passiveTimer) clearInterval(slapState.passiveTimer);
      slapState.passiveTimer = setInterval(() => {
        if (document.hidden) return;
        const dps = getTotalDps();
        if (dps <= 0) return;

        const robotDef = getHelperDef("robot");
        const slipperDef = getHelperDef("slipper_bot");
        const catDef = getHelperDef("angry_cat");

        const robotEarn = (slapState.eco.helpers.robot || 0) * robotDef.dpsPerLevel;
        const slipperEarn = (slapState.eco.helpers.slipper_bot || 0) * slipperDef.dpsPerLevel;
        const catSteady = (slapState.eco.helpers.angry_cat || 0) * Math.round(catDef.dpsPerLevel * 0.35);
        const tickEarn = robotEarn + slipperEarn + catSteady;

        if (tickEarn > 0) {
          slapState.eco.money += tickEarn;
          slapState.eco.totalEarned += tickEarn;
          updateEconomyUI();
          refreshShopIfOpen();
          saveEconomySoon();

          slapState.helperAnimTick += 1;
          if (slapState.helperAnimTick % 2 === 0 && arenaEl && fxW > 0) {
            spawnFloatingMoney(
              fxW * (0.28 + Math.random() * 0.44),
              fxH * 0.34,
              `+${formatMoney(tickEarn)}`,
              "passive"
            );
          }
        }
      }, 1000);

      function scheduleCat() {
        clearTimeout(slapState.catTimer);
        const delay = 3600 + Math.random() * 2400;
        slapState.catTimer = setTimeout(() => {
          const catLvl = slapState.eco.helpers.angry_cat || 0;
          if (!document.hidden && catLvl > 0) {
            const burstBonus = catLvl * 75;
            slapState.eco.money += burstBonus;
            slapState.eco.totalEarned += burstBonus;
            updateEconomyUI();
            refreshShopIfOpen();
            saveEconomySoon();

            if (arenaEl && fxW > 0) {
              spawnFloatingMoney(fxW * 0.5, fxH * 0.25, `🐱 +${formatMoney(burstBonus)}`, "crit");
              emitCanvasBurst(fxW * 0.5, fxH * 0.5, { count: 8, isCrit: true });
            }
          }
          scheduleCat();
        }, delay);
      }
      scheduleCat();
    }

    /* ----------------------------------------------------------
     * VURUŞ MANTIĞI (PARA + KRİTİK + KOMBO + ULTİ + ÖFKE)
     * ---------------------------------------------------------- */
    function handleHit(clientX, clientY) {
      const weapon = getActiveWeapon();
      const powerLvl = slapState.eco.upgrades.power || 0;
      const critLvl = slapState.eco.upgrades.crit || 0;
      const comboLvl = slapState.eco.upgrades.combo || 0;
      const feverLvl = slapState.eco.upgrades.fever || 0;

      updateCombo();
      addFever();

      let earn = weapon.earn + powerLvl;
      const comboBonusMult = slapState.combo >= 3
        ? 1 + Math.min(2.5, (slapState.combo - 2) * 0.06 * (1 + comboLvl * 0.25))
        : 1;
      earn *= comboBonusMult;

      const critChance = Math.min(0.65, 0.05 + critLvl * 0.04);
      const isCrit = Math.random() < critChance;
      if (isCrit) {
        earn *= 1.8 + critLvl * 0.25;
      }

      if (slapState.feverActive) {
        earn *= 2;
      }
      if (slapState.ultiActive) {
        earn *= 1.5;
      }

      const finalEarn = Math.max(1, Math.round(earn));

      // Kombo ve kritik vuruşlar ULTİ barını daha hızlı doldurur
      const ultiGain = 4.5 + Math.min(4.5, slapState.combo * 0.55) + (isCrit ? 5.5 : 0) + feverLvl * 0.4;
      addUlti(ultiGain);

      slapState.eco.money += finalEarn;
      slapState.eco.totalEarned += finalEarn;
      slapState.eco.totalSlaps += 1;

      updateEconomyUI();
      refreshShopIfOpen();
      saveEconomySoon();
      playToolSound(weapon.sound);

      if (navigator.vibrate) {
        try { navigator.vibrate(isCrit || weapon.sound === "heavy" || weapon.sound === "thunder" ? [28, 16, 28] : 18); } catch (_e) {}
      }

      const isHeavy = weapon.sound === "heavy" || weapon.sound === "thunder" || isCrit;
      const dirClass = isHeavy ? "hit-heavy" : (slapState.eco.totalSlaps % 2 === 0 ? "hit-left" : "hit-right");
      const stageShake = isHeavy ? "heavy-shake" : "micro-shake";

      targetBtn.classList.remove("hit-left", "hit-right", "hit-heavy");
      stageEl.classList.remove("micro-shake", "heavy-shake");
      flashEl.classList.remove("flash");
      void targetBtn.offsetWidth;
      targetBtn.classList.add(dirClass);
      stageEl.classList.add(stageShake);
      flashEl.classList.add("flash");

      if (isHeavy) {
        dizzyEl.classList.add("active");
        clearTimeout(slapState.dizzyTimer);
        slapState.dizzyTimer = setTimeout(() => {
          if (!slapState.ultiActive) dizzyEl.classList.remove("active");
        }, 1200);
      }

      const rect = arenaEl.getBoundingClientRect();
      const x = clientX ? clientX - rect.left : rect.width / 2;
      const y = clientY ? clientY - rect.top : rect.height / 2;

      emitCanvasBurst(x, y, {
        isCrit,
        isUlti: slapState.ultiActive,
        isPillow: weapon.sound === "pillow",
        count: isCrit ? (isMobile() ? 10 : 14) : (isMobile() ? 6 : 9)
      });
      spawnFloatingMoney(
        x,
        y - 6,
        isCrit ? `KRİTİK! +${formatMoney(finalEarn)}` : `+${formatMoney(finalEarn)}`,
        isCrit ? "crit" : slapState.feverActive || slapState.ultiActive ? "fever" : ""
      );
      spawnComicWord(x, y, weapon);
      if (slapState.eco.totalSlaps % 3 === 1 || isCrit) {
        spawnBubble(pickReaction());
      }
    }

    /* ----------------------------------------------------------
     * EVENT BAĞLANTILARI
     * ---------------------------------------------------------- */
    if (ultiBtn) {
      ultiBtn.addEventListener("click", triggerUlti);
    }

    toolsWrap.addEventListener("click", (e) => {
      const unlockedBtn = e.target.closest("[data-tool]");
      if (unlockedBtn) {
        slapState.eco.selectedWeapon = unlockedBtn.dataset.tool;
        saveEconomyNow();
        updateEconomyUI();
        renderWeaponBar();
        return;
      }
      const lockedBtn = e.target.closest("[data-locked-weapon]");
      if (lockedBtn) {
        openShop("weapons");
      }
    });

    if (shopToggleBtn) {
      shopToggleBtn.addEventListener("click", () => openShop());
    }

    if (shopModal) {
      shopModal.addEventListener("click", (e) => {
        if (e.target.closest("[data-close='slap-shop-modal']")) {
          if (shopToggleBtn) shopToggleBtn.setAttribute("aria-expanded", "false");
          return;
        }

        const tabBtn = e.target.closest("[data-shop-tab]");
        if (tabBtn) {
          slapState.shopTab = tabBtn.dataset.shopTab;
          shopModal.querySelectorAll(".shop-tab").forEach((t) => {
            const active = t === tabBtn;
            t.classList.toggle("active", active);
            t.setAttribute("aria-selected", String(active));
          });
          renderShop();
          return;
        }

        const buyUp = e.target.closest("[data-buy-upgrade]");
        if (buyUp) {
          const def = getUpgradeDef(buyUp.dataset.buyUpgrade);
          if (!def) return;
          const lvl = slapState.eco.upgrades[def.id] || 0;
          const cost = getItemCost(def, lvl);
          if (lvl < def.maxLevel && slapState.eco.money >= cost) {
            slapState.eco.money -= cost;
            slapState.eco.upgrades[def.id] = lvl + 1;
            playBuySound();
            saveEconomyNow();
            updateEconomyUI();
            renderShop();
          }
          return;
        }

        const buyHelper = e.target.closest("[data-buy-helper]");
        if (buyHelper) {
          const def = getHelperDef(buyHelper.dataset.buyHelper);
          if (!def) return;
          const lvl = slapState.eco.helpers[def.id] || 0;
          const cost = getItemCost(def, lvl);
          if (lvl < def.maxLevel && slapState.eco.money >= cost) {
            slapState.eco.money -= cost;
            slapState.eco.helpers[def.id] = lvl + 1;
            playBuySound();
            saveEconomyNow();
            updateEconomyUI();
            renderHelperBadges();
            renderShop();
          }
          return;
        }

        const buyWeapon = e.target.closest("[data-buy-weapon]");
        if (buyWeapon) {
          const w = getWeaponDef(buyWeapon.dataset.buyWeapon);
          if (!w || slapState.eco.unlockedWeapons.includes(w.id)) return;
          if (slapState.eco.money >= w.cost) {
            slapState.eco.money -= w.cost;
            slapState.eco.unlockedWeapons.push(w.id);
            slapState.eco.selectedWeapon = w.id;
            playBuySound();
            saveEconomyNow();
            updateEconomyUI();
            renderWeaponBar();
            renderShop();
          }
          return;
        }

        const equipWeapon = e.target.closest("[data-equip-weapon]");
        if (equipWeapon) {
          const w = getWeaponDef(equipWeapon.dataset.equipWeapon);
          if (!w || !slapState.eco.unlockedWeapons.includes(w.id)) return;
          slapState.eco.selectedWeapon = w.id;
          saveEconomyNow();
          updateEconomyUI();
          renderWeaponBar();
          renderShop();
        }
      });
    }

    if (shopResetBtn) {
      shopResetBtn.addEventListener("click", () => {
        if (!window.confirm("Tüm Stres Lirası, yükseltmeler ve açılan silahlar sıfırlansın mı?")) return;
        slapState.eco = defaultEconomy();
        slapState.fever = 0;
        slapState.feverActive = false;
        slapState.ulti = 0;
        slapState.ultiActive = false;
        clearInterval(slapState.feverTimer);
        clearInterval(slapState.ultiBarrageTimer);
        clearInterval(slapState.ultiDrainTimer);
        saveEconomyNow();
        updateEconomyUI();
        updateFeverUI();
        updateUltiUI();
        renderWeaponBar();
        renderHelperBadges();
        renderShop();
      });
    }

    targetBtn.addEventListener("pointerdown", (e) => {
      handleHit(e.clientX, e.clientY);
    });
    targetBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const r = targetBtn.getBoundingClientRect();
        handleHit(r.left + r.width / 2, r.top + r.height / 2);
      }
    });

    soundBtn.addEventListener("click", () => {
      slapState.soundOn = !slapState.soundOn;
      updateSoundBtn();
    });

    resizeFxCanvas();
    window.addEventListener("resize", resizeFxCanvas);
    startPassiveLoops();
  };
})();

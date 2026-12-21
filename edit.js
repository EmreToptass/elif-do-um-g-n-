/**
 * ============================================================
 *  GİZLİ EDİT MODU / DÜZENLEME PANELİ (edit.js)
 *  - Sitede görünürde hiçbir düzenleme butonu yoktur.
 *  - Gizli açılış:
 *      1) Ctrl + Shift + E kısayolu
 *      2) Başlığa veya alt bilgiye (footer) art arda 5 hızlı tıklama
 *  - Değişiklikler localStorage'a kaydedilir ve anında önizlenir.
 *  - "config.js Olarak İndir" ile doğrudan projeye / GitHub Pages'e
 *    atabileceğiniz temiz bir config.js dosyası indirilir.
 * ============================================================
 */

(function () {
  "use strict";

  const STORAGE_KEY = "birthday_config_override_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isPlainObject(v) {
    return v && typeof v === "object" && !Array.isArray(v);
  }

  function deepMerge(target, source) {
    if (!isPlainObject(target) || !isPlainObject(source)) return source;
    const out = Object.assign({}, target);
    Object.keys(source).forEach((key) => {
      if (isPlainObject(source[key]) && isPlainObject(target[key])) {
        out[key] = deepMerge(target[key], source[key]);
      } else {
        out[key] = deepClone(source[key]);
      }
    });
    return out;
  }

  // Orijinal config.js kopyasını sakla (Varsayılana Dön için)
  if (window.BIRTHDAY_CONFIG) {
    window.__DEFAULT_BIRTHDAY_CONFIG = deepClone(window.BIRTHDAY_CONFIG);

    // Kayıtlı localStorage düzenlemesi varsa diğer modüllerden ÖNCE uygula
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        window.BIRTHDAY_CONFIG = deepMerge(window.__DEFAULT_BIRTHDAY_CONFIG, saved);
      }
    } catch (_err) {
      // Bozuk kayıt varsa sessizce orijinal ayarlarla devam et
    }
  }

  // Çalışma anı düzenleme durumu
  let draft = null;
  let activeTab = "general";
  let authOverlay = null;
  let panelOverlay = null;
  let toastTimer = null;

  function escapeAttr(val) {
    return String(val === undefined || val === null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function showToast(msg) {
    let el = document.getElementById("edit-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "edit-toast";
      el.className = "edit-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2900);
  }

  /* ----------------------------------------------------------
   * FOTOĞRAF DOSYASINI SIKIŞTIRARAK DATA URL'YE ÇEVİR
   * (localStorage kotasını korumak için max 900px JPEG)
   * ---------------------------------------------------------- */
  function readImageFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Dosya okunamadı"));
      reader.onload = () => {
        const dataUrl = reader.result;
        if (file.type === "image/svg+xml" || file.size < 160000) {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(dataUrl);
        img.onload = () => {
          const maxSide = 900;
          let w = img.width;
          let h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) {
              h = Math.round((h * maxSide) / w);
              w = maxSide;
            } else {
              w = Math.round((w * maxSide) / h);
              h = maxSide;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL("image/jpeg", 0.82));
          } catch (_e) {
            resolve(dataUrl);
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ----------------------------------------------------------
   * GİZLİ GİRİŞ: CTRL + SHIFT + E & 5 HIZLI TIKLAMA
   * ---------------------------------------------------------- */
  function bindSecretTriggers() {
    // 1. Klavye kısayolu: Ctrl + Shift + E
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        openAuthModal();
      }
    });

    // 2. Mobilde & masaüstünde başlık/alt bilgiye art arda 5 hızlı tıklama
    const secretTargets = ["lock-title", "hero-title", "footer-text", "ny-title"];
    secretTargets.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      let taps = 0;
      let timer = null;
      el.addEventListener("click", () => {
        taps += 1;
        clearTimeout(timer);
        if (taps >= 5) {
          taps = 0;
          openAuthModal();
        } else {
          timer = setTimeout(() => {
            taps = 0;
          }, 1800);
        }
      });
    });
  }

  /* ----------------------------------------------------------
   * ADMIN ŞİFRE MODALI
   * ---------------------------------------------------------- */
  function openAuthModal() {
    if (panelOverlay && !panelOverlay.hidden) return;
    if (!authOverlay) buildAuthModal();
    const input = document.getElementById("edit-auth-input");
    const err = document.getElementById("edit-auth-error");
    input.value = "";
    err.textContent = "";
    authOverlay.hidden = false;
    setTimeout(() => input.focus({ preventScroll: true }), 80);
  }

  function closeAuthModal() {
    if (authOverlay) authOverlay.hidden = true;
  }

  function buildAuthModal() {
    authOverlay = document.createElement("div");
    authOverlay.className = "edit-overlay";
    authOverlay.id = "edit-auth-overlay";
    authOverlay.hidden = true;
    authOverlay.innerHTML = `
      <div class="edit-auth-card" role="dialog" aria-modal="true" aria-label="Edit Modu Girişi">
        <button type="button" class="edit-close-x" id="edit-auth-close" style="position:absolute;top:12px;right:12px" aria-label="Kapat">×</button>
        <p class="eyebrow" style="margin-bottom:6px">Gizli Panel</p>
        <h3>Edit Modu</h3>
        <p>Düzenleme panelini açmak için admin şifresini gir.</p>
        <form id="edit-auth-form" autocomplete="off">
          <input type="password" id="edit-auth-input" class="edit-input" placeholder="Admin şifresi..." style="text-align:center;margin-bottom:12px" autocomplete="off" />
          <button type="submit" class="btn btn-primary" style="width:100%;min-height:44px">Giriş Yap</button>
          <p class="edit-auth-error" id="edit-auth-error" role="alert"></p>
        </form>
      </div>
    `;
    document.body.appendChild(authOverlay);

    authOverlay.addEventListener("click", (e) => {
      if (e.target === authOverlay) closeAuthModal();
    });
    document.getElementById("edit-auth-close").addEventListener("click", closeAuthModal);
    document.getElementById("edit-auth-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("edit-auth-input");
      const err = document.getElementById("edit-auth-error");
      const expected = (window.BIRTHDAY_CONFIG.admin && window.BIRTHDAY_CONFIG.admin.password) || "admin123";
      if (input.value === String(expected)) {
        closeAuthModal();
        openEditorPanel();
      } else {
        err.textContent = "Şifre hatalı, tekrar dene.";
        input.value = "";
        input.focus();
      }
    });
  }

  /* ----------------------------------------------------------
   * ANA DÜZENLEME PANELİ
   * ---------------------------------------------------------- */
  function openEditorPanel() {
    draft = deepClone(window.BIRTHDAY_CONFIG);
    if (!draft.admin) draft.admin = { password: "admin123" };
    if (!draft.newYearMode) {
      draft.newYearMode = {
        password: "2401",
        eyebrow: "Yeni Yıl Sürprizi · 2027",
        title: "Mutlu Yıllar! ✨",
        subtitle: "",
        romanticNote: "",
        switchToBirthdayLabel: "🎂 Doğum Günü Moduna Dön",
        logoutLabel: "Çıkış Yap",
        unlockMessage: "Mutlu Yıllar! Gizli yılbaşı modu açıldı ❄️✨",
        countdown: {
          title: "2027'ye Kalan Süre",
          targetDate: "2027-01-01T00:00:00",
          arrivedTitle: "2027'ye Hoş Geldin! 🎉",
          arrivedSubtitle: ""
        },
        goals: {
          title: "2027 Birlikte Yapacaklarımız",
          subtitle: "",
          items: ["Birlikte ilk yeni yıl kahvesini içmek ☕"]
        },
        wishCard: {
          title: "2027 Dilek Kartı",
          closedHint: "Sürpriz yeni yıl dileğini açmak için karta dokun 🎁",
          openButton: "Kartı Aç ✨",
          wishTitle: "En Büyük Dileğim Sensin",
          wishMessage: "",
          wishSign: "Mutlu Yıllar · 2027"
        }
      };
    }
    if (!draft.newYearMode.countdown) draft.newYearMode.countdown = { targetDate: "2027-01-01T00:00:00" };
    if (!draft.newYearMode.goals) draft.newYearMode.goals = { title: "2027 Birlikte Yapacaklarımız", subtitle: "", items: [] };
    if (!Array.isArray(draft.newYearMode.goals.items)) draft.newYearMode.goals.items = [];
    if (!draft.newYearMode.wishCard) draft.newYearMode.wishCard = {};
    if (!panelOverlay) buildEditorModal();
    renderEditorBody();
    panelOverlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeEditorPanel() {
    if (panelOverlay) panelOverlay.hidden = true;
    document.body.style.overflow = "";
    draft = null;
  }

  function buildEditorModal() {
    panelOverlay = document.createElement("div");
    panelOverlay.className = "edit-overlay";
    panelOverlay.id = "edit-panel-overlay";
    panelOverlay.hidden = true;
    panelOverlay.innerHTML = `
      <div class="edit-dialog" role="dialog" aria-modal="true" aria-label="Edit Modu Düzenleme Paneli">
        <header class="edit-header">
          <div class="edit-header-info">
            <h2>✨ Düzenleme Paneli (Edit Modu)</h2>
            <span>Değişiklikleri anında önizleyebilir veya yeni config.js indirebilirsin.</span>
          </div>
          <button type="button" class="edit-close-x" id="edit-panel-close" aria-label="Edit Modundan Çık">×</button>
        </header>

        <nav class="edit-tabs" id="edit-tabs" role="tablist">
          <button type="button" class="edit-tab active" data-etab="general">Genel & Kilit</button>
          <button type="button" class="edit-tab" data-etab="timeline">Anılar</button>
          <button type="button" class="edit-tab" data-etab="memory">Eşleştirme</button>
          <button type="button" class="edit-tab" data-etab="wheel">Şans Çarkı</button>
          <button type="button" class="edit-tab" data-etab="catch">Kalp Yakala</button>
          <button type="button" class="edit-tab" data-etab="scratch">Kazı Kazan</button>
          <button type="button" class="edit-tab" data-etab="whoMore">Hangisi?</button>
          <button type="button" class="edit-tab" data-etab="puzzle">Yapboz</button>
          <button type="button" class="edit-tab" data-etab="slap">Beni Tokatla</button>
          <button type="button" class="edit-tab" data-etab="cake">Final Pasta</button>
          <button type="button" class="edit-tab" data-etab="newyear">🎄 Yılbaşı Modu</button>
        </nav>

        <div class="edit-body" id="edit-body"></div>

        <footer class="edit-footer">
          <div class="edit-footer-group">
            <button type="button" class="btn btn-primary" id="edit-save-btn">Önizle / Kaydet</button>
            <button type="button" class="btn btn-export" id="edit-export-btn">config.js Olarak İndir</button>
          </div>
          <div class="edit-footer-group">
            <button type="button" class="btn btn-danger-ghost" id="edit-reset-btn">Varsayılana Dön</button>
            <button type="button" class="btn btn-ghost" id="edit-exit-btn">Edit Modundan Çık</button>
          </div>
        </footer>
      </div>
    `;
    document.body.appendChild(panelOverlay);

    // Sekme değiştirme
    document.getElementById("edit-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-etab]");
      if (!btn) return;
      activeTab = btn.dataset.etab;
      panelOverlay.querySelectorAll(".edit-tab").forEach((t) => {
        t.classList.toggle("active", t === btn);
      });
      panelOverlay.querySelectorAll(".edit-section-pane").forEach((p) => {
        p.classList.toggle("active", p.dataset.epane === activeTab);
      });
    });

    document.getElementById("edit-panel-close").addEventListener("click", closeEditorPanel);
    document.getElementById("edit-exit-btn").addEventListener("click", closeEditorPanel);
    document.getElementById("edit-save-btn").addEventListener("click", saveAndApply);
    document.getElementById("edit-export-btn").addEventListener("click", downloadConfigFile);
    document.getElementById("edit-reset-btn").addEventListener("click", resetToDefaults);

    // Esc ile kapatma
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (authOverlay && !authOverlay.hidden) closeAuthModal();
        else if (panelOverlay && !panelOverlay.hidden) closeEditorPanel();
      }
    });
  }

  /* ----------------------------------------------------------
   * YARDIMCI FORM ALANI OLUŞTURUCULARI
   * ---------------------------------------------------------- */
  function fieldInput(label, path, value, type = "text", full = false) {
    return `
      <div class="edit-field ${full ? "full" : ""}">
        <label>${label}</label>
        <input class="edit-input" type="${type}" data-path="${path}" value="${escapeAttr(value)}" />
      </div>
    `;
  }

  function fieldTextarea(label, path, value, full = true) {
    return `
      <div class="edit-field ${full ? "full" : ""}">
        <label>${label}</label>
        <textarea class="edit-textarea" data-path="${path}">${escapeAttr(value)}</textarea>
      </div>
    `;
  }

  function fieldImagePicker(label, path, value, isCircle = false) {
    const safeSrc = escapeAttr(value || "images/ben.svg");
    return `
      <div class="edit-field full">
        <label>${label}</label>
        <div class="edit-img-picker">
          <img class="edit-img-preview ${isCircle ? "circle" : ""}" data-preview-for="${path}" src="${safeSrc}" alt="Önizleme" />
          <div class="edit-img-controls">
            <input class="edit-input" type="text" data-path="${path}" placeholder="images/foto.jpg veya URL" value="${escapeAttr(value)}" />
            <label class="edit-file-label">
              📁 Bilgisayardan Seç
              <input type="file" accept="image/*" data-file-for="${path}" />
            </label>
          </div>
        </div>
      </div>
    `;
  }

  function getAtPath(obj, path) {
    return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);
  }

  function setAtPath(obj, path, value) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] === undefined) cur[k] = {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = value;
  }

  /* ----------------------------------------------------------
   * TÜM SEKMELERİ RENDER ET
   * ---------------------------------------------------------- */
  function renderEditorBody() {
    const body = document.getElementById("edit-body");
    if (!body || !draft) return;

    const musicHtml = (draft.music.tracks || [])
      .map(
        (t, i) => `
      <div class="edit-item-card">
        <div class="edit-item-head">
          <strong>Parça ${i + 1}</strong>
          <button type="button" class="edit-btn-del" data-del-list="music.tracks" data-del-idx="${i}">Sil</button>
        </div>
        <div class="edit-grid two-col" style="margin-bottom:0">
          ${fieldInput("Şarkı Adı", `music.tracks.${i}.title`, t.title)}
          ${fieldInput("Sanatçı / Etiket", `music.tracks.${i}.artist`, t.artist)}
          ${fieldInput("MP3 Dosya Yolu", `music.tracks.${i}.src`, t.src, "text", true)}
        </div>
      </div>`
      )
      .join("");

    const timelineHtml = (draft.timeline.items || [])
      .map(
        (item, i) => `
      <div class="edit-item-card">
        <div class="edit-item-head">
          <strong>Anı ${i + 1} — ${escapeAttr(item.title)}</strong>
          <button type="button" class="edit-btn-del" data-del-list="timeline.items" data-del-idx="${i}">Sil</button>
        </div>
        <div class="edit-grid two-col" style="margin-bottom:0">
          ${fieldInput("Tarih", `timeline.items.${i}.date`, item.date)}
          ${fieldInput("Konum", `timeline.items.${i}.location`, item.location)}
          ${fieldInput("Simge / Emoji", `timeline.items.${i}.badge`, item.badge)}
          ${fieldInput("Başlık", `timeline.items.${i}.title`, item.title)}
          ${fieldTextarea("Açıklama", `timeline.items.${i}.description`, item.description)}
          ${fieldInput("Lightbox Alt Yazısı", `timeline.items.${i}.caption`, item.caption, "text", true)}
          ${fieldImagePicker("Fotoğraf", `timeline.items.${i}.image`, item.image)}
        </div>
      </div>`
      )
      .join("");

    const scratchHtml = ((draft.games.scratch && draft.games.scratch.cards) || [])
      .map(
        (c, i) => `
      <div class="edit-item-card">
        <div class="edit-item-head">
          <strong>Kazı Kazan Kartı ${i + 1}</strong>
          <button type="button" class="edit-btn-del" data-del-list="games.scratch.cards" data-del-idx="${i}">Sil</button>
        </div>
        <div class="edit-grid two-col" style="margin-bottom:0">
          ${fieldInput("Üst Etiket", `games.scratch.cards.${i}.tag`, c.tag)}
          ${fieldInput("Başlık", `games.scratch.cards.${i}.title`, c.title)}
          ${fieldTextarea("Sürpriz Not / Ödül", `games.scratch.cards.${i}.text`, c.text)}
          ${fieldInput("Kupon Kodu", `games.scratch.cards.${i}.code`, c.code, "text", true)}
        </div>
      </div>`
      )
      .join("");

    const whoMoreHtml = ((draft.games.whoMore && draft.games.whoMore.questions) || [])
      .map(
        (q, i) => `
      <div class="edit-item-card">
        <div class="edit-item-head">
          <strong>Soru ${i + 1}</strong>
          <button type="button" class="edit-btn-del" data-del-list="games.whoMore.questions" data-del-idx="${i}">Sil</button>
        </div>
        <div class="edit-grid two-col" style="margin-bottom:0">
          ${fieldTextarea("Soru", `games.whoMore.questions.${i}.question`, q.question)}
          ${fieldTextarea("Sen Seçilirsen Yorum", `games.whoMore.questions.${i}.meComment`, q.meComment, false)}
          ${fieldTextarea("Sevgilin Seçilirse Yorum", `games.whoMore.questions.${i}.partnerComment`, q.partnerComment, false)}
        </div>
      </div>`
      )
      .join("");

    const memoryHtml = (draft.games.memory.cards || [])
      .map(
        (c, i) => `
      <div class="edit-item-card">
        <div class="edit-item-head">
          <strong>Eşleştirme Kartı ${i + 1}</strong>
          <button type="button" class="edit-btn-del" data-del-list="games.memory.cards" data-del-idx="${i}">Sil</button>
        </div>
        <div class="edit-grid two-col" style="margin-bottom:0">
          ${fieldInput("Kart Etiketi", `games.memory.cards.${i}.label`, c.label, "text", true)}
          ${fieldImagePicker("Kart Fotoğrafı", `games.memory.cards.${i}.image`, c.image)}
        </div>
      </div>`
      )
      .join("");

    const wheelHtml = (draft.games.wheel.prizes || [])
      .map(
        (p, i) => `
      <div class="edit-item-card">
        <div class="edit-item-head">
          <strong>Ödül Dilimi ${i + 1}</strong>
          <button type="button" class="edit-btn-del" data-del-list="games.wheel.prizes" data-del-idx="${i}">Sil</button>
        </div>
        <div class="edit-grid two-col" style="margin-bottom:0">
          ${fieldInput("Ödül Başlığı", `games.wheel.prizes.${i}.label`, p.label)}
          ${fieldInput("Kupon Kodu", `games.wheel.prizes.${i}.code`, p.code)}
          ${fieldTextarea("Kupon Açıklaması", `games.wheel.prizes.${i}.description`, p.description)}
          <div class="edit-field">
            <label>Dilim Rengi</label>
            <input type="color" class="edit-color-input" data-path="games.wheel.prizes.${i}.color" value="${escapeAttr(p.color || "#7c2d52")}" />
          </div>
        </div>
      </div>`
      )
      .join("");

    const reactionsText = (draft.slapGame.reactions || []).join("\n");
    const ny = draft.newYearMode || {};
    const nyCountdown = ny.countdown || {};
    const nyGoals = ny.goals || { items: [] };
    const nyWish = ny.wishCard || {};

    const nyGoalsHtml = (nyGoals.items || [])
      .map(
        (item, i) => `
      <div class="edit-item-card">
        <div class="edit-item-head">
          <strong>Hedef ${i + 1}</strong>
          <button type="button" class="edit-btn-del" data-del-list="newYearMode.goals.items" data-del-idx="${i}">Sil</button>
        </div>
        <div class="edit-grid" style="margin-bottom:0">
          <div class="edit-field full">
            <input class="edit-input" type="text" data-ny-goal-idx="${i}" value="${escapeAttr(item)}" placeholder="Hedef metni..." />
          </div>
        </div>
      </div>`
      )
      .join("");

    body.innerHTML = `
      <!-- GENEL & KİLİT -->
      <div class="edit-section-pane ${activeTab === "general" ? "active" : ""}" data-epane="general">
        <p class="edit-note">
          İpucu: Önizle / Kaydet değişiklikleri tarayıcı hafızasına (localStorage) kaydeder. GitHub Pages'te kalıcı olması için <strong>config.js Olarak İndir</strong> butonunu kullanıp indirilen dosyayı projedeki <code>config.js</code> ile değiştir.
        </p>
        <h4 class="edit-group-title">Genel & Karşılama</h4>
        <div class="edit-grid two-col">
          ${fieldInput("Sekme Başlığı", "meta.siteTitle", draft.meta.siteTitle)}
          ${fieldInput("Sevgilinin Adı", "meta.recipientName", draft.meta.recipientName)}
          ${fieldInput("İmza / Gönderen", "meta.senderName", draft.meta.senderName)}
          ${fieldInput("Özel Tarih", "meta.birthdayDate", draft.meta.birthdayDate)}
          ${fieldInput("Üst Etiket", "meta.heroEyebrow", draft.meta.heroEyebrow)}
          ${fieldInput("Ana Başlık", "meta.heroTitle", draft.meta.heroTitle)}
          ${fieldTextarea("Karşılama Mesajı", "meta.heroSubtitle", draft.meta.heroSubtitle)}
          ${fieldInput("Başlangıç Butonu", "meta.heroButton", draft.meta.heroButton)}
        </div>

        <h4 class="edit-group-title">Giriş Kilidi & Admin Şifresi</h4>
        <div class="edit-grid two-col">
          ${fieldInput("Giriş Şifresi (boşluksuz/boşluklu kabul edilir)", "lock.password", draft.lock.password)}
          ${fieldInput("Admin Şifresi (Edit Modu)", "admin.password", draft.admin.password)}
          ${fieldInput("Şifre İpucu", "lock.hint", draft.lock.hint, "text", true)}
          ${fieldInput("Kilit Başlığı", "lock.title", draft.lock.title)}
          ${fieldInput("Kilit Alt Yazısı", "lock.subtitle", draft.lock.subtitle)}
          ${fieldInput("Yanlış Şifre Mesajı", "lock.wrongMessage", draft.lock.wrongMessage)}
          ${fieldInput("Doğru Şifre Mesajı", "lock.unlockMessage", draft.lock.unlockMessage)}
        </div>

        <h4 class="edit-group-title">Müzik Listesi</h4>
        ${musicHtml}
        <button type="button" class="edit-btn-add" data-add-list="music.tracks">+ Parça Ekle</button>
      </div>

      <!-- ANILAR -->
      <div class="edit-section-pane ${activeTab === "timeline" ? "active" : ""}" data-epane="timeline">
        <p class="edit-note">
          Fotoğrafları bilgisayardan seçerek anında önizleyebilirsin. Büyük fotoğraflar otomatik sıkıştırılır. GitHub Pages'te en hafif kullanım için fotoğrafı <code>images/</code> klasörüne ekleyip yolunu <code>images/foto.jpg</code> şeklinde de girebilirsin.
        </p>
        <div class="edit-grid two-col">
          ${fieldInput("Bölüm Başlığı", "timeline.title", draft.timeline.title)}
          ${fieldInput("Üst Etiket", "timeline.eyebrow", draft.timeline.eyebrow)}
          ${fieldTextarea("Alt Açıklama", "timeline.subtitle", draft.timeline.subtitle)}
        </div>
        <h4 class="edit-group-title">Anı Kartları</h4>
        ${timelineHtml}
        <button type="button" class="edit-btn-add" data-add-list="timeline.items">+ Yeni Anı Ekle</button>
      </div>

      <!-- KALP YAKALAMA -->
      <div class="edit-section-pane ${activeTab === "catch" ? "active" : ""}" data-epane="catch">
        <div class="edit-grid two-col">
          ${fieldInput("Oyun Başlığı", "games.catch.title", draft.games.catch.title)}
          ${fieldInput("Hedef Puan", "games.catch.targetScore", draft.games.catch.targetScore, "number")}
          ${fieldTextarea("Açıklama", "games.catch.subtitle", draft.games.catch.subtitle)}
          ${fieldInput("Tebrik Başlığı", "games.catch.winTitle", draft.games.catch.winTitle, "text", true)}
          ${fieldTextarea("Tebrik Mesajı", "games.catch.winMessage", draft.games.catch.winMessage)}
        </div>
      </div>

      <!-- KAZI KAZAN -->
      <div class="edit-section-pane ${activeTab === "scratch" ? "active" : ""}" data-epane="scratch">
        <div class="edit-grid two-col">
          ${fieldInput("Oyun Başlığı", "games.scratch.title", draft.games.scratch.title)}
          ${fieldTextarea("Açıklama", "games.scratch.subtitle", draft.games.scratch.subtitle)}
        </div>
        <h4 class="edit-group-title">Kazı Kazan Kartları</h4>
        ${scratchHtml}
        <button type="button" class="edit-btn-add" data-add-list="games.scratch.cards">+ Yeni Kart Ekle</button>
      </div>

      <!-- HANGİSİ DAHA ÇOK? -->
      <div class="edit-section-pane ${activeTab === "whoMore" ? "active" : ""}" data-epane="whoMore">
        <div class="edit-grid two-col">
          ${fieldInput("Oyun Başlığı", "games.whoMore.title", draft.games.whoMore.title)}
          ${fieldTextarea("Açıklama", "games.whoMore.subtitle", draft.games.whoMore.subtitle)}
          ${fieldInput("Senin Adın", "games.whoMore.meLabel", draft.games.whoMore.meLabel)}
          ${fieldInput("Sevgilinin Adı", "games.whoMore.partnerLabel", draft.games.whoMore.partnerLabel)}
        </div>
        <h4 class="edit-group-title">Sorular & Komik Yorumlar</h4>
        ${whoMoreHtml}
        <button type="button" class="edit-btn-add" data-add-list="games.whoMore.questions">+ Yeni Soru Ekle</button>
      </div>

      <!-- YAPBOZ (3x3) -->
      <div class="edit-section-pane ${activeTab === "puzzle" ? "active" : ""}" data-epane="puzzle">
        <div class="edit-grid two-col">
          ${fieldInput("Oyun Başlığı", "games.puzzle.title", draft.games.puzzle.title)}
          ${fieldInput("Tamamlama Başlığı", "games.puzzle.winTitle", draft.games.puzzle.winTitle)}
          ${fieldTextarea("Açıklama", "games.puzzle.subtitle", draft.games.puzzle.subtitle)}
          ${fieldImagePicker("Yapboz Fotoğrafı (varsayılan images/ani-1.svg)", "games.puzzle.image", draft.games.puzzle.image)}
          ${fieldTextarea("Tamamlanınca Çıkan Anı Notu", "games.puzzle.memoryNote", draft.games.puzzle.memoryNote)}
        </div>
      </div>

      <!-- EŞLEŞTİRME -->
      <div class="edit-section-pane ${activeTab === "memory" ? "active" : ""}" data-epane="memory">
        <div class="edit-grid two-col">
          ${fieldInput("Oyun Başlığı", "games.memory.title", draft.games.memory.title)}
          ${fieldInput("Kazanma Başlığı", "games.memory.winTitle", draft.games.memory.winTitle)}
          ${fieldTextarea("Açıklama", "games.memory.subtitle", draft.games.memory.subtitle)}
          ${fieldTextarea("Kazanma Mesajı", "games.memory.winMessage", draft.games.memory.winMessage)}
        </div>
        <h4 class="edit-group-title">Eşleştirme Kartları</h4>
        ${memoryHtml}
        <button type="button" class="edit-btn-add" data-add-list="games.memory.cards">+ Yeni Kart Ekle</button>
      </div>

      <!-- ŞANS ÇARKI -->
      <div class="edit-section-pane ${activeTab === "wheel" ? "active" : ""}" data-epane="wheel">
        <div class="edit-grid two-col">
          ${fieldInput("Çark Başlığı", "games.wheel.title", draft.games.wheel.title)}
          ${fieldInput("Çevir Butonu", "games.wheel.spinButton", draft.games.wheel.spinButton)}
          ${fieldTextarea("Açıklama", "games.wheel.subtitle", draft.games.wheel.subtitle)}
        </div>
        <h4 class="edit-group-title">Ödül Dilimleri</h4>
        ${wheelHtml}
        <button type="button" class="edit-btn-add" data-add-list="games.wheel.prizes">+ Yeni Ödül Ekle</button>
      </div>

      <!-- BENİ TOKATLA / SİNİR ATMA -->
      <div class="edit-section-pane ${activeTab === "slap" ? "active" : ""}" data-epane="slap">
        <div class="edit-grid two-col">
          ${fieldInput("Üst Etiket", "slapGame.eyebrow", draft.slapGame.eyebrow)}
          ${fieldInput("Bölüm Başlığı", "slapGame.title", draft.slapGame.title)}
          ${fieldTextarea("Alt Açıklama", "slapGame.subtitle", draft.slapGame.subtitle)}
          ${fieldImagePicker("Yuvarlak Fotoğraf (images/ben.jpg veya bilgisayardan seç)", "slapGame.photo", draft.slapGame.photo, true)}
          ${fieldInput("Tokat Hedefi (örn: 50)", "slapGame.maxSlaps", draft.slapGame.maxSlaps, "number")}
          ${fieldInput("'Hayır geçmedi' Ekstra Vuruş", "slapGame.extraSlapsOnNo", draft.slapGame.extraSlapsOnNo, "number")}
          ${fieldInput("Dokunma İpucu", "slapGame.tapHint", draft.slapGame.tapHint)}
          ${fieldInput("Soru Başlığı (%0 Olunca)", "slapGame.askPeaceTitle", draft.slapGame.askPeaceTitle)}
          ${fieldTextarea("Soru Açıklaması", "slapGame.askPeaceMessage", draft.slapGame.askPeaceMessage)}
          ${fieldInput("Final Barışma Başlığı", "slapGame.peaceTitle", draft.slapGame.peaceTitle)}
          ${fieldInput("Tekrar Oyna Butonu", "slapGame.resetButton", draft.slapGame.resetButton)}
          ${fieldTextarea("Final Barışma Mesajı", "slapGame.peaceMessage", draft.slapGame.peaceMessage)}
          <div class="edit-field full">
            <label>Komik Efekt Yazıları (her satıra bir tane, örn: ŞRAK!, BAM!, WHACK!)</label>
            <textarea class="edit-textarea" style="min-height:92px" id="edit-slap-comic">${escapeAttr((draft.slapGame.comicWords || []).join("\n"))}</textarea>
          </div>
          <div class="edit-field full">
            <label>Komik Tepki Balonları (her satıra bir mesaj yaz)</label>
            <textarea class="edit-textarea" style="min-height:130px" id="edit-slap-reactions">${escapeAttr(reactionsText)}</textarea>
          </div>
        </div>
      </div>

      <!-- FİNAL PASTA -->
      <div class="edit-section-pane ${activeTab === "cake" ? "active" : ""}" data-epane="cake">
        <div class="edit-grid two-col">
          ${fieldInput("Üst Etiket", "cake.eyebrow", draft.cake.eyebrow)}
          ${fieldInput("Bölüm Başlığı", "cake.title", draft.cake.title)}
          ${fieldTextarea("Alt Açıklama", "cake.subtitle", draft.cake.subtitle)}
          ${fieldInput("Mum Sayısı (1–9)", "cake.candleCount", draft.cake.candleCount, "number")}
          ${fieldInput("Üfleme Butonu", "cake.blowButton", draft.cake.blowButton)}
          ${fieldInput("Final Başlığı", "cake.finalTitle", draft.cake.finalTitle)}
          ${fieldInput("Final İmza", "cake.finalSignature", draft.cake.finalSignature)}
          ${fieldTextarea("Final Doğum Günü Mesajı", "cake.finalMessage", draft.cake.finalMessage)}
        </div>
      </div>

      <!-- 🎄 YILBAŞI MODU -->
      <div class="edit-section-pane ${activeTab === "newyear" ? "active" : ""}" data-epane="newyear">
        <p class="edit-note">
          Giriş ekranında buradaki <strong>Yılbaşı Giriş Şifresi</strong> (varsayılan: <code>2401</code>) yazıldığında gizli Yılbaşı Kutlama Modu açılır. Değişiklikler tarayıcı hafızasına (localStorage) kaydedilir ve <strong>config.js Olarak İndir</strong> çıktısına otomatik dahil edilir.
        </p>

        <h4 class="edit-group-title">Şifre & Karşılama</h4>
        <div class="edit-grid two-col">
          ${fieldInput("Yılbaşı Giriş Şifresi", "newYearMode.password", ny.password)}
          ${fieldInput("Üst Etiket", "newYearMode.eyebrow", ny.eyebrow)}
          ${fieldInput("Karşılama Başlığı", "newYearMode.title", ny.title, "text", true)}
          ${fieldTextarea("Alt Başlık / Yeni Yıl Dileği", "newYearMode.subtitle", ny.subtitle)}
          ${fieldTextarea("Kutlama Notu / Romantik Mesaj", "newYearMode.romanticNote", ny.romanticNote)}
          ${fieldInput("Giriş Başarı Mesajı", "newYearMode.unlockMessage", ny.unlockMessage, "text", true)}
        </div>

        <h4 class="edit-group-title">Geri Sayım (2027 Sayacı)</h4>
        <div class="edit-grid two-col">
          ${fieldInput("Sayaç Başlığı", "newYearMode.countdown.title", nyCountdown.title)}
          ${fieldInput("Hedef Tarih (YYYY-AA-GGTSa:Dk:Sn)", "newYearMode.countdown.targetDate", nyCountdown.targetDate)}
          ${fieldInput("Tarih Geçince Başlık", "newYearMode.countdown.arrivedTitle", nyCountdown.arrivedTitle, "text", true)}
          ${fieldTextarea("Tarih Geçince Mesaj", "newYearMode.countdown.arrivedSubtitle", nyCountdown.arrivedSubtitle)}
        </div>

        <h4 class="edit-group-title">Yeni Yıl Hedeflerimiz / Birlikte Yapacaklarımız</h4>
        <div class="edit-grid two-col">
          ${fieldInput("Liste Başlığı", "newYearMode.goals.title", nyGoals.title)}
          ${fieldInput("Liste Alt Yazısı", "newYearMode.goals.subtitle", nyGoals.subtitle)}
        </div>
        ${nyGoalsHtml}
        <button type="button" class="edit-btn-add" data-add-list="newYearMode.goals.items">+ Yeni Hedef Ekle</button>

        <h4 class="edit-group-title">Sürpriz 2027 Dilek Kartı</h4>
        <div class="edit-grid two-col">
          ${fieldInput("Bölüm Başlığı", "newYearMode.wishCard.title", nyWish.title)}
          ${fieldInput("Açma Butonu Metni", "newYearMode.wishCard.openButton", nyWish.openButton)}
          ${fieldInput("Kapalı Kart İpucu", "newYearMode.wishCard.closedHint", nyWish.closedHint, "text", true)}
          ${fieldInput("Dilek Başlığı", "newYearMode.wishCard.wishTitle", nyWish.wishTitle, "text", true)}
          ${fieldTextarea("Sürpriz Dilek Kartı Mesajı", "newYearMode.wishCard.wishMessage", nyWish.wishMessage)}
          ${fieldInput("Kart İmzası", "newYearMode.wishCard.wishSign", nyWish.wishSign, "text", true)}
        </div>
      </div>
    `;

    bindBodyEvents(body);
  }

  function bindBodyEvents(body) {
    if (body.dataset.bound) return;
    body.dataset.bound = "1";

    // Metin, sayı, renk ve select güncellemeleri
    body.addEventListener("input", (e) => {
      const target = e.target;
      if (target.id === "edit-slap-reactions") {
        draft.slapGame.reactions = target.value
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        return;
      }
      if (target.id === "edit-slap-comic") {
        draft.slapGame.comicWords = target.value
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        return;
      }
      if (target.dataset.nyGoalIdx !== undefined) {
        const idx = Number(target.dataset.nyGoalIdx);
        if (draft.newYearMode && draft.newYearMode.goals && Array.isArray(draft.newYearMode.goals.items)) {
          draft.newYearMode.goals.items[idx] = target.value;
        }
        return;
      }
      const path = target.dataset.path;
      if (!path) return;
      let val = target.value;
      if (target.type === "number" || target.dataset.num === "1") {
        val = Number(val);
      }
      setAtPath(draft, path, val);

      // URL / yol alanı değişince önizlemeyi canlı güncelle
      const preview = body.querySelector(`[data-preview-for="${path}"]`);
      if (preview) preview.src = val || "images/ben.svg";
    });

    body.addEventListener("change", async (e) => {
      const target = e.target;
      if (target.type === "file" && target.dataset.fileFor) {
        const file = target.files && target.files[0];
        if (!file) return;
        const path = target.dataset.fileFor;
        try {
          const dataUrl = await readImageFileAsDataUrl(file);
          setAtPath(draft, path, dataUrl);
          const textInput = body.querySelector(`input[type="text"][data-path="${path}"]`);
          const preview = body.querySelector(`[data-preview-for="${path}"]`);
          if (textInput) textInput.value = dataUrl;
          if (preview) preview.src = dataUrl;
          showToast("Fotoğraf yüklendi! Önizlemek için 'Önizle / Kaydet'e bas.");
        } catch (_err) {
          showToast("Fotoğraf okunamadı, başka bir dosya dene.");
        }
      }
    });

    // Liste silme butonları
    body.addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-del-list]");
      if (delBtn) {
        const listPath = delBtn.dataset.delList;
        const idx = Number(delBtn.dataset.delIdx);
        const arr = getAtPath(draft, listPath);
        if (Array.isArray(arr) && arr.length > 1) {
          arr.splice(idx, 1);
          renderEditorBody();
        } else {
          showToast("En az 1 öğe kalmalı.");
        }
        return;
      }

      const addBtn = e.target.closest("[data-add-list]");
      if (addBtn) {
        const listPath = addBtn.dataset.addList;
        const arr = getAtPath(draft, listPath);
        if (!Array.isArray(arr)) return;
        if (listPath === "timeline.items") {
          arr.push({
            date: "Yeni Tarih",
            location: "Özel Yer",
            badge: "💖",
            title: "Yeni Anımız",
            description: "Bu anıyı buraya yazabilirsin...",
            image: "images/ani-6.svg",
            caption: "Güzel bir anı"
          });
        } else if (listPath === "games.scratch.cards") {
          arr.push({
            tag: `Sürpriz ${arr.length + 1}`,
            title: "Yeni Sürpriz",
            text: "Buraya özel notunu veya ödülünü yaz!",
            code: `KAZI-${arr.length + 1}`
          });
        } else if (listPath === "games.whoMore.questions") {
          arr.push({
            question: "Kim daha çok ...?",
            meComment: "Senin yorumun buraya...",
            partnerComment: "Onun yorumu buraya..."
          });
        } else if (listPath === "games.memory.cards") {
          arr.push({
            id: `c${Date.now()}`,
            label: "Yeni Kart",
            image: "images/ani-1.svg"
          });
        } else if (listPath === "games.wheel.prizes") {
          arr.push({
            label: "Yeni Ödül",
            code: `KUPON-${arr.length + 1}23`,
            description: "Bu kuponla istediğin bir sürpriz!",
            color: "#7c2d52"
          });
        } else if (listPath === "music.tracks") {
          arr.push({
            title: "Yeni Şarkı",
            artist: "Müzik Kutusu",
            src: "music/yeni-sarki.mp3"
          });
        } else if (listPath === "newYearMode.goals.items") {
          arr.push("Yeni bir hedef ✨");
        }
        renderEditorBody();
      }
    });
  }

  /* ----------------------------------------------------------
   * KAYDET / ÖNİZLE, DIŞA AKTAR & SIFIRLA
   * ---------------------------------------------------------- */
  function saveAndApply() {
    if (!draft) return;
    // Güvenlik sınırları
    draft.cake.candleCount = Math.max(1, Math.min(9, Number(draft.cake.candleCount) || 5));
    draft.slapGame.maxSlaps = Math.max(5, Math.min(100, Number(draft.slapGame.maxSlaps) || 16));
    if (!Array.isArray(draft.slapGame.reactions) || !draft.slapGame.reactions.length) {
      draft.slapGame.reactions = ["Ah!", "Tamam hak ettim"];
    }

    window.BIRTHDAY_CONFIG = deepClone(draft);
    if (window.refreshBirthdayApp) window.refreshBirthdayApp();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      showToast("Kaydedildi ve sayfada güncellendi! ✨");
    } catch (_err) {
      showToast("Canlı önizleme güncellendi (fotoğraflar büyük olduğu için localStorage doldu, config.js olarak indirebilirsin).");
    }
  }

  function downloadConfigFile() {
    if (!draft) return;
    const json = JSON.stringify(draft, null, 2);
    const content = `/**
 * ============================================================
 *  DOĞUM GÜNÜ UYGULAMASI - MERKEZİ AYAR DOSYASI (config.js)
 *  Edit Modu üzerinden dışa aktarıldı.
 * ============================================================
 */

window.BIRTHDAY_CONFIG = ${json};
`;
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("config.js indirildi! Projeye atıp GitHub Pages'i güncelleyebilirsin.");
  }

  function resetToDefaults() {
    const ok = window.confirm("Tüm yerel düzenlemeler silinip varsayılan config.js değerlerine dönülsün mü?");
    if (!ok) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {}
    if (window.__DEFAULT_BIRTHDAY_CONFIG) {
      window.BIRTHDAY_CONFIG = deepClone(window.__DEFAULT_BIRTHDAY_CONFIG);
      draft = deepClone(window.__DEFAULT_BIRTHDAY_CONFIG);
    }
    if (window.refreshBirthdayApp) window.refreshBirthdayApp();
    renderEditorBody();
    showToast("Varsayılan ayarlara dönüldü.");
  }

  document.addEventListener("DOMContentLoaded", bindSecretTriggers);
})();

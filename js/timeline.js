/**
 * ============================================================
 *  2. ANI ZAMAN ÇİZELGESİ & FOTOĞRAF GALERİSİ (js/timeline.js)
 * ============================================================
 */

(function () {
  "use strict";

  let items = [];
  let activeIndex = 0;

  window.initTimelineSection = function () {
    const cfg = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.timeline;
    const listEl = document.getElementById("timeline-list");
    if (!cfg || !listEl) return;

    items = cfg.items || [];
    activeIndex = 0;

    listEl.innerHTML = items
      .map(
        (item, idx) => `
      <article class="timeline-item reveal visible" data-idx="${idx}">
        <span class="timeline-dot" aria-hidden="true">${item.badge || "✨"}</span>
        <div class="memory-card glass-card">
          <div class="memory-media" data-open-lightbox="${idx}" role="button" tabindex="0" aria-label="${item.title} fotoğrafını büyüt">
            <img src="${item.image}" alt="${item.title}" loading="lazy" />
            <span class="memory-zoom-badge">Büyüt ⤢</span>
          </div>
          <div class="memory-body">
            <div class="memory-meta">
              <span>${item.date}</span>
              ${item.location ? `<span class="sep">•</span><span>${item.location}</span>` : ""}
            </div>
            <h3 class="memory-title">${item.title}</h3>
            <p class="memory-desc">${item.description}</p>
          </div>
        </div>
      </article>`
      )
      .join("");

    // İlk yüklemede animasyonlu açılsın, canlı güncellemede hemen görünür kalsın
    if (!listEl.dataset.bound) {
      listEl.querySelectorAll(".timeline-item").forEach((el) => el.classList.remove("visible"));
      listEl.dataset.bound = "1";

      const lbImg = document.getElementById("lightbox-img");
      const lbDate = document.getElementById("lightbox-date");
      const lbTitle = document.getElementById("lightbox-title");
      const lbCaption = document.getElementById("lightbox-caption");
      const prevBtn = document.getElementById("lightbox-prev");
      const nextBtn = document.getElementById("lightbox-next");
      const lbModal = document.getElementById("lightbox");

      const renderLightbox = (index) => {
        if (!items.length) return;
        activeIndex = (index + items.length) % items.length;
        const item = items[activeIndex];
        lbImg.src = item.image;
        lbImg.alt = item.title;
        lbDate.textContent = item.location ? `${item.date} · ${item.location}` : item.date;
        lbTitle.textContent = item.title;
        lbCaption.textContent = item.caption || item.description;
      };

      const openAt = (index) => {
        renderLightbox(index);
        window.BirthdayFX.openModal("lightbox");
      };

      listEl.addEventListener("click", (e) => {
        const media = e.target.closest("[data-open-lightbox]");
        if (media) openAt(Number(media.dataset.openLightbox));
      });

      listEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          const media = e.target.closest("[data-open-lightbox]");
          if (media) {
            e.preventDefault();
            openAt(Number(media.dataset.openLightbox));
          }
        }
      });

      prevBtn.addEventListener("click", () => renderLightbox(activeIndex - 1));
      nextBtn.addEventListener("click", () => renderLightbox(activeIndex + 1));

      document.addEventListener("keydown", (e) => {
        if (lbModal.hidden) return;
        if (e.key === "ArrowLeft") renderLightbox(activeIndex - 1);
        if (e.key === "ArrowRight") renderLightbox(activeIndex + 1);
      });

      let touchStartX = 0;
      lbModal.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      lbModal.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) renderLightbox(dx > 0 ? activeIndex - 1 : activeIndex + 1);
      }, { passive: true });
    }
  };
})();

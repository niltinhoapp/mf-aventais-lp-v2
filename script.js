// =====================
// CONFIGURAÇÃO WHATSAPP
// =====================
const PHONE = "5514996807881";
const BASE_MESSAGE =
  "Olá! Quero fazer um orçamento de aventais impermeáveis personalizados (atacado/varejo).";

function waLink(extraMessage) {
  const extra = (extraMessage || "").trim();
  const text = extra ? `${BASE_MESSAGE}\n\n${extra}` : BASE_MESSAGE;
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
}

function bindWhatsApp() {
  const els = document.querySelectorAll("[data-wa]");

  els.forEach((el) => {
    const attr = el.getAttribute("data-wa");
    const extra = attr === null ? "" : attr;

    el.setAttribute("href", waLink(extra));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");

    if (!el.getAttribute("aria-label")) {
      el.setAttribute("aria-label", "Chamar no WhatsApp para orçamento");
    }
  });
}

// =====================
// MODAL DE VÍDEO (OPCIONAL)
// =====================
function bindVideoModal() {
  const modal = document.getElementById("videoModal");
  const player = document.getElementById("videoPlayer");
  if (!modal || !player) return;

  const openModal = (src) => {
    if (!src) return;
    player.src = src;
    modal.classList.add("open");

    const p = player.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  };

  const closeModal = () => {
    try { player.pause(); } catch (e) {}
    player.removeAttribute("src");
    player.load();
    modal.classList.remove("open");
  };

  document.querySelectorAll("[data-video]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.dataset.video);
    });
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      closeModal();
    });
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });
}

// =====================
// CARROSSEL (PING-PONG) — FIX MOBILE
// - Sem scrollIntoView (evita puxar a página)
// - Auto-scroll pausa no toque e volta depois
// =====================
function bindCarousels() {
  document.querySelectorAll(".carousel").forEach((carousel) => {
    const items = Array.from(carousel.querySelectorAll(".carousel__item"));
    if (items.length < 2) return;

    let index = 0;
    let dir = 1;
    let timer = null;
    let resumeTimeout = null;
    let userInteracting = false;

    const itemWidth = () => carousel.clientWidth; // cada item = 100%

    const go = (i, smooth = true) => {
      const left = i * itemWidth();
      carousel.scrollTo({
        left,
        top: 0,
        behavior: smooth ? "smooth" : "auto",
      });
    };

    const tick = () => {
      if (userInteracting) return;

      if (index === items.length - 1) dir = -1;
      if (index === 0) dir = 1;

      index += dir;
      go(index, true);
    };

    const start = () => {
      stop();
      timer = setInterval(tick, 3200);
    };

    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    const pauseThenResume = () => {
      userInteracting = true;
      stop();

      if (resumeTimeout) clearTimeout(resumeTimeout);
      resumeTimeout = setTimeout(() => {
        userInteracting = false;
        start();
      }, 1800);
    };

    // mantém index alinhado se usuário arrastar manualmente
    const syncIndexFromScroll = () => {
      const w = itemWidth();
      if (!w) return;
      index = Math.round(carousel.scrollLeft / w);
    };

    // eventos de interação (sem brigar com o scroll da página)
    carousel.addEventListener("pointerdown", pauseThenResume, { passive: true });
    carousel.addEventListener("touchstart", pauseThenResume, { passive: true });
    carousel.addEventListener("wheel", pauseThenResume, { passive: true });

    carousel.addEventListener("scroll", () => {
      syncIndexFromScroll();
    }, { passive: true });

    // se redimensionar, realinha no item atual
    window.addEventListener("resize", () => {
      go(index, false);
    }, { passive: true });

    start();
  });
}

// =====================
// INIT
// =====================
document.addEventListener("DOMContentLoaded", () => {
  bindWhatsApp();
  bindVideoModal();
  bindCarousels();
})

// =====================
// CONFIGURAÇÃO WHATSAPP
// =====================
const PHONE = "5514996807881";
const BASE_MESSAGE =
  "Olá! Quero fazer um orçamento de aventais impermeáveis personalizados (atacado/varejo).";

// Monta o link do WhatsApp, com mensagem extra opcional
function waLink(extraMessage) {
  const extra = (extraMessage || "").trim();
  const text = extra ? `${BASE_MESSAGE}\n\n${extra}` : BASE_MESSAGE;
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
}

// Aplica WhatsApp em todos os CTAs
function bindWhatsApp() {
  const els = document.querySelectorAll("[data-wa]");

  els.forEach((el) => {
    // Se você quiser uma mensagem específica por botão:
    // <a data-wa="Quero o modelo com design traseiro">...</a>
    // ou <a data-wa>...</a> (usa só a BASE_MESSAGE)
    const attr = el.getAttribute("data-wa");
    const extra = attr === null ? "" : attr; // data-wa sem valor -> ""

    el.setAttribute("href", waLink(extra));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");

    // Acessibilidade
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

  // Se você não tiver modal no HTML, não faz nada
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

  // Abrir por botões com data-video="caminho.mp4"
  document.querySelectorAll("[data-video]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.dataset.video);
    });
  });

  // Fechar por botões com data-close
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      closeModal();
    });
  });

  // Fechar clicando no fundo
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Fechar com ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });
}
// =====================
// CARROSSEL (SWIPE + AUTO 3s)
// =====================
// =====================
// CARROSSEL (PING-PONG: 1,2,3,2,1...)
// =====================
function bindCarousels() {
  document.querySelectorAll(".carousel").forEach((carousel) => {
    const items = Array.from(carousel.querySelectorAll(".carousel__item"));
    if (items.length < 2) return;

    let index = 0;
    let dir = 1; // 1 = indo pra frente, -1 = voltando

    const go = (i) => {
      items[i].scrollIntoView({
        behavior: "smooth",
        inline: "start",
        block: "nearest",
      });
    };

    const tick = () => {
      // se chegou no fim, inverte direção
      if (index === items.length - 1) dir = -1;
      // se chegou no começo, inverte direção
      if (index === 0) dir = 1;

      index += dir;
      go(index);
    };

    let timer = setInterval(tick, 3000);

    // Pausa ao interagir (pra não brigar com swipe)
    const pause = () => clearInterval(timer);

    carousel.addEventListener("pointerdown", pause, { passive: true });
    carousel.addEventListener("touchstart", pause, { passive: true });
    carousel.addEventListener("wheel", pause, { passive: true });
  });
}



// =====================
// INIT
// =====================
document.addEventListener("DOMContentLoaded", () => {
  bindWhatsApp();
  bindVideoModal();
   bindCarousels(); 
});

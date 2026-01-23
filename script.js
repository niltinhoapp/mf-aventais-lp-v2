// =====================
// CONFIGURAÇÃO WHATSAPP
// =====================
const PHONE = "5517981167666";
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
// INIT
// =====================
document.addEventListener("DOMContentLoaded", () => {
  bindWhatsApp();
  bindVideoModal();
});

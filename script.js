// =====================
// CONFIGURAÇÃO WHATSAPP
// =====================
const PHONE = "5517981167666";
const MESSAGE =
  "Olá! Quero fazer um orçamento de aventais impermeáveis personalizados (atacado/varejo).";

// monta o link do WhatsApp
function waLink(extraMessage = "") {
  const text = extraMessage ? `${MESSAGE}\n\n${extraMessage}` : MESSAGE;
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
}

// aplica WhatsApp em todos os CTAs (seguro mesmo se o script carregar antes do HTML)
function bindWhatsApp() {
  document.querySelectorAll("[data-wa]").forEach((el) => {
    // se quiser mensagens diferentes por botão, use: data-wa="quero o modelo X"
    const extra = el.getAttribute("data-wa") || "";
    el.setAttribute("href", waLink(extra));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
    // acessibilidade
    if (!el.getAttribute("aria-label")) {
      el.setAttribute("aria-label", "Chamar no WhatsApp para orçamento");
    }
  });
}

// =====================
// MODAL DE VÍDEO (opcional / robusto)
// =====================
function bindVideoModal() {
  const modal = document.getElementById("videoModal");
  const player = document.getElementById("videoPlayer");

  // se você não tiver modal no HTML, não quebra nada
  if (!modal || !player) return;

  const openModal = (src) => {
    if (!src) return;
    player.src = src;
    modal.classList.add("open");

    // tenta tocar (pode falhar por bloqueio do navegador, ok)
    const p = player.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  };

  const closeModal = () => {
    try { player.pause(); } catch(e) {}
    player.removeAttribute("src");
    player.load();
    modal.classList.remove("open");
  };

  // abrir
  document.querySelectorAll("[data-video]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.dataset.video);
    });
  });

  // fechar (botões)
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      closeModal();
    });
  });

  // fechar clicando fora (overlay)
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // fechar com ESC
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

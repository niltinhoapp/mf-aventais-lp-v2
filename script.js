// =====================
// MF Beauty Accessories — script.js (PRO - REWRITE COMPLETO)
// WhatsApp + Modal + Carrossel (estável / rastreável)
//
// Suporta:
// 1) data-wa="texto"
// 2) data-wa='{"cta":"...","extra":"...","askGuide":true}'
// 3) data-wa + data-wa-cta="..." + data-wa-extra="..." + data-wa-askguide="true"
// =====================

// ===== WHATSAPP CONFIG =====
const PHONE = "5514996807881";

const BASE_MESSAGE =
  "Olá! Quero um orçamento de aventais impermeáveis personalizados.";

// Campos que mais travam compra (guia o lead e reduz ida-e-volta)
const WA_GUIDE =
  "Para agilizar, me diga:\n" +
  "1) Segmento (salão / clínica / café / cozinha / eventos)\n" +
  "2) Quantidade (varejo ou atacado)\n" +
  "3) Modelo/cor\n" +
  "4) Tipo de personalização (bordado ou estampa)\n" +
  "5) Cidade/UF\n" +
  "6) Sua logo (PNG/JPG/PDF)";

// =====================
// URL / UTM HELPERS
// =====================
function getParam(name) {
  try {
    const url = new URL(window.location.href);
    return url.searchParams.get(name) || "";
  } catch {
    return "";
  }
}

function getUTM() {
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  const utm = {};
  keys.forEach((k) => {
    const v = getParam(k);
    if (v) utm[k] = v;
  });
  return utm;
}

function formatUTM(utm) {
  const entries = Object.entries(utm);
  if (!entries.length) return "";
  return (
    "\n\n📌 Origem (UTM):\n" +
    entries.map(([k, v]) => `${k.replace("utm_", "")}: ${v}`).join("\n")
  );
}

// =====================
// GENERAL HELPERS
// =====================
function toBool(v) {
  if (v === true) return true;
  if (v === false) return false;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "true" || s === "1" || s === "yes" || s === "on";
}

function safeText(s) {
  return String(s ?? "").trim();
}

function compactText(s, max = 60) {
  return safeText(s).replace(/\s+/g, " ").slice(0, max);
}

function waLink(message) {
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
}

// =====================
// data-wa PARSING
// =====================
// Aceita:
// - null / "" -> vazio
// - "texto simples" -> extra
// - JSON {"extra":"...","cta":"...","askGuide":true}
function parseDataWa(raw) {
  if (raw === null || raw === undefined) return { extra: "", askGuide: false, cta: "" };

  const trimmed = String(raw).trim();
  if (!trimmed) return { extra: "", askGuide: false, cta: "" };

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const obj = JSON.parse(trimmed);
      return {
        extra: safeText(obj.extra),
        cta: safeText(obj.cta),
        askGuide: toBool(obj.askGuide), // FIX: não usar Boolean("false")
      };
    } catch {
      // fallback: trata como texto
      return { extra: trimmed, askGuide: false, cta: "" };
    }
  }

  return { extra: trimmed, askGuide: false, cta: "" };
}

// Lê atributos separados:
// data-wa-cta, data-wa-extra, data-wa-askguide
function readAttrConfig(el) {
  const ctaAttr = safeText(el.getAttribute("data-wa-cta"));
  const extraAttr = safeText(el.getAttribute("data-wa-extra"));
  const askGuideAttr = el.getAttribute("data-wa-askguide"); // null/valor
  return {
    cta: ctaAttr,
    extra: extraAttr,
    askGuide: askGuideAttr === null ? false : toBool(askGuideAttr),
  };
}

// =====================
// MESSAGE BUILD
// =====================
function buildWaMessage({ extra, askGuide, cta, btnId }) {
  const utm = getUTM();

  const page = `${document.title}\n${window.location.origin}${window.location.pathname}`;
  const parts = [];

  parts.push(BASE_MESSAGE);

  if (cta) parts.push(`\n✅ Interesse: ${cta}`);
  if (btnId) parts.push(`\n🔎 Botão: ${btnId}`);
  if (extra) parts.push(`\n${extra}`);

  if (askGuide) parts.push(`\n\n${WA_GUIDE}`);

  parts.push(`\n\n🧾 Página:\n${page}`);
  parts.push(formatUTM(utm));

  return parts.join("");
}

// Cria um ID estável por botão (se não tiver data-wa-id)
function resolveButtonId(el, ctaFallback) {
  const explicit = safeText(el.getAttribute("data-wa-id"));
  if (explicit) return explicit;

  // tenta pelo cta, senão pelo texto
  const base = compactText(ctaFallback || el.textContent || "botao", 40)
    .toLowerCase()
    .replace(/[^\w]+/g, "-")
    .replace(/^-+|-+$/g, "");

  // índice no DOM para evitar duplicado
  const all = Array.from(document.querySelectorAll("[data-wa]"));
  const idx = all.indexOf(el);
  return `${base || "botao"}-${idx >= 0 ? idx + 1 : "x"}`;
}

// =====================
// WHATSAPP BIND
// =====================
function bindWhatsApp() {
  const els = document.querySelectorAll("[data-wa]");
  if (!els.length) return;

  els.forEach((el) => {
    // 1) Config via data-wa (texto/JSON)
    const raw = el.getAttribute("data-wa");
    const parsed = parseDataWa(raw);

    // 2) Config via attrs separados
    const attrs = readAttrConfig(el);

    // 3) fallback CTA pelo texto do botão
    const fallbackCTA = compactText(el.textContent, 60);

    // 4) prioridade:
    // cta: JSON > attrs > texto
    // extra: JSON > attrs
    // askGuide: JSON > attrs
    const cta = parsed.cta || attrs.cta || fallbackCTA;
    const extra = parsed.extra || attrs.extra || "";
    const askGuide = (parsed.askGuide !== false ? parsed.askGuide : false) || attrs.askGuide || false;

    const btnId = resolveButtonId(el, cta);

    const message = buildWaMessage({ extra, askGuide, cta, btnId });
    const url = waLink(message);

    const tag = (el.tagName || "").toLowerCase();

    if (tag === "a") {
      el.setAttribute("href", url);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      // caso seja button/div etc.
      el.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          window.open(url, "_blank", "noopener,noreferrer");
        },
        { passive: false }
      );

      // Acessibilidade teclado
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          window.open(url, "_blank", "noopener,noreferrer");
        }
      });

      el.setAttribute("role", el.getAttribute("role") || "button");
      el.setAttribute("tabindex", el.getAttribute("tabindex") || "0");
    }

    if (!el.getAttribute("aria-label")) {
      el.setAttribute("aria-label", "Chamar no WhatsApp para orçamento");
    }

    // Tracking básico (troque por gtag/fbq se usar)
    el.addEventListener(
      "click",
      () => {
        console.log("[WA CLICK]", { btnId, cta, extra, askGuide });
      },
      { passive: true }
    );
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
    try {
      player.pause();
    } catch {}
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
// CARROSSEL (PING-PONG) — PRO
// - Sem scrollIntoView
// - Pausa ao interagir e ao trocar aba
// - Evita loop no evento scroll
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
    let isAutoScrolling = false;

    const itemWidth = () => carousel.clientWidth || 1;

    const go = (i, smooth = true) => {
      isAutoScrolling = true;

      const left = i * itemWidth();
      carousel.scrollTo({
        left,
        top: 0,
        behavior: smooth ? "smooth" : "auto",
      });

      window.clearTimeout(go._t);
      go._t = window.setTimeout(() => {
        isAutoScrolling = false;
      }, smooth ? 450 : 50);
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
      timer = window.setInterval(tick, 3200);
    };

    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = null;
    };

    const pauseThenResume = () => {
      userInteracting = true;
      stop();

      if (resumeTimeout) window.clearTimeout(resumeTimeout);
      resumeTimeout = window.setTimeout(() => {
        userInteracting = false;
        start();
      }, 1800);
    };

    const syncIndexFromScroll = () => {
      if (isAutoScrolling) return;
      const w = itemWidth();
      index = Math.round(carousel.scrollLeft / w);
    };

    // Interação
    carousel.addEventListener("pointerdown", pauseThenResume, { passive: true });
    carousel.addEventListener("wheel", pauseThenResume, { passive: true });
    carousel.addEventListener("scroll", syncIndexFromScroll, { passive: true });

    // Resize realinha
    window.addEventListener(
      "resize",
      () => {
        go(index, false);
      },
      { passive: true }
    );

    // Pausa quando sai da aba
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) stop();
        else start();
      },
      { passive: true }
    );

    // Start
    go(0, false);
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
});

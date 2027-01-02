"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor próprio da Wandora, montado no layout raiz (todas as rotas).
 *
 * Seta ácido com contorno de tinta e halo de papel — legível sobre fundo
 * claro, escuro e ácido. Em elementos clicáveis vira um selo circular "W";
 * em campos de texto vira um cursor de texto. Acompanha o ponteiro direto
 * (sem atraso), nunca some e fica acima de qualquer overlay.
 *
 * O cursor nativo só é escondido depois que o JS ativa o cursor customizado
 * (classe `wandora-cursor-active` no <html>). Sem JS, o cursor nativo continua.
 * Em telas touch/coarse o cursor customizado não é ativado.
 */
export function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const html = document.documentElement;
    let active = false;
    let raf = 0;
    let lastX = -100;
    let lastY = -100;

    const INTERACTIVE_SELECTOR = [
      "a",
      "button",
      "input",
      "textarea",
      "select",
      "label",
      "summary",
      "[role='button']",
      "[role='link']",
      "[role='checkbox']",
      "[role='radio']",
      "[role='tab']",
      "[role='menuitem']",
      "[tabindex]:not([tabindex='-1'])",
    ].join(",");

    const TEXT_SELECTOR = [
      "input:not([type='button']):not([type='submit']):not([type='checkbox']):not([type='radio']):not([type='range']):not([type='hidden'])",
      "textarea",
      "[contenteditable='true']",
    ].join(",");

    const setState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        root.classList.remove("is-interactive", "is-text");
        return;
      }
      const isText = Boolean(target.closest(TEXT_SELECTOR));
      const isInteractive = Boolean(target.closest(INTERACTIVE_SELECTOR));
      root.classList.toggle("is-text", isText);
      root.classList.toggle("is-interactive", isInteractive);
    };

    const render = () => {
      raf = 0;
      root.style.transform = `translate3d(${lastX}px, ${lastY}px, 0)`;
    };

    const onMove = (event: PointerEvent | MouseEvent) => {
      if (!active) {
        active = true;
        html.classList.add("wandora-cursor-active");
        root.classList.add("is-visible");
      }
      // PointerEvent tem clientX/Y; MouseEvent também.
      lastX = event.clientX;
      lastY = event.clientY;
      setState(event.target);
      if (!raf) raf = window.requestAnimationFrame(render);
    };

    const onOver = (event: PointerEvent | MouseEvent) => {
      setState(event.target);
    };

    const onDown = () => root.classList.add("is-down");
    const onUp = () => root.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("blur", onUp);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", onUp);
      if (raf) window.cancelAnimationFrame(raf);
      html.classList.remove("wandora-cursor-active");
      root.classList.remove("is-visible", "is-interactive", "is-text", "is-down");
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="wandora-cursor"
      data-wandora-cursor
      aria-hidden="true"
    >
      <svg
        className="wandora-cursor__arrow"
        width="34"
        height="34"
        viewBox="0 0 34 34"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M4 4 L4 28 L10.6 21.8 L14.3 30 L18.7 28.1 L15 20.2 L24 20 Z"
          fill="#d2e823"
          stroke="#f8f4e8"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M4 4 L4 28 L10.6 21.8 L14.3 30 L18.7 28.1 L15 20.2 L24 20 Z"
          fill="#d2e823"
          stroke="#09090b"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
      <span className="wandora-cursor__ring">
        <span className="wandora-cursor__w">W</span>
        <span className="wandora-cursor__ibeam" />
      </span>
    </div>
  );
}

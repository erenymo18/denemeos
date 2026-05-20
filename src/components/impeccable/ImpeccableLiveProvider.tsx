"use client";

import { useEffect, useRef } from "react";

const LIVE_SERVER = "http://localhost:8400";
const SCRIPT_SRC = `${LIVE_SERVER}/live.js`;
const SCRIPT_ATTR = "data-aios-impeccable";

const HIDE_ALL_LIVE_UI_STYLE = `
  #impeccable-live-global-bar,
  #impeccable-live-bar,
  #impeccable-live-picker,
  #impeccable-live-params-panel,
  #impeccable-live-design-host { display: none !important; }
`;

declare global {
  interface Window {
    __AIOS_LIVE__: {
      pick: () => void;
      detect: () => void;
      exit: () => void;
      isPickActive: () => boolean;
      getCurrentElement: () => Record<string, unknown> | null;
      onElementSelected: (callback: (el: Record<string, unknown>) => void) => () => void;
    };
  }
}

export function ImpeccableLiveProvider() {
  const styleRef = useRef<HTMLStyleElement | null>(null);

  useEffect(() => {
    if (document.querySelector(`script[${SCRIPT_ATTR}]`)) {
      activateBridge();
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.setAttribute(SCRIPT_ATTR, "1");

    script.onload = () => {
      document.body.setAttribute("data-impeccable-active", "true");
      injectHideStyle();
      activateBridge();
    };

    script.onerror = () => {
      script.remove();
    };

    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    return () => {
      styleRef.current?.remove();
      document.querySelector(`script[${SCRIPT_ATTR}]`)?.remove();
    };
  }, []);

  function injectHideStyle() {
    if (styleRef.current) return;
    const style = document.createElement("style");
    style.setAttribute("data-aios-impeccable-style", "1");
    style.textContent = HIDE_ALL_LIVE_UI_STYLE;
    document.head.appendChild(style);
    styleRef.current = style;
  }

  function activateBridge() {
    window.__AIOS_LIVE__ = {
      pick: () => {
        const btn = document.getElementById("impeccable-live-pick-toggle");
        btn?.click();
      },
      detect: () => {
        const btn = document.getElementById("impeccable-live-detect-toggle");
        btn?.click();
      },
      exit: () => {
        try { window.dispatchEvent(new CustomEvent("impeccable:exit")); } catch { /* ignore */ }
        const exitBtn = document.querySelector<HTMLButtonElement>(
          '#impeccable-live-global-bar-inner button[title="Exit live mode"]'
        );
        exitBtn?.click();
      },
      isPickActive: () => {
        const btn = document.getElementById("impeccable-live-pick-toggle");
        return btn?.getAttribute("data-active") === "true";
      },
      getCurrentElement: () => {
        return (window as any).__impeccable_last_picked_element || null;
      },
      onElementSelected: (callback: (el: Record<string, unknown>) => void) => {
        const bar = document.getElementById("impeccable-live-bar");
        if (!bar) return () => {};
        const observer = new MutationObserver(() => {
          const el = (window as any).__AIOS_LIVE__?.getCurrentElement?.();
          if (el) callback(el);
        });
        observer.observe(bar, { childList: true, subtree: true, characterData: true });
        return () => observer.disconnect();
      },
    };
  }

  return null;
}

"use client";

import { useEffect, useRef, useCallback } from "react";

const LIVE_SERVER = "http://127.0.0.1:8400";
const SCRIPT_SRC = `${LIVE_SERVER}/live.js`;
const SCRIPT_ATTR = "data-aios-impeccable";

/** CSS injected to hide all live.js UI surfaces while keeping the picker ring/tooltip */
const HIDE_CSS = `
  /* #impeccable-live-global-bar,
  #impeccable-live-bar,
  #impeccable-live-picker,
  #impeccable-live-params-panel,
  #impeccable-live-design-host {
    display: none !important;
  } */
`;

declare global {
  interface Window {
    __AIOS_LIVE__: {
      isReady: () => boolean;
      pick: () => void;
      exit: () => void;
      onElementSelected: (cb: (el: SelectedElementData) => void) => () => void;
      getCurrentElement: () => SelectedElementData | null;
    };
  }
}

export interface SelectedElementData {
  outerHTML: string;
  selector: string;
  tag: string;
  classes: string[];
  id: string;
  label: string;
}

export function ImpeccableLiveProvider() {
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const styleRef = useRef<HTMLStyleElement | null>(null);
  const currentElementRef = useRef<SelectedElementData | null>(null);
  const listenersRef = useRef<Set<(el: SelectedElementData) => void>>(new Set());

  useEffect(() => {
    // Inject hide CSS
    if (!document.querySelector("style[data-aios-impeccable-css]")) {
      const style = document.createElement("style");
      style.setAttribute("data-aios-impeccable-css", "1");
      style.textContent = HIDE_CSS;
      document.head.appendChild(style);
      styleRef.current = style;
    }

    // Inject live.js script
    if (!document.querySelector(`script[${SCRIPT_ATTR}]`)) {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.setAttribute(SCRIPT_ATTR, "1");
      script.async = true;
      document.body.appendChild(script);
      scriptRef.current = script;
    }

    // Expose the bridge API
    window.__AIOS_LIVE__ = {
      isReady: () => !!document.querySelector(`script[${SCRIPT_ATTR}]`),

      pick: () => {
        // Programmatically trigger live.js pick toggle
        const btn = document.querySelector<HTMLButtonElement>(
          "#impeccable-live-pick-toggle, button[data-impeccable-pick]"
        );
        if (btn) {
          btn.click();
          return;
        }
        // Fallback: dispatch a custom event live.js may listen to
        try {
          window.dispatchEvent(new CustomEvent("impeccable:pick"));
        } catch {}
      },

      exit: () => {
        try {
          window.dispatchEvent(new CustomEvent("impeccable:exit"));
        } catch {}
        const exitBtn = document.querySelector<HTMLButtonElement>(
          '#impeccable-live-global-bar button[title="Exit live mode"], #impeccable-live-bar button[title="Exit live mode"]'
        );
        exitBtn?.click();
      },

      onElementSelected: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },

      getCurrentElement: () => currentElementRef.current,
    };

    /**
     * Watch for live.js element-selected signals.
     * live.js writes the selected element into #impeccable-live-bar's data or
     * emits a custom event. We watch both channels.
     */
    const handleElementSelected = (e: Event) => {
      const detail = (e as CustomEvent).detail as Partial<SelectedElementData> | undefined;
      if (!detail) return;
      const el: SelectedElementData = {
        outerHTML: detail.outerHTML ?? "",
        selector: detail.selector ?? "",
        tag: detail.tag ?? "",
        classes: detail.classes ?? [],
        id: detail.id ?? "",
        label: detail.label ?? detail.tag ?? "element",
      };
      currentElementRef.current = el;
      listenersRef.current.forEach((cb) => cb(el));
    };

    window.addEventListener("impeccable:element-selected", handleElementSelected);

    /**
     * MutationObserver fallback: watch the live bar text for element labels.
     * live.js renders the selected element's tag+classes into its bar.
     */
    const observer = new MutationObserver(() => {
      const bar =
        document.getElementById("impeccable-live-bar") ||
        document.getElementById("impeccable-live-global-bar");
      if (!bar) return;
      const labelEl = bar.querySelector<HTMLElement>(
        "[data-element-label], .impeccable-element-label, [data-tag]"
      );
      if (!labelEl) return;
      const tag = labelEl.dataset.tag ?? labelEl.textContent?.split(".")[0] ?? "div";
      const classStr = labelEl.dataset.classes ?? "";
      const classes = classStr ? classStr.split(" ").filter(Boolean) : [];
      const id = labelEl.dataset.id ?? "";
      const el: SelectedElementData = {
        outerHTML: labelEl.dataset.outerhtml ?? "",
        selector: labelEl.dataset.selector ?? tag,
        tag,
        classes,
        id,
        label: `${tag}${id ? `#${id}` : ""}${classes.map((c) => `.${c}`).join("")}`,
      };
      if (el.tag !== currentElementRef.current?.tag ||
          el.selector !== currentElementRef.current?.selector) {
        currentElementRef.current = el;
        listenersRef.current.forEach((cb) => cb(el));
      }
    });

    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    return () => {
      window.removeEventListener("impeccable:element-selected", handleElementSelected);
      observer.disconnect();
      scriptRef.current?.remove();
      styleRef.current?.remove();
    };
  }, []);

  return null;
}

export function useImpeccableLive() {
  const isReady = useCallback(() => {
    return !!document.querySelector(`script[${SCRIPT_ATTR}]`);
  }, []);

  const pick = useCallback(() => {
    window.__AIOS_LIVE__?.pick();
  }, []);

  const exit = useCallback(() => {
    window.__AIOS_LIVE__?.exit();
  }, []);

  const onElementSelected = useCallback(
    (cb: (el: SelectedElementData) => void) => {
      return window.__AIOS_LIVE__?.onElementSelected(cb) ?? (() => {});
    },
    []
  );

  const getCurrentElement = useCallback(() => {
    return window.__AIOS_LIVE__?.getCurrentElement() ?? null;
  }, []);

  return { isReady, pick, exit, onElementSelected, getCurrentElement };
}

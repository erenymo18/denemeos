"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Paintbrush, Crosshair, X, Loader2, Check } from "lucide-react";
import { useSettingsStore } from "@/store/settings-store";
import { useImpeccableSession } from "./useImpeccableSession";

export function ImpeccablePanel() {
  const panelOpen = useSettingsStore((s) => s.impeccable.panelOpen);
  const setImpeccable = useSettingsStore((s) => s.setImpeccable);
  const profile = useSettingsStore((s) => s.impeccable.profile);

  const {
    pickMode,
    selectedElement,
    prompt,
    generating,
    generatedText,
    variants,
    activeVariant,
    error,
    agents,
    setPrompt,
    setActiveVariant,
    handlePick,
    handleGenerate,
    handleAccept,
    handleSetAgent,
  } = useImpeccableSession();

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && panelOpen) {
        setImpeccable({ panelOpen: false });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen, setImpeccable]);

  return (
    <AnimatePresence>
      {panelOpen && (
        <div style={{
          position: "fixed",
          bottom: 80,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 950,
          pointerEvents: "none",
        }}>
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: 420,
              maxHeight: "70vh",
              background: "rgba(11, 11, 18, 0.92)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "var(--radius-xl)",
              boxShadow: "0 16px 48px rgba(0, 0, 0, 0.5)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              pointerEvents: "auto",
            }}
          >
          {/* Header */}
          <div style={{
            padding: "12px 16px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}>
            <Paintbrush size={14} style={{ color: "var(--accent-start)" }} />
            <span style={{
              flex: 1,
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "var(--text-primary)",
            }}>
              Impeccable
            </span>

            {/* Agent selector */}
            <select
              value={profile}
              onChange={(e) => handleSetAgent(e.target.value)}
              style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: 6,
                padding: "2px 6px",
                fontSize: 11,
                color: "var(--text-secondary)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {agents.map((a) => (
                <option key={a.id} value={a.id} disabled={!a.available}>
                  {a.name}{a.available ? "" : " (not installed)"}
                </option>
              ))}
            </select>

            <button
              onClick={() => setImpeccable({ panelOpen: false })}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-tertiary)",
                cursor: "pointer",
                padding: 4,
                borderRadius: 4,
              }}
            >
              <X size={14} />
            </button>
          </div>

          {/* Body */}
          <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
            {/* Pick row */}
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <button
                onClick={handlePick}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: "var(--radius-full)",
                  border: "1px solid",
                  borderColor: pickMode ? "rgba(120, 102, 255, 0.5)" : "rgba(255, 255, 255, 0.08)",
                  background: pickMode ? "rgba(120, 102, 255, 0.15)" : "rgba(255, 255, 255, 0.04)",
                  color: pickMode ? "#c4b5fd" : "var(--text-secondary)",
                  cursor: "pointer",
                  fontSize: 12,
                  fontFamily: "var(--font-mono)",
                }}
              >
                <Crosshair size={12} />
                {pickMode ? "Pick active" : "Pick element"}
              </button>

              {selectedElement && (
                <span style={{
                  flex: 1,
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-tertiary)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  alignSelf: "center",
                }}>
                  {selectedElement.label}
                </span>
              )}
            </div>

            {/* Prompt */}
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the change..."
              rows={3}
              style={{
                width: "100%",
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "var(--radius-md)",
                padding: "8px 12px",
                fontSize: 13,
                color: "var(--text-primary)",
                fontFamily: "var(--font-sans)",
                resize: "vertical",
                outline: "none",
                boxSizing: "border-box",
              }}
            />

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={generating || !prompt.trim() || !selectedElement}
              style={{
                marginTop: 8,
                width: "100%",
                padding: "8px 16px",
                borderRadius: "var(--radius-full)",
                border: "none",
                background: (generating || !prompt.trim() || !selectedElement)
                  ? "rgba(255, 255, 255, 0.06)"
                  : "var(--accent-gradient)",
                color: (generating || !prompt.trim() || !selectedElement)
                  ? "var(--text-tertiary)"
                  : "white",
                cursor: (generating || !prompt.trim() || !selectedElement) ? "not-allowed" : "pointer",
                fontSize: 13,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              {generating ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : null}
              {generating ? "Generating..." : "Generate"}
            </button>

            {/* Error */}
            {error && (
              <div style={{
                marginTop: 8,
                padding: "6px 10px",
                borderRadius: "var(--radius-md)",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                fontSize: 12,
                color: "var(--status-error)",
              }}>
                {error}
              </div>
            )}

            {/* Live output */}
            {generatedText && (
              <div style={{
                marginTop: 12,
                padding: 12,
                background: "rgba(0, 0, 0, 0.3)",
                borderRadius: "var(--radius-md)",
                fontSize: 12,
                fontFamily: "var(--font-mono)",
                color: "var(--text-secondary)",
                maxHeight: 200,
                overflow: "auto",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}>
                {generatedText}
              </div>
            )}

            {/* Variant tabs */}
            {variants.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
                  {variants.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveVariant(i)}
                      style={{
                        flex: 1,
                        padding: "6px 0",
                        borderRadius: "var(--radius-md)",
                        border: "1px solid",
                        borderColor: i === activeVariant ? "var(--accent-start)" : "rgba(255, 255, 255, 0.08)",
                        background: i === activeVariant ? "rgba(108, 92, 231, 0.15)" : "transparent",
                        color: i === activeVariant ? "var(--accent-start)" : "var(--text-tertiary)",
                        cursor: "pointer",
                        fontSize: 11,
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      Variant {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleAccept}
                  style={{
                    width: "100%",
                    padding: "8px 16px",
                    borderRadius: "var(--radius-full)",
                    border: "none",
                    background: "rgba(16, 185, 129, 0.15)",
                    color: "var(--status-success)",
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <Check size={14} />
                  Accept Variant
                </button>
              </div>
            )}
          </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function NoiseOverlay() {
  return (
    <>
      <svg
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          opacity: 0.035,
          mixBlendMode: "overlay",
          zIndex: 998,
        }}
      >
        <filter id="aios-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#aios-noise)" />
      </svg>

      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          border: "1px solid rgba(255,255,255,0.04)",
          zIndex: 999,
        }}
      >
        {(["tl","tr","bl","br"] as const).map((corner) => {
          const base: React.CSSProperties = { position: "absolute", width: 18, height: 18, opacity: 0.45 };
          const c: React.CSSProperties = (() => {
            if (corner === "tl") return { top: 10, left: 10, borderTop: "1px solid var(--accent-end)", borderLeft: "1px solid var(--accent-end)" };
            if (corner === "tr") return { top: 10, right: 10, borderTop: "1px solid var(--accent-end)", borderRight: "1px solid var(--accent-end)" };
            if (corner === "bl") return { bottom: 10, left: 10, borderBottom: "1px solid var(--accent-end)", borderLeft: "1px solid var(--accent-end)" };
            return { bottom: 10, right: 10, borderBottom: "1px solid var(--accent-end)", borderRight: "1px solid var(--accent-end)" };
          })();
          return <div key={corner} style={{ ...base, ...c }} />;
        })}

        <div style={{ position: "absolute", top: 14, left: 40, fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.12em" }}>
          AIOS // FRAME_A
        </div>
        <div style={{ position: "absolute", bottom: 14, right: 40, fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.12em" }}>
          KERNEL_v0.1_SHELL
        </div>
      </div>
    </>
  );
}

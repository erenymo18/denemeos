"use client";

import {
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useGenesisStore,
  type NodeData,
  type NodePriority,
  type NodeStatus,
  type PlanMeta,
  type QATurn,
  type OrphanItem,
  type AgentSlot,
} from "@/store/genesis-store";
import { seedAIOSPlan } from "@/lib/genesis-seed";
import { Sparkles } from "lucide-react";
import { useDockContextStore } from "@/store/dock-context-store";

// ── Design tokens ────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<
  NodeStatus,
  { border: string; glow: string; text: string }
> = {
  pending:    { border: "#F59E0B", glow: "rgba(245,158,11,0.25)",   text: "#FCD34D" },
  discussing: { border: "#A78BFA", glow: "rgba(167,139,250,0.25)", text: "#C4B5FD" },
  expanding:  { border: "#22D3EE", glow: "rgba(34,211,238,0.28)",  text: "#67E8F9" },
  planned:    { border: "#34D399", glow: "rgba(52,211,153,0.25)",   text: "#6EE7B7" },
};

const PRIORITY_COLORS: Record<NodePriority, string> = {
  p1: "#F87171",
  p2: "#FCD34D",
  p3: "#7AA2F2",
  none: "#4A5568",
};

const NODE_WIDTHS  = [360, 240, 175, 135, 110] as const;
const NODE_FONTS   = [14,  12,  11,  10,  9]   as const;
const NODE_PADDING = ["14px 16px", "11px 13px", "9px 11px", "7px 9px", "6px 8px"] as const;

// ── BackgroundLayer ──────────────────────────────────────────────────────────

function BackgroundLayer() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 0,
      }}
    >
      {/* Void base */}
      <div style={{ position: "absolute", inset: 0, background: "#04040A" }} />
      {/* Scanlines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.012) 2px,rgba(255,255,255,0.012) 4px)",
        }}
      />
      {/* Purple blob — top left */}
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: "-10%",
          width: "60vw",
          height: "60vw",
          background:
            "radial-gradient(circle,rgba(139,92,246,0.07) 0%,transparent 70%)",
          filter: "blur(80px)",
        }}
      />
      {/* Cyan blob — bottom right */}
      <div
        style={{
          position: "absolute",
          bottom: "-20%",
          right: "-10%",
          width: "50vw",
          height: "50vw",
          background:
            "radial-gradient(circle,rgba(34,211,238,0.05) 0%,transparent 70%)",
          filter: "blur(80px)",
        }}
      />
    </div>
  );
}

// ── EmptyState ───────────────────────────────────────────────────────────────

function EmptyState({ onCreate, onLoadAIOS }: { onCreate: (title: string) => void; onLoadAIOS: () => void }) {
  const [title, setTitle] = useState("AIOS Master Plan");
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        overflow: "hidden",
      }}
    >
      <BackgroundLayer />

      <motion.div
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{
          fontSize: 52,
          color: "#B478FF",
          filter: "drop-shadow(0 0 24px rgba(180,120,255,0.6))",
          zIndex: 1,
        }}
      >
        ✦
      </motion.div>

      <div
        style={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: 11,
          fontWeight: 700,
          color: "#4A5568",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          zIndex: 1,
        }}
      >
        Genesis — Fractal Planning Loom
      </div>

      <div style={{ display: "flex", gap: 8, zIndex: 1 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && title.trim()) onCreate(title.trim());
          }}
          placeholder="Plan başlığı..."
          style={{
            padding: "11px 16px",
            background: "rgba(17,17,25,0.85)",
            border: "1px solid rgba(180,120,255,0.25)",
            borderRadius: 12,
            color: "#E2E8F0",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 13,
            width: 280,
            outline: "none",
            backdropFilter: "blur(12px)",
          }}
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => title.trim() && onCreate(title.trim())}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "11px 20px",
            background: "linear-gradient(135deg,#B478FF,#7C3AED)",
            border: "none",
            borderRadius: 12,
            color: "#F1F5F9",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.05em",
            boxShadow: "0 0 20px rgba(180,120,255,0.35)",
          }}
        >
          Oluştur →
        </motion.button>
      </div>

      {/* AIOS harita yükleyici */}
      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        whileHover={{ scale: 1.03, borderColor: "rgba(180,120,255,0.6)" }}
        whileTap={{ scale: 0.97 }}
        onClick={onLoadAIOS}
        style={{
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 24px",
          background: "rgba(180,120,255,0.08)",
          border: "1px solid rgba(180,120,255,0.28)",
          borderRadius: 14,
          color: "#C4B5FD",
          fontFamily: "JetBrains Mono, monospace",
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
          letterSpacing: "0.06em",
          backdropFilter: "blur(12px)",
        }}
      >
        ✦ AIOS Proje Haritasını Yükle
        <span style={{ fontSize: 9, opacity: 0.6, color: "#8B9AB3" }}>
          6 modül · ertelenen işler · orphanlar
        </span>
      </motion.button>
    </div>
  );
}

// ── NodePopover ──────────────────────────────────────────────────────────────

function NodePopover({
  node,
  chat,
  onExpand,
  onClose,
}: {
  node: NodeData;
  chat: QATurn[];
  onExpand: () => void;
  onClose: () => void;
}) {
  const sc = STATUS_COLORS[node.status];
  const recent = chat.slice(-4);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      className="no-zoom"
      style={{
        marginTop: 12,
        width: 310,
        maxHeight: 280,
        background: "rgba(8,8,16,0.96)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: `1px solid ${sc.border}55`,
        borderRadius: 16,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        boxShadow: `0 8px 36px rgba(0,0,0,0.65),0 0 24px ${sc.glow}`,
        zIndex: 200,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: "transparent",
          border: "none",
          color: "#4A5568",
          cursor: "pointer",
          fontSize: 13,
          lineHeight: 1,
        }}
      >
        ✕
      </button>

      {node.body && (
        <div
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 11,
            color: "#8892A6",
            lineHeight: 1.5,
            borderLeft: `2px solid ${sc.border}`,
            paddingLeft: 8,
          }}
        >
          {node.body}
        </div>
      )}

      {recent.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 5,
            overflowY: "auto",
            maxHeight: 130,
          }}
        >
          {recent.map((t) => (
            <div
              key={t.id}
              style={{
                fontSize: 10,
                fontFamily: "JetBrains Mono, monospace",
                color:
                  t.sender === "user"
                    ? "#67E8F9"
                    : t.sender === "ai"
                    ? "#C4B5FD"
                    : "#6B7280",
                lineHeight: 1.4,
              }}
            >
              <span style={{ opacity: 0.55 }}>
                {t.sender === "user" ? "YOU" : t.sender === "ai" ? "AI" : "SYS"}›
              </span>{" "}
              {t.text}
            </div>
          ))}
        </div>
      )}

      {!recent.length && !node.body && (
        <div
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 10,
            color: "#4A5568",
            fontStyle: "italic",
          }}
        >
          Henüz konuşma yok.
        </div>
      )}

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onExpand}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          padding: "8px 14px",
          background:
            "linear-gradient(135deg,rgba(180,120,255,0.2),rgba(34,211,238,0.1))",
          border: "1px solid rgba(180,120,255,0.4)",
          borderRadius: 10,
          color: "#E2E8F0",
          fontFamily: "JetBrains Mono, monospace",
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.08em",
          cursor: "pointer",
          textTransform: "uppercase",
        }}
      >
        ✦ AI ile Genişlet
      </motion.button>
    </motion.div>
  );
}

// ── AICommandBar ─────────────────────────────────────────────────────────────

function AICommandBar({
  activeNode,
  onSubmit,
  isProcessing,
}: {
  activeNode: NodeData | null;
  onSubmit: (text: string) => void;
  isProcessing: boolean;
}) {
  const [text, setText] = useState("");
  const submit = () => {
    if (!text.trim()) return;
    onSubmit(text.trim());
    setText("");
  };
  return (
    <motion.div
      animate={{ opacity: isProcessing ? 1 : 0.82 }}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "rgba(14,14,22,0.92)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: `1px solid rgba(180,120,255,${isProcessing ? "0.65" : "0.35"})`,
        borderRadius: 999,
        padding: "10px 18px",
        minWidth: 360,
        maxWidth: 560,
        boxShadow: `0 0 ${isProcessing ? "40px" : "18px"} rgba(180,120,255,${
          isProcessing ? "0.25" : "0.1"
        })`,
        transition: "all 0.3s ease",
      }}
      className="no-zoom"
    >
      <motion.span
        animate={
          isProcessing ? { opacity: [1, 0.3, 1] } : { opacity: 1 }
        }
        transition={isProcessing ? { duration: 1.2, repeat: Infinity } : {}}
        style={{ fontSize: 14, color: "#B478FF", flexShrink: 0 }}
      >
        ✦
      </motion.span>

      {activeNode && (
        <span
          style={{
            fontSize: 9,
            fontFamily: "JetBrains Mono, monospace",
            color: "#4A5568",
            background: "rgba(255,255,255,0.05)",
            padding: "2px 8px",
            borderRadius: 999,
            flexShrink: 0,
            maxWidth: 130,
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {activeNode.title}
        </span>
      )}

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
        placeholder={isProcessing ? "İşleniyor..." : "AI komutu..."}
        disabled={isProcessing}
        style={{
          flex: 1,
          background: "transparent",
          border: "none",
          outline: "none",
          fontFamily: "JetBrains Mono, monospace",
          fontSize: 12,
          color: "#E2E8F0",
          minWidth: 0,
        }}
      />

      {text.trim() && (
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={submit}
          style={{
            background: "linear-gradient(135deg,#B478FF,#22D3EE)",
            border: "none",
            borderRadius: 999,
            padding: "4px 14px",
            color: "#06060B",
            fontWeight: 700,
            fontSize: 11,
            cursor: "pointer",
            fontFamily: "JetBrains Mono, monospace",
            flexShrink: 0,
          }}
        >
          →
        </motion.button>
      )}
    </motion.div>
  );
}

// ── GenesisSpace ─────────────────────────────────────────────────────────────

export function GenesisSpace() {
  const plans            = useGenesisStore((s) => s.plans);
  const activePlanId     = useGenesisStore((s) => s.activePlanId);
  const nodes            = useGenesisStore((s) => s.nodes);
  const childrenIdx      = useGenesisStore((s) => s.childrenIdx);
  const chatByNode       = useGenesisStore((s) => s.chatByNode);
  const orphans          = useGenesisStore((s) => s.orphans);
  const agents           = useGenesisStore((s) => s.agents);
  const activeNodeId     = useGenesisStore((s) => s.activeNodeId);
  const setActiveNode    = useGenesisStore((s) => s.setActiveNode);
  const requestExpand    = useGenesisStore((s) => s.requestExpand);
  const requestCreatePlan = useGenesisStore((s) => s.requestCreatePlan);

  const [panZoom, setPanZoom]         = useState({ x: 200, y: 60, scale: 0.45 });
  const [expanded, setExpanded]       = useState<Set<string>>(new Set());
  const [showOrphans, setShowOrphans] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copyMsg, setCopyMsg]         = useState("");
  const [headerPos, setHeaderPos]     = useState({ x: 16, y: 16 });

  const isDragging    = useRef(false);
  const lastMouse     = useRef({ x: 0, y: 0 });
  const containerRef  = useRef<HTMLDivElement>(null);
  const headerDrag    = useRef(false);
  const headerLastPos = useRef({ x: 0, y: 0 });

  const onHeaderMouseDown = useCallback((e: React.MouseEvent) => {
    headerDrag.current = true;
    headerLastPos.current = { x: e.clientX, y: e.clientY };
    e.preventDefault();
    e.stopPropagation();
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!headerDrag.current) return;
      const dx = e.clientX - headerLastPos.current.x;
      const dy = e.clientY - headerLastPos.current.y;
      headerLastPos.current = { x: e.clientX, y: e.clientY };
      setHeaderPos((p) => ({ x: p.x + dx, y: p.y + dy }));
    };
    const onUp = () => { headerDrag.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, []);

  const activePlan: PlanMeta | null =
    activePlanId ? (plans[activePlanId] ?? null) : null;
  const activeNode: NodeData | null =
    activeNodeId ? (nodes[activeNodeId] ?? null) : null;

  // Dock context register — Transform button için
  const registerContext = useDockContextStore((s) => s.registerContext);
  const unregisterContext = useDockContextStore((s) => s.unregisterContext);
  useEffect(() => {
    registerContext({
      spaceId: "genesis",
      label: "Genesis Aracı",
      icon: Sparkles,
      renderPopover: () => (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <p style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "var(--font-mono)", lineHeight: 1.5 }}>
            AI Komut paneli yakında bu butona bağlanacak.
            Şimdilik komut çubuğu canvas&apos;ın altında duruyor.
          </p>
        </div>
      ),
    });
    return () => unregisterContext("genesis");
  }, [registerContext, unregisterContext]);

  // Auto-expand root node when a plan becomes active
  useEffect(() => {
    if (!activePlan?.rootNodeId) return;
    setExpanded((prev) =>
      prev.has(activePlan.rootNodeId)
        ? prev
        : new Set(prev).add(activePlan.rootNodeId)
    );
  }, [activePlan?.rootNodeId]);

  // Auto-expand any parent that gains children
  useEffect(() => {
    const parents = Object.keys(childrenIdx).filter((k) => nodes[k]);
    if (!parents.length) return;
    setExpanded((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const id of parents) {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [childrenIdx, nodes]);

  // Wheel zoom toward cursor
  const onWheel = useCallback((e: WheelEvent) => {
    if ((e.target as Element).closest(".no-zoom")) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    setPanZoom((prev) => {
      const s = Math.max(0.15, Math.min(prev.scale * factor, 3));
      if (!containerRef.current) return { ...prev, scale: s };
      const rect = containerRef.current.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const r = 1 - s / prev.scale;
      return {
        x: prev.x + (mx - prev.x) * r,
        y: prev.y + (my - prev.y) * r,
        scale: s,
      };
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onWheel]);

  const onMouseDown = (e: React.MouseEvent) => {
    if (
      (e.target as Element).closest(".no-zoom") ||
      (e.target as Element).closest(".genesis-node")
    )
      return;
    isDragging.current = true;
    lastMouse.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMouse.current.x;
    const dy = e.clientY - lastMouse.current.y;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    setPanZoom((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
  };
  const stopDrag = () => {
    isDragging.current = false;
  };

  // Copy plan as text tree
  const copyPlan = () => {
    if (!activePlan) return;
    const lines: string[] = [`# ${activePlan.title}\n`];
    const walk = (id: string, indent: number) => {
      const n = nodes[id];
      if (!n) return;
      lines.push(
        `${"  ".repeat(indent)}- [${n.status}] [${n.priority}] ${n.title}`
      );
      (childrenIdx[id] ?? []).forEach((c) => walk(c, indent + 1));
    };
    walk(activePlan.rootNodeId, 0);
    navigator.clipboard.writeText(lines.join("\n")).catch(() => {});
    setCopyMsg("Kopyalandı!");
    setTimeout(() => setCopyMsg(""), 2500);
  };

  // Recursive tree renderer
  const renderTree = (nodeId: string, depth = 0): ReactNode => {
    const node = nodes[nodeId];
    if (!node) return null;

    const kids    = childrenIdx[nodeId] ?? [];
    const hasKids = kids.length > 0;
    const isExp   = expanded.has(nodeId);
    const isActive = nodeId === activeNodeId;
    const sc  = STATUS_COLORS[node.status];
    const di  = Math.min(depth, 4);
    const w   = NODE_WIDTHS[di];
    const fs  = NODE_FONTS[di];
    const pad = NODE_PADDING[di];

    const toggleExp = (e: React.MouseEvent) => {
      e.stopPropagation();
      setExpanded((prev) => {
        const next = new Set(prev);
        isExp ? next.delete(nodeId) : next.add(nodeId);
        return next;
      });
    };

    return (
      // No key here — callers wrap in keyed containers
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {/* ── Node Card ── */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: isActive ? 1.04 : 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          onClick={() => setActiveNode(nodeId)}
          className="genesis-node"
          style={{
            width: w,
            background: "rgba(14,14,22,0.82)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderTop: `2px solid ${sc.border}`,
            borderRadius: 14,
            boxShadow: isActive
              ? `0 0 44px ${sc.glow},0 0 0 1px ${sc.border}44,0 10px 36px rgba(0,0,0,0.55)`
              : `0 0 18px ${sc.glow},0 4px 20px rgba(0,0,0,0.4)`,
            cursor: "pointer",
            padding: pad,
            position: "relative",
            overflow: "visible",
            transition: "box-shadow 0.3s ease",
          }}
        >
          {/* Active pulse ring */}
          {isActive && (
            <motion.div
              animate={{ opacity: [0.55, 0.1, 0.55], scale: [1, 1.07, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              style={{
                position: "absolute",
                inset: -3,
                borderRadius: 17,
                border: `1px solid ${sc.border}`,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Card content row */}
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            {/* Status dot */}
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: sc.border,
                flexShrink: 0,
                boxShadow: `0 0 6px ${sc.border}`,
              }}
            />
            {/* Label */}
            <span
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: fs,
                fontWeight: 600,
                color: "#E2E8F0",
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                flex: 1,
                letterSpacing: "0.03em",
              }}
            >
              {node.title}
            </span>
            {/* Priority badge */}
            {node.priority !== "none" && (
              <span
                style={{
                  fontSize: fs - 2,
                  fontFamily: "JetBrains Mono, monospace",
                  fontWeight: 700,
                  color: PRIORITY_COLORS[node.priority],
                  background: `${PRIORITY_COLORS[node.priority]}18`,
                  border: `1px solid ${PRIORITY_COLORS[node.priority]}44`,
                  borderRadius: 6,
                  padding: "1px 5px",
                  flexShrink: 0,
                }}
              >
                {node.priority.toUpperCase()}
              </span>
            )}
          </div>

          {/* Collapse/Expand toggle */}
          {hasKids && (
            <button
              onClick={toggleExp}
              style={{
                position: "absolute",
                bottom: -10,
                left: "50%",
                transform: "translateX(-50%)",
                background: "#08080F",
                border: `1px solid ${sc.border}66`,
                borderRadius: "50%",
                width: 20,
                height: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: sc.text,
                fontSize: 9,
                zIndex: 20,
                flexShrink: 0,
              }}
            >
              {isExp ? "▲" : "▼"}
            </button>
          )}
        </motion.div>

        {/* Popover (below active card) */}
        <AnimatePresence>
          {isActive && (
            <NodePopover
              node={node}
              chat={chatByNode[nodeId] ?? []}
              onExpand={() => {
                setIsProcessing(true);
                requestExpand(nodeId);
                setTimeout(() => setIsProcessing(false), 5000);
              }}
              onClose={() => setActiveNode("")}
            />
          )}
        </AnimatePresence>

        {/* Children */}
        {hasKids && isExp && (
          <>
            {/* Dikey bağlayıcı — parent'tan aşağı (derine gidince kısalır) */}
            <div
              className="connector-v"
              style={{
                width: 2,
                height: [120, 90, 70, 55, 40][di] ?? 40,
                marginTop: 10,
              }}
            />
            <div
              style={{
                display: "flex",
                gap: [12, 8, 6, 5, 4][di] ?? 4,
                alignItems: "flex-start",
                position: "relative",
              }}
            >
              {/* Yatay köprü */}
              {kids.length > 1 && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: "6%",
                    right: "6%",
                    height: 1,
                    background:
                      "linear-gradient(to right,transparent,rgba(180,120,255,0.28) 15%,rgba(180,120,255,0.28) 85%,transparent)",
                  }}
                />
              )}
              {kids.map((kid) => (
                <div
                  key={kid}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
                >
                  <div
                    className="connector-v"
                    style={{ width: 2, height: [60, 45, 32, 24, 18][di] ?? 18 }}
                  />
                  {renderTree(kid, depth + 1)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  // ── Empty state ────────────────────────────────────────────────────────────
  if (Object.keys(plans).length === 0) {
    return <EmptyState onCreate={requestCreatePlan} onLoadAIOS={seedAIOSPlan} />;
  }

  const busyAgents = agents.filter((a) => a.status === "busy").length;

  // ── Canvas root ────────────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        userSelect: "none",
      }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={stopDrag}
      onMouseLeave={stopDrag}
    >
      <BackgroundLayer />

      {/* ── Pan/Zoom canvas ── */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transform: `translate(${panZoom.x}px,${panZoom.y}px) scale(${panZoom.scale})`,
          transformOrigin: "0 0",
          padding: 80,
          display: "inline-block",
          minWidth: "max-content",
        }}
      >
        {activePlan?.rootNodeId && (
          <div key={activePlan.rootNodeId}>
            {renderTree(activePlan.rootNodeId)}
          </div>
        )}
      </div>

      {/* ══ HUD LAYER ══════════════════════════════════════════════════════ */}

      {/* Top-left: Logo pill (draggable) */}
      <div
        className="no-zoom"
        onMouseDown={onHeaderMouseDown}
        style={{
          position: "fixed",
          top: headerPos.y,
          left: headerPos.x,
          zIndex: 50,
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "rgba(10,10,18,0.78)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(180,120,255,0.2)",
          borderRadius: 16,
          padding: "8px 16px",
          cursor: "grab",
        }}
      >
        <motion.span
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 3, repeat: Infinity }}
          style={{ color: "#B478FF", fontSize: 16 }}
        >
          ✦
        </motion.span>
        <span
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 10,
            fontWeight: 700,
            color: "#E2E8F0",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
          }}
        >
          GENESIS
        </span>
        {activePlan && (
          <>
            <span style={{ color: "#2D3748", fontSize: 14 }}>›</span>
            <span
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 10,
                color: "#6B7280",
                maxWidth: 180,
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}
            >
              {activePlan.title}
            </span>
          </>
        )}
      </div>

      {/* Top-right: Action pill */}
      <div
        className="no-zoom"
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          zIndex: 50,
          display: "flex",
          alignItems: "center",
          gap: 2,
          background: "rgba(10,10,18,0.78)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 16,
          padding: "4px 6px",
        }}
      >
        {busyAgents > 0 && (
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              padding: "5px 12px",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: 9,
              color: "#22D3EE",
              fontWeight: 700,
              letterSpacing: "0.1em",
            }}
          >
            ⬡ {busyAgents} AGENT
          </motion.div>
        )}
        <HudButton
          onClick={copyPlan}
          hoverColor="#22D3EE"
          label={copyMsg || "KOPYALA"}
        />
        <div style={{ width: 1, height: 14, background: "#1E2030" }} />
        <HudButton
          onClick={() => {
            localStorage.removeItem("aios:genesis:v1");
            window.location.reload();
          }}
          hoverColor="#F59E0B"
          label="SIFIRLA"
        />
      </div>

      {/* Bottom-right: Zoom pill */}
      <div
        className="no-zoom"
        style={{
          position: "fixed",
          bottom: 20,
          right: 16,
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          background: "rgba(10,10,18,0.78)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 14,
          padding: "6px 4px",
          alignItems: "center",
        }}
      >
        {(
          [
            {
              label: "+",
              action: () =>
                setPanZoom((p) => ({ ...p, scale: Math.min(p.scale * 1.2, 3) })),
            },
            {
              label: "⊡",
              action: () => setPanZoom({ x: 120, y: 80, scale: 0.85 }),
            },
            {
              label: "−",
              action: () =>
                setPanZoom((p) => ({
                  ...p,
                  scale: Math.max(p.scale * 0.8, 0.15),
                })),
            },
          ] as const
        ).map(({ label, action }) => (
          <ZoomButton key={label} label={label} onClick={action} />
        ))}
        <div
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 8,
            color: "#4A5568",
            letterSpacing: "0.05em",
            paddingBottom: 2,
          }}
        >
          {Math.round(panZoom.scale * 100)}%
        </div>
      </div>

      {/* Bottom-left: Orphan widget */}
      <div
        className="no-zoom"
        style={{
          position: "fixed",
          bottom: 20,
          left: 16,
          zIndex: 50,
          width: 280,
          background: "rgba(10,10,18,0.82)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(245,158,11,0.2)",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        <div
          onClick={() => setShowOrphans((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 14px",
            cursor: "pointer",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: "#F59E0B", fontSize: 12 }}>◈</span>
            <span
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 9,
                fontWeight: 700,
                color: "#F59E0B",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              Serbest Havuz
            </span>
            <span
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 9,
                color: "#6B7280",
              }}
            >
              ({orphans.length})
            </span>
          </div>
          <span style={{ color: "#4A5568", fontSize: 10 }}>
            {showOrphans ? "▲" : "▼"}
          </span>
        </div>

        <AnimatePresence>
          {showOrphans && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              style={{ overflow: "hidden" }}
            >
              <div
                style={{
                  padding: "0 14px 12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  maxHeight: 200,
                  overflowY: "auto",
                }}
              >
                {orphans.length === 0 ? (
                  <div
                    style={{
                      fontFamily: "JetBrains Mono, monospace",
                      fontSize: 10,
                      color: "#4A5568",
                      fontStyle: "italic",
                    }}
                  >
                    Boş.
                  </div>
                ) : (
                  orphans.map((o) => (
                    <div
                      key={o.id}
                      style={{
                        fontFamily: "JetBrains Mono, monospace",
                        fontSize: 10,
                        color: "#CBD5E0",
                        borderLeft: "2px solid #F59E0B",
                        background: "rgba(245,158,11,0.05)",
                        borderRadius: "0 6px 6px 0",
                        padding: "5px 5px 5px 8px",
                        lineHeight: 1.4,
                      }}
                    >
                      {o.text}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom-center: AI Command Bar */}
      <div
        className="no-zoom"
        style={{
          position: "fixed",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 50,
        }}
      >
        <AICommandBar
          activeNode={activeNode}
          onSubmit={() => {
            if (activeNodeId) {
              setIsProcessing(true);
              requestExpand(activeNodeId);
              setTimeout(() => setIsProcessing(false), 5000);
            }
          }}
          isProcessing={isProcessing}
        />
      </div>
    </div>
  );
}

// ── Small HUD helpers ────────────────────────────────────────────────────────

function HudButton({
  onClick,
  hoverColor,
  label,
}: {
  onClick: () => void;
  hoverColor: string;
  label: string;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        padding: "6px 12px",
        background: "transparent",
        border: "none",
        borderRadius: 10,
        color: hovered ? hoverColor : "#8892A6",
        cursor: "pointer",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        transition: "color 0.2s ease",
      }}
    >
      {label}
    </button>
  );
}

function ZoomButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 28,
        height: 28,
        background: "transparent",
        border: "none",
        borderRadius: 8,
        color: hovered ? "#B478FF" : "#6B7280",
        cursor: "pointer",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: 14,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "color 0.2s ease",
      }}
    >
      {label}
    </button>
  );
}

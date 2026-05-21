"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const INITIAL_LOGS = [
  { id: 1, time: "21:00:01", level: "info", text: "System boot sequence initiated." },
  { id: 2, time: "21:00:02", level: "info", text: "Loading core modules..." },
  { id: 3, time: "21:00:05", level: "success", text: "WebSocket event bus connected." },
  { id: 4, time: "21:02:12", level: "warn", text: "Qdrant DB latency spike detected (450ms)." },
];

const SIMULATED_EVENTS = [
  { level: "info", text: "Garbage collection completed (124MB freed)." },
  { level: "info", text: "Syncing workspace context to kernel..." },
  { level: "success", text: "Dream Cycle phase DU-3 finished." },
  { level: "warn", text: "Agent 'claude-code' heartbeat missed." },
  { level: "error", text: "Connection timeout on port 3001." },
  { level: "info", text: "User presence detected. Enhancing UI framerate." },
  { level: "success", text: "Notes successfully indexed to vector DB." }
];

export function ConsoleSpace() {
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const logCounter = useRef(5);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  // Simulate live incoming logs
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.6) {
        const event = SIMULATED_EVENTS[Math.floor(Math.random() * SIMULATED_EVENTS.length)];
        const now = new Date();
        const time = `\${now.getHours().toString().padStart(2, '0')}:\${now.getMinutes().toString().padStart(2, '0')}:\${now.getSeconds().toString().padStart(2, '0')}`;
        
        setLogs(prev => {
          const newLogs = [...prev, { id: logCounter.current++, time, level: event.level, text: event.text }];
          // Keep only last 50 logs to prevent DOM bloat
          if (newLogs.length > 50) return newLogs.slice(newLogs.length - 50);
          return newLogs;
        });
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

  const getLevelColor = (level: string) => {
    if (level === "error") return "var(--status-error)";
    if (level === "warn") return "var(--status-warning)";
    if (level === "success") return "var(--status-success)";
    return "var(--text-secondary)";
  };

  return (
    <motion.div 
      className="space-console"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '24px', height: '100%', padding: '24px' }}
    >
      <div className="health-grid panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h4 style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>System Health</h4>
        
        <motion.div className="health-item" whileHover={{ x: 4 }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Event Bus</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <span className="status-dot online"></span> <span style={{ color: 'var(--status-success)' }}>Online</span>
          </div>
        </motion.div>
        
        <motion.div className="health-item" whileHover={{ x: 4 }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Local Analytics (DuckDB)</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <motion.span 
              className="status-dot online" 
              animate={{ opacity: [1, 0.5, 1] }} 
              transition={{ repeat: Infinity, duration: 2 }}
            /> 
            <span style={{ color: 'var(--status-success)' }}>Processing</span>
          </div>
        </motion.div>
        
        <motion.div className="health-item" whileHover={{ x: 4 }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Claude Code Bridge</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <span className="status-dot degraded" style={{ background: 'var(--status-warning)' }}></span> 
            <span style={{ color: 'var(--status-warning)' }}>Standby</span>
          </div>
        </motion.div>
      </div>
      
      <div className="log-viewer panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <h4 style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-subtle)', padding: '16px 20px', margin: 0 }}>
          Live System Logs
        </h4>
        <div 
          id="system-logs" 
          style={{ 
            fontFamily: 'var(--font-mono)', 
            fontSize: '13px', 
            padding: '20px',
            flex: 1,
            overflowY: 'auto',
            background: 'var(--bg-void)'
          }}
        >
          <AnimatePresence initial={false}>
            {logs.map((log) => (
              <motion.div 
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  marginBottom: '8px',
                  color: getLevelColor(log.level)
                }}
              >
                <span style={{ color: 'var(--text-tertiary)', flexShrink: 0 }}>[{log.time}]</span>
                <span style={{ textTransform: 'uppercase', width: '60px', flexShrink: 0, opacity: 0.8 }}>{log.level}</span>
                <span style={{ wordBreak: 'break-word' }}>{log.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={logEndRef} />
        </div>
      </div>
    </motion.div>
  );
}
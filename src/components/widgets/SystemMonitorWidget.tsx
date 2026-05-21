"use client";

import { useEffect, useState } from "react";
import { Cpu, MemoryStick, HardDrive } from "lucide-react";
import { motion } from "framer-motion";

export function SystemMonitorWidget() {
  const [stats, setStats] = useState({ cpu: 12, ram: 45, disk: 60 });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        cpu: Math.max(2, Math.min(100, prev.cpu + (Math.random() * 20 - 10))),
        ram: Math.max(10, Math.min(100, prev.ram + (Math.random() * 4 - 2))),
        disk: prev.disk
      }));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const renderBar = (value: number, color: string) => (
    <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
      <motion.div 
        animate={{ width: `\${value}%` }} 
        transition={{ ease: "easeOut", duration: 0.5 }}
        style={{ height: '100%', background: color, borderRadius: 2, boxShadow: `0 0 8px \${color}` }} 
      />
    </div>
  );

  return (
    <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "14px", width: "100%", height: "100%" }}>
      <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>System Resources</div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Cpu size={14} color="var(--text-secondary)" />
        {renderBar(stats.cpu, 'var(--accent-end)')}
        <span style={{ width: '32px', textAlign: 'right', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{Math.round(stats.cpu)}%</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <MemoryStick size={14} color="var(--text-secondary)" />
        {renderBar(stats.ram, 'var(--glow-notes)')}
        <span style={{ width: '32px', textAlign: 'right', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{Math.round(stats.ram)}%</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <HardDrive size={14} color="var(--text-secondary)" />
        {renderBar(stats.disk, 'var(--status-success)')}
        <span style={{ width: '32px', textAlign: 'right', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{Math.round(stats.disk)}%</span>
      </div>
    </div>
  );
}
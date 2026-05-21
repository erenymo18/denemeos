"use client";

import { LayoutTemplate, Plus, Database, Terminal } from "lucide-react";
import { motion, useDragControls } from "framer-motion";

export function WorkspaceSpace() {
  const dragControls = useDragControls();

  return (
    <motion.div 
      className="space-workspace"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      style={{ display: 'grid', gridTemplateRows: '1fr 300px', gap: '24px', height: '100%', padding: '24px' }}
    >
      <div 
        className="workspace-canvas panel" 
        style={{ 
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '48px',
          backgroundImage: 'radial-gradient(var(--border-default) 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      >
        <motion.div 
          className="module-card" 
          drag 
          dragMomentum={false}
          whileDrag={{ scale: 1.05, cursor: "grabbing" }}
          style={{ cursor: "grab", zIndex: 10 }}
        >
          <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <LayoutTemplate className="icon-sm" style={{ color: 'var(--accent-end)' }} />
            <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Frontend UI</h4>
          </div>
          <div className="module-status" style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="status-dot online" style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--status-success)', boxShadow: '0 0 8px var(--status-success)' }}></span> 
            Port 3000
          </div>
        </motion.div>
        
        <motion.button 
          className="btn-connector" 
          whileHover={{ scale: 1.1, borderColor: 'var(--accent-start)' }}
          whileTap={{ scale: 0.95 }}
          style={{
            width: 48, height: 48, borderRadius: '50%', background: 'var(--bg-elevated)',
            border: '1px dashed var(--text-tertiary)', color: 'var(--text-tertiary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
        >
          <Plus />
        </motion.button>
        
        <motion.div 
          className="module-card" 
          drag 
          dragMomentum={false}
          whileDrag={{ scale: 1.05, cursor: "grabbing" }}
          style={{ cursor: "grab", borderLeftColor: 'var(--glow-console)', zIndex: 10 }}
        >
          <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Database className="icon-sm" style={{ color: 'var(--glow-console)' }} />
            <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>SQLite Kernel</h4>
          </div>
          <div className="module-status" style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <motion.span 
              className="status-dot online" 
              animate={{ opacity: [1, 0.4, 1] }} 
              transition={{ repeat: Infinity, duration: 1.5 }}
              style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--status-success)' }}
            /> 
            Synced
          </div>
        </motion.div>
      </div>
      
      <div className="workspace-terminal panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <header className="terminal-header" style={{ background: 'rgba(0,0,0,0.3)', display: 'flex', borderBottom: '1px solid var(--border-subtle)', padding: '0 16px' }}>
          <div className="terminal-tab active" style={{ padding: '8px 16px', color: 'var(--glow-workspace)', borderBottom: '2px solid var(--glow-workspace)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>ai_os_kernel</div>
          <div className="terminal-tab" style={{ padding: '8px 16px', color: 'var(--text-tertiary)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>claude-code</div>
        </header>
        <div className="terminal-body" style={{ flex: 1, background: '#000', padding: '16px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
          <div style={{ color: 'var(--text-tertiary)', marginBottom: '8px' }}>$ Connecting to ai_os_kernel.db...</div>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            style={{ color: 'var(--status-success)', marginBottom: '8px' }}
          >
            ✓ Kernel connection established. Memory loaded.
          </motion.div>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span style={{ color: 'var(--glow-workspace)' }}>❯</span> 
            <motion.span 
               animate={{ opacity: [1, 0] }}
               transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
               style={{ width: 8, height: 16, background: 'var(--text-secondary)', display: 'inline-block' }}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
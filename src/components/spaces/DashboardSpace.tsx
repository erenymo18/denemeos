"use client";

import { MoreVertical, User, GripVertical } from "lucide-react";
import { motion, Reorder } from "framer-motion";
import { useState } from "react";

const INITIAL_TODO = [
  { id: "1", title: "Refactor CSS Tokens", tags: ["Design", "P1"] },
  { id: "2", title: "Integrate DuckDB Analytics (DU-7)", tags: ["Backend", "AI"] },
  { id: "3", title: "Implement Z-Index Scale", tags: ["Architecture"] }
];

export function DashboardSpace() {
  const [todo, setTodo] = useState(INITIAL_TODO);

  return (
    <motion.div 
      className="space-dashboard"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: 'grid', gridTemplateColumns: '1fr 450px', gap: '24px', height: '100%', padding: '24px' }}
    >
      <div className="kanban-board" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
        
        {/* TO DO COLUMN */}
        <div className="kanban-col" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="col-header" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-tertiary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            To Do <span className="badge" style={{ background: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: '12px', color: 'var(--text-primary)' }}>{todo.length}</span>
          </div>
          
          <Reorder.Group axis="y" values={todo} onReorder={setTodo} style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {todo.map((item) => (
              <Reorder.Item 
                key={item.id} 
                value={item}
                style={{ 
                  background: 'var(--bg-surface)', border: '1px solid var(--border-default)', 
                  borderRadius: '12px', padding: '16px', cursor: 'grab', position: 'relative'
                }}
                whileDrag={{ scale: 1.03, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', zIndex: 50 }}
              >
                <GripVertical size={14} style={{ position: 'absolute', right: 12, top: 16, color: 'var(--border-active)' }} />
                <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', color: 'var(--text-primary)', paddingRight: '20px' }}>{item.title}</h5>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {item.tags.map(t => (
                    <span key={t} style={{ fontSize: '10px', background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-secondary)' }}>{t}</span>
                  ))}
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        </div>

        {/* IN PROGRESS COLUMN */}
        <div className="kanban-col" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="col-header" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-tertiary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            In Progress <span className="badge" style={{ background: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: '12px', color: 'var(--text-primary)' }}>1</span>
          </div>
          <motion.div 
            style={{ 
              background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderLeft: '3px solid var(--glow-dash)',
              borderRadius: '12px', padding: '16px'
            }}
          >
            <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', color: 'var(--text-primary)' }}>Lucide Icon Integration</h5>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ fontSize: '10px', background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-secondary)' }}>UI</span>
              <span style={{ fontSize: '10px', background: 'rgba(16,185,129,0.1)', padding: '2px 6px', borderRadius: '4px', color: 'var(--status-success)' }}>Active</span>
            </div>
          </motion.div>
        </div>

        {/* DONE COLUMN */}
        <div className="kanban-col" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="col-header" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-tertiary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Done <span className="badge" style={{ background: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: '12px', color: 'var(--text-primary)' }}>2</span>
          </div>
          <div style={{ opacity: 0.5, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: '12px', padding: '16px' }}>
            <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', textDecoration: 'line-through' }}>Migrate HTML to React</h5>
          </div>
          <div style={{ opacity: 0.5, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: '12px', padding: '16px' }}>
            <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', textDecoration: 'line-through' }}>Initial Prototype Setup</h5>
          </div>
        </div>
      </div>
      
      <div className="plan-review-panel panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <header className="review-header" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h4 style={{ margin: 0 }}>Dream Cycle Proposals</h4>
            <span style={{ fontSize: '11px', background: 'rgba(16,185,129,0.15)', color: 'var(--status-success)', border: '1px solid rgba(16,185,129,0.3)', padding: '2px 8px', borderRadius: '12px' }}>New</span>
          </div>
          <MoreVertical size={16} color="var(--text-tertiary)" />
        </header>
        <div className="review-content" style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px', lineHeight: 1.6 }}>
            The Dream Cycle engine (DU-7) successfully connected to DuckDB. Analyzed past cycle tokens and velocities. 
            Recommendation: Refine Next.js parsing of <code>dream-cycle-*.json</code> files.
          </p>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            style={{ 
              background: 'rgba(34, 211, 238, 0.08)', 
              borderLeft: '3px solid var(--glow-notes)',
              padding: '16px',
              borderRadius: '0 12px 12px 0'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-primary)', fontSize: '13px', fontWeight: 600 }}>
              <User size={14} /> Gemini CLI
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5 }}>
              I have leveled up the Dashboard Space. The Kanban board now supports fluid drag-and-drop reordering via Framer Motion, and the layout uses proper React state mapping.
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
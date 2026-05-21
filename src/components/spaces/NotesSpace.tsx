"use client";

import { Search, FileText, FileJson, Folder, Pencil, Share2, Save } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export function NotesSpace() {
  const [typingText, setTypingText] = useState("");
  const fullText = "The AI OS is designed around Spaces. Each space has its own memory and agent context, acting like an isolated micro-environment that can still communicate via the central event bus.\n\n• Z-Index isolated environments\n• Agent-specific memory isolation\n• Inter-space communication pipeline";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTypingText(fullText.substring(0, i));
      i++;
      if (i > fullText.length) clearInterval(interval);
    }, 15);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      className="space-notes"
      initial={{ opacity: 0, filter: "blur(4px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.4 }}
      style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', height: '100%', padding: '24px' }}
    >
      <aside className="notes-sidebar panel" style={{ display: 'flex', flexDirection: 'column', padding: '16px' }}>
        <div className="notes-search-box" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-default)' }}>
          <Search size={16} color="var(--text-tertiary)" />
          <input type="text" placeholder="Search notes..." style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none', fontSize: '13px' }} />
        </div>
        
        <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '16px 0' }}></div>
        
        <div className="notes-tree" style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 600, marginBottom: '8px' }}>Projects</div>
          
          <motion.div whileHover={{ x: 4 }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '6px', background: 'rgba(6,182,212,0.1)', color: 'var(--glow-notes)', cursor: 'pointer', fontSize: '13px', marginBottom: '4px' }}>
            <FileText size={14} /> AI OS Architecture
          </motion.div>
          <motion.div whileHover={{ x: 4 }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '6px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', marginBottom: '4px' }}>
            <FileText size={14} /> Sovereign Kernel Specs
          </motion.div>
          
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 600, margin: '20px 0 8px 0' }}>References</div>
          <motion.div whileHover={{ x: 4 }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '6px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px' }}>
            <FileJson size={14} /> Prompt Templates
          </motion.div>
        </div>
      </aside>
      
      <div className="notes-editor-container panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <header className="editor-toolbar" style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-tertiary)' }}>
            <Folder size={14} /> notes / AI OS Architecture
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-icon"><Pencil size={16} /></motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-icon"><Share2 size={16} /></motion.button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary" style={{ padding: '6px 16px', background: 'var(--accent-gradient)', border: 'none', borderRadius: '8px', color: 'white', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
              <Save size={14} /> Save
            </motion.button>
          </div>
        </header>
        
        <article className="editor-main" style={{ padding: '40px', overflowY: 'auto', flex: 1 }}>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '32px' }}>AI OS Architecture</h1>
          
          <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '15px' }}>
            {typingText}
            <motion.span 
              animate={{ opacity: [1, 0] }} 
              transition={{ repeat: Infinity, duration: 0.8 }}
              style={{ display: 'inline-block', width: '2px', height: '1em', background: 'var(--glow-notes)', verticalAlign: 'middle', marginLeft: '4px' }}
            />
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 3 }}
            className="code-block" 
            style={{ 
              background: '#000', padding: '20px', borderRadius: '12px', fontFamily: 'var(--font-mono)', 
              fontSize: '13px', color: '#E2E8F0', margin: '32px 0', border: '1px solid var(--border-subtle)' 
            }}
          >
            <span style={{ color: '#C678DD' }}>const</span> eventBus = <span style={{ color: '#C678DD' }}>new</span> <span style={{ color: '#E5C07B' }}>sovereign.EventBus</span>();<br/>
            eventBus.<span style={{ color: '#61AFEF' }}>emit</span>(<span style={{ color: '#98C379' }}>{"'SPACE_TRANSITION'"}</span>, {'{'} from: <span style={{ color: '#98C379' }}>{"'notes'"}</span>, to: <span style={{ color: '#98C379' }}>{"'workspace'"}</span> {'}'});
          </motion.div>
        </article>
      </div>
    </motion.div>
  );
}
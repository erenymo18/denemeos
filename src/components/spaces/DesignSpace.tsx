import { Palette } from "lucide-react";

export function DesignSpace() {
  return (
    <div className="empty-state" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Palette className="empty-icon" style={{ width: '48px', height: '48px', marginBottom: '16px', color: 'var(--glow-design)' }} />
      <h3>Design Studio</h3>
      <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Open-Design integration is pending phase 3. Use Claude Design in the meantime.</p>
      <button className="btn-primary mt-4" style={{ marginTop: '24px' }}>Import Figma File</button>
    </div>
  );
}
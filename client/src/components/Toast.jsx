import { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react';

const CONFIG = {
  success: { icon: CheckCircle,    color: '#00D4AA' },
  warning: { icon: AlertTriangle,  color: '#FEB019' },
  error:   { icon: XCircle,        color: '#FF4560' },
  info:    { icon: Info,           color: '#3B9EFF' },
};

export default function Toast({ type = 'info', message }) {
  const [visible, setVisible] = useState(true);
  const { icon: Icon, color } = CONFIG[type] || CONFIG.info;

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 3200);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <div className="toast-container">
      <div className="toast" style={{ borderColor: `${color}30` }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={16} color={color} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.4 }}>{message}</span>
      </div>
    </div>
  );
}

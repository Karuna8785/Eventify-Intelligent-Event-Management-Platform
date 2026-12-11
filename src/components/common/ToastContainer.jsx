import React from 'react';
import { X } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-item">
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 2 }}>{toast.title}</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--ev-light-lilac)' }}>
              {toast.message}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

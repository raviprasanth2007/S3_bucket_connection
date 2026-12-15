import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.type}`}>
          <div className="toast-icon">
            {toast.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : toast.type === "error" ? (
              <AlertCircle size={16} />
            ) : (
              <Info size={16} />
            )}
          </div>
          <div className="toast-msg">{toast.text}</div>
          <button
            type="button"
            className="toast-close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;

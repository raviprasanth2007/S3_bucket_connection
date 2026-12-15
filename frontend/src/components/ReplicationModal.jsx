import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Server,
  ShieldCheck,
  X
} from "lucide-react";
import { parseDisplayName } from "../utils/fileHelpers";

function ReplicationModal({ inspection, onClose, onRecheck, rechecking }) {
  if (!inspection) return null;

  const displayName = parseDisplayName(inspection.key);
  const isCompleted =
    inspection.sourceStatus === "COMPLETED" && inspection.destinationExists;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="replication-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="replication-modal-title" className="modal-title">
              Replication Status
            </h3>
            <div className="modal-sub">
              {displayName} · {inspection.key}
            </div>
          </div>
          <button
            type="button"
            className="btn-clear"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-list">
          <div className="modal-row">
            <div className="modal-row-left">
              <div className="endpoint-badge source">
                <Server size={15} />
              </div>
              <div>
                <div className="modal-row-title">
                  Source · Mumbai (ap-south-1)
                </div>
                <div className="modal-row-desc">
                  Status: {inspection.sourceStatus}
                </div>
              </div>
            </div>
            <span
              className={`status-pill ${
                inspection.sourceStatus === "COMPLETED"
                  ? "completed"
                  : inspection.sourceStatus === "FAILED"
                    ? "failed"
                    : "pending"
              }`}
            >
              {inspection.sourceStatus === "COMPLETED" ? (
                <>
                  <CheckCircle2 size={13} /> Synced
                </>
              ) : (
                <>
                  <Clock size={13} /> {inspection.sourceStatus}
                </>
              )}
            </span>
          </div>

          <div className="modal-row">
            <div className="modal-row-left">
              <div className="endpoint-badge replica">
                <ShieldCheck size={15} />
              </div>
              <div>
                <div className="modal-row-title">
                  Replica · Singapore (ap-southeast-1)
                </div>
                <div className="modal-row-desc">
                  {inspection.destinationExists
                    ? `Present in replica (${inspection.destinationStatus || "REPLICA"})`
                    : "Waiting for object to appear in destination bucket"}
                </div>
              </div>
            </div>
            <span
              className={`status-pill ${
                inspection.destinationExists ? "completed" : "pending"
              }`}
            >
              {inspection.destinationExists ? (
                <>
                  <CheckCircle2 size={13} /> Verified
                </>
              ) : (
                <>
                  <Clock size={13} /> Pending
                </>
              )}
            </span>
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn-outline"
            onClick={() => onRecheck(inspection.key)}
            disabled={rechecking}
          >
            <RefreshCw size={14} className={rechecking ? "spin" : ""} />
            Re-check
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            {isCompleted ? "Done" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReplicationModal;

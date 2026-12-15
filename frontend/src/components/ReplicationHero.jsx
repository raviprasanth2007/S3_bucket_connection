import { ArrowRight, CheckCircle2, Clock, HardDrive, Layers, Server } from "lucide-react";
import { formatBytes, normalizeReplicationStatus } from "../utils/fileHelpers";

function ReplicationHero({ files, lastSyncedAt, autoSync }) {
  const totalFiles = files.length;
  const totalBytes = files.reduce((sum, file) => sum + (file.size || 0), 0);
  const completedCount = files.filter(
    (file) => normalizeReplicationStatus(file.replicationStatus) === "COMPLETED"
  ).length;
  const pendingCount = totalFiles - completedCount;
  const replicationRate =
    totalFiles > 0 ? Math.round((completedCount / totalFiles) * 100) : 0;

  return (
    <section className="overview-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">Object Storage &amp; Replication</h1>
          <p className="page-subtitle">
            Upload files to Mumbai (ap-south-1) and track automatic S3
            cross-region replication to Singapore (ap-southeast-1).
          </p>
        </div>

        <div className="sync-timestamp">
          <span className={`sync-dot ${autoSync ? "pulsing" : ""}`} />
          <span>
            {autoSync ? "Auto-sync active (8s)" : "Manual sync"}
            {lastSyncedAt ? ` · Last updated ${lastSyncedAt}` : ""}
          </span>
        </div>
      </div>

      <div className="card metrics-strip">
        <div className="metric-cell">
          <div className="metric-label">
            <span>Stored Objects</span>
            <Layers size={15} />
          </div>
          <div className="metric-value">{totalFiles}</div>
          <div className="metric-sub">Primary bucket items</div>
        </div>

        <div className="metric-cell">
          <div className="metric-label">
            <span>Total Size</span>
            <HardDrive size={15} />
          </div>
          <div className="metric-value">{formatBytes(totalBytes)}</div>
          <div className="metric-sub">Standard S3 storage</div>
        </div>

        <div className="metric-cell">
          <div className="metric-label">
            <span>Replicated</span>
            <CheckCircle2 size={15} />
          </div>
          <div className="metric-value">
            {completedCount}{" "}
            <span
              style={{
                fontSize: "0.9rem",
                fontWeight: 500,
                color: "var(--text-muted)"
              }}
            >
              ({replicationRate}%)
            </span>
          </div>
          <div className="metric-bar">
            <div
              className="metric-bar-fill"
              style={{ width: `${replicationRate}%` }}
            />
          </div>
        </div>

        <div className="metric-cell">
          <div className="metric-label">
            <span>Pending / Checking</span>
            <Clock size={15} />
          </div>
          <div className="metric-value">{pendingCount}</div>
          <div className="metric-sub">
            {pendingCount === 0
              ? "All objects in sync"
              : "Awaiting replica confirmation"}
          </div>
        </div>
      </div>

      <div className="card route-bar" aria-label="Replication topology">
        <div className="route-endpoint">
          <div className="endpoint-badge source">
            <Server size={15} />
          </div>
          <div>
            <div className="endpoint-title">Source · Asia Pacific (Mumbai)</div>
            <div className="endpoint-code">ap-south-1</div>
          </div>
        </div>

        <div className="route-connector">
          <div className="route-line">
            <div className="route-packet" />
          </div>
          <span className="route-tag">
            <ArrowRight
              size={12}
              style={{ verticalAlign: "-1px", marginRight: "4px" }}
            />
            {completedCount}/{totalFiles} replicated
          </span>
          <div className="route-line">
            <div className="route-packet" />
          </div>
        </div>

        <div className="route-endpoint">
          <div className="endpoint-badge replica">
            <Server size={15} />
          </div>
          <div>
            <div className="endpoint-title">
              Destination · Asia Pacific (Singapore)
            </div>
            <div className="endpoint-code">ap-southeast-1</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReplicationHero;

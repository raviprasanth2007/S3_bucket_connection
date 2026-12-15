import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileArchive,
  FileCode,
  FileImage,
  FileText,
  Film,
  FolderOpen,
  LayoutGrid,
  List,
  Loader2,
  Search,
  ShieldCheck
} from "lucide-react";
import {
  formatBytes,
  formatRelativeTime,
  getFileCategory,
  normalizeReplicationStatus,
  parseDisplayName
} from "../utils/fileHelpers";

function FileTypeIcon({ filename }) {
  const category = getFileCategory(filename);
  const iconMap = {
    image: <FileImage size={16} />,
    code: <FileCode size={16} />,
    archive: <FileArchive size={16} />,
    media: <Film size={16} />,
    document: <FileText size={16} />
  };

  return (
    <div className={`file-icon ${category}`}>
      {iconMap[category] || <FileText size={16} />}
    </div>
  );
}

function StatusPill({ status }) {
  const normalized = normalizeReplicationStatus(status);
  if (normalized === "COMPLETED") {
    return (
      <span className="status-pill completed">
        <CheckCircle2 size={13} /> Replicated
      </span>
    );
  }
  if (normalized === "PENDING") {
    return (
      <span className="status-pill pending">
        <Clock size={13} /> Pending
      </span>
    );
  }
  if (normalized === "FAILED") {
    return (
      <span className="status-pill failed">
        <AlertCircle size={13} /> Failed
      </span>
    );
  }
  return (
    <span className="status-pill checking">
      <Clock size={13} /> Checking
    </span>
  );
}

function FileExplorer({
  files,
  loading,
  viewingKey,
  checkingKey,
  onView,
  onCheckStatus
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("table");
  const [copiedKey, setCopiedKey] = useState(null);

  const counts = useMemo(() => {
    const summary = { ALL: files.length, COMPLETED: 0, PENDING: 0, FAILED: 0 };
    for (const file of files) {
      const normalized = normalizeReplicationStatus(file.replicationStatus);
      if (normalized === "COMPLETED") summary.COMPLETED += 1;
      else if (normalized === "FAILED") summary.FAILED += 1;
      else summary.PENDING += 1;
    }
    return summary;
  }, [files]);

  const filteredFiles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...files]
      .filter((file) => {
        const normalized = normalizeReplicationStatus(file.replicationStatus);
        if (statusFilter === "COMPLETED" && normalized !== "COMPLETED") return false;
        if (
          statusFilter === "PENDING" &&
          normalized !== "PENDING" &&
          normalized !== "CHECKING"
        ) {
          return false;
        }
        if (statusFilter === "FAILED" && normalized !== "FAILED") return false;

        if (!query) return true;
        const displayName = parseDisplayName(file.key).toLowerCase();
        return (
          displayName.includes(query) || file.key.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return new Date(b.lastModified || 0) - new Date(a.lastModified || 0);
        }
        if (sortBy === "oldest") {
          return new Date(a.lastModified || 0) - new Date(b.lastModified || 0);
        }
        if (sortBy === "largest") {
          return (b.size || 0) - (a.size || 0);
        }
        return parseDisplayName(a.key).localeCompare(parseDisplayName(b.key));
      });
  }, [files, searchQuery, statusFilter, sortBy]);

  const handleCopyKey = async (key) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section className="card explorer-card">
      <div className="explorer-toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Filter objects">
          {[
            { id: "ALL", label: "All", count: counts.ALL },
            { id: "COMPLETED", label: "Replicated", count: counts.COMPLETED },
            { id: "PENDING", label: "Pending", count: counts.PENDING },
            { id: "FAILED", label: "Failed", count: counts.FAILED }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              className={`filter-tab ${statusFilter === tab.id ? "active" : ""}`}
              onClick={() => setStatusFilter(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="tab-count">{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="toolbar-right">
          <div className="search-wrap">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Filter by name or key..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort objects"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="largest">Largest</option>
            <option value="name">Name (A–Z)</option>
          </select>

          <div className="segmented" role="group" aria-label="Layout view">
            <button
              type="button"
              className={`seg-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              title="Table view"
              aria-label="Table view"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className={`seg-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Card view"
              aria-label="Card view"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      {loading && files.length === 0 ? (
        <div className="skeleton-wrap" aria-label="Loading objects">
          <div className="skeleton-line" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="empty-box">
          <div className="empty-icon-wrap">
            <FolderOpen size={20} />
          </div>
          <h3>
            {files.length === 0
              ? "No files uploaded yet"
              : "No matching files"}
          </h3>
          <p>
            {files.length === 0
              ? "Select or drop a file above to store it in S3."
              : "Try adjusting your search or filter selection."}
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className="table-wrap">
          <table className="object-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Size</th>
                <th>Last Modified</th>
                <th>Replication</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map((file, index) => {
                const displayName = parseDisplayName(file.key);
                const isViewing = viewingKey === file.key;
                const isChecking = checkingKey === file.key;
                const isCopied = copiedKey === file.key;

                return (
                  <tr
                    key={file.key}
                    style={{ animationDelay: `${Math.min(index, 8) * 25}ms` }}
                  >
                    <td>
                      <div className="file-cell">
                        <FileTypeIcon filename={displayName} />
                        <div className="file-meta">
                          <div className="file-title">{displayName}</div>
                          <div className="file-key-sub">
                            <span className="file-key-text" title={file.key}>
                              {file.key}
                            </span>
                            <button
                              type="button"
                              className="copy-btn"
                              onClick={() => handleCopyKey(file.key)}
                              title="Copy S3 key"
                              aria-label="Copy S3 key"
                            >
                              {isCopied ? <Check size={12} /> : <Copy size={12} />}
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="mono-text">{formatBytes(file.size)}</td>

                    <td className="mono-text">
                      {formatRelativeTime(file.lastModified)}
                    </td>

                    <td>
                      <StatusPill status={file.replicationStatus} />
                    </td>

                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn-row primary"
                          onClick={() => onView(file.key)}
                          disabled={isViewing}
                        >
                          {isViewing ? (
                            <Loader2 size={13} className="spin" />
                          ) : (
                            <Eye size={13} />
                          )}
                          View
                        </button>

                        <button
                          type="button"
                          className="btn-row"
                          onClick={() => onCheckStatus(file.key)}
                          disabled={isChecking}
                        >
                          {isChecking ? (
                            <Loader2 size={13} className="spin" />
                          ) : (
                            <ShieldCheck size={13} />
                          )}
                          Inspect
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="object-cards">
          {filteredFiles.map((file, index) => {
            const displayName = parseDisplayName(file.key);
            const isViewing = viewingKey === file.key;
            const isChecking = checkingKey === file.key;

            return (
              <article
                key={file.key}
                className="object-card"
                style={{ animationDelay: `${Math.min(index, 8) * 25}ms` }}
              >
                <div className="object-card-top">
                  <FileTypeIcon filename={displayName} />
                  <StatusPill status={file.replicationStatus} />
                </div>

                <div>
                  <div className="file-title">{displayName}</div>
                  <div className="file-key-sub">
                    <span className="file-key-text" title={file.key}>
                      {file.key}
                    </span>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => handleCopyKey(file.key)}
                      title="Copy S3 key"
                    >
                      {copiedKey === file.key ? (
                        <Check size={12} />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="object-card-foot">
                  <span>{formatBytes(file.size)}</span>
                  <span>{formatRelativeTime(file.lastModified)}</span>
                </div>

                <div className="action-group">
                  <button
                    type="button"
                    className="btn-row primary"
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => onView(file.key)}
                    disabled={isViewing}
                  >
                    {isViewing ? (
                      <Loader2 size={13} className="spin" />
                    ) : (
                      <Eye size={13} />
                    )}
                    View
                  </button>

                  <button
                    type="button"
                    className="btn-row"
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => onCheckStatus(file.key)}
                    disabled={isChecking}
                  >
                    {isChecking ? (
                      <Loader2 size={13} className="spin" />
                    ) : (
                      <ShieldCheck size={13} />
                    )}
                    Inspect
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default FileExplorer;

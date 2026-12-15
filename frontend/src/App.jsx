import { useCallback, useEffect, useState } from "react";
import { Cloud, Moon, Radio, RefreshCw, Sun } from "lucide-react";

import "./App.css";
import ReplicationHero from "./components/ReplicationHero";
import UploadDropzone from "./components/UploadDropzone";
import FileExplorer from "./components/FileExplorer";
import ReplicationModal from "./components/ReplicationModal";
import ToastContainer from "./components/ToastContainer";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("cloudvault-ui-theme") || "light";
  });
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [viewingKey, setViewingKey] = useState(null);
  const [checkingKey, setCheckingKey] = useState(null);
  const [inspection, setInspection] = useState(null);
  const [autoSync, setAutoSync] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState("");
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cloudvault-ui-theme", theme);
  }, [theme]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (text, type = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const fetchFiles = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) setLoading(true);
        const response = await fetch(`${API}/api/files`);
        if (!response.ok) {
          throw new Error("Unable to fetch files from backend");
        }
        const data = await response.json();
        setFiles(Array.isArray(data) ? data : []);
        setLastSyncedAt(
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
          })
        );
      } catch (error) {
        if (!silent) {
          pushToast(error.message || "Failed to load files", "error");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    let active = true;

    const loadInitialFiles = async () => {
      try {
        const response = await fetch(`${API}/api/files`);
        if (!response.ok) {
          throw new Error("Unable to fetch files from backend");
        }
        const data = await response.json();
        if (!active) return;
        setFiles(Array.isArray(data) ? data : []);
        setLastSyncedAt(
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
          })
        );
      } catch (error) {
        if (active) {
          pushToast(error.message || "Failed to load files", "error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInitialFiles();

    return () => {
      active = false;
    };
  }, [pushToast]);

  useEffect(() => {
    if (!autoSync) return undefined;
    const timer = setInterval(() => {
      fetchFiles({ silent: true });
    }, 8000);
    return () => clearInterval(timer);
  }, [autoSync, fetchFiles]);

  const handleUpload = () => {
    if (!selectedFile || uploading) return;

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("file", selectedFile);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API}/api/files/upload`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percent);
      }
    };

    xhr.onload = async () => {
      try {
        const result = JSON.parse(xhr.responseText || "{}");
        if (xhr.status < 200 || xhr.status >= 300) {
          throw new Error(result.message || "File upload failed");
        }

        pushToast(`Uploaded "${selectedFile.name}"`, "success");
        setSelectedFile(null);
        const inputEl = document.getElementById("fileInput");
        if (inputEl) inputEl.value = "";
        await fetchFiles();
      } catch (error) {
        pushToast(error.message || "File upload failed", "error");
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    };

    xhr.onerror = () => {
      pushToast("Network error during upload", "error");
      setUploading(false);
      setUploadProgress(0);
    };

    xhr.send(formData);
  };

  const handleView = async (key) => {
    try {
      setViewingKey(key);
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to open file");
      }
      window.open(result.url, "_blank", "noopener,noreferrer");
    } catch (error) {
      pushToast(error.message || "Could not open file", "error");
    } finally {
      setViewingKey(null);
    }
  };

  const handleCheckStatus = async (key) => {
    try {
      setCheckingKey(key);
      const response = await fetch(
        `${API}/api/files/status?key=${encodeURIComponent(key)}`
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Could not inspect replication");
      }
      setInspection(result);
    } catch (error) {
      pushToast(error.message || "Replication check failed", "error");
    } finally {
      setCheckingKey(null);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-group">
            <div className="brand-mark">
              <Cloud size={18} />
            </div>
            <div className="brand-text">
              <h2 className="brand-title">CloudVault</h2>
              <span className="brand-divider">/</span>
              <p className="brand-subtitle">S3 Replication</p>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="region-chip">ap-south-1 → ap-southeast-1</span>

            <button
              type="button"
              className={`btn-outline ${autoSync ? "active" : ""}`}
              onClick={() => {
                setAutoSync((prev) => {
                  const next = !prev;
                  pushToast(
                    next ? "Auto-sync enabled (every 8s)" : "Auto-sync paused",
                    "info"
                  );
                  return next;
                });
              }}
              title="Automatically refresh replication status every 8 seconds"
            >
              <Radio size={14} className={autoSync ? "spin" : ""} />
              {autoSync ? "Auto-sync on" : "Auto-sync"}
            </button>

            <button
              type="button"
              className="btn-outline"
              onClick={() => fetchFiles()}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? "spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              className="btn-outline btn-icon"
              onClick={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <ReplicationHero
          files={files}
          lastSyncedAt={lastSyncedAt}
          autoSync={autoSync}
        />

        <UploadDropzone
          selectedFile={selectedFile}
          onSelectFile={setSelectedFile}
          onUpload={handleUpload}
          uploading={uploading}
          uploadProgress={uploadProgress}
          onValidationError={(msg) => pushToast(msg, "error")}
        />

        <FileExplorer
          files={files}
          loading={loading}
          viewingKey={viewingKey}
          checkingKey={checkingKey}
          onView={handleView}
          onCheckStatus={handleCheckStatus}
        />
      </main>

      <footer className="app-footer">
        <span>CloudVault · Amazon S3 Cross-Region Replication</span>
        <span>Source: ap-south-1 · Destination: ap-southeast-1</span>
      </footer>

      <ReplicationModal
        inspection={inspection}
        onClose={() => setInspection(null)}
        onRecheck={handleCheckStatus}
        rechecking={Boolean(inspection && checkingKey === inspection.key)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;

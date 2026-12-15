import { useRef, useState } from "react";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { formatBytes } from "../utils/fileHelpers";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function UploadDropzone({
  selectedFile,
  onSelectFile,
  onUpload,
  uploading,
  uploadProgress,
  onValidationError
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSetFile = (file) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE_BYTES) {
      onValidationError("File exceeds the 10 MB upload limit.");
      return;
    }
    onSelectFile(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const droppedFile = event.dataTransfer?.files?.[0];
    validateAndSetFile(droppedFile);
  };

  const handleClear = () => {
    onSelectFile(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <section className="card upload-card">
      <div
        role="button"
        tabIndex={0}
        className={`dropzone ${isDragging ? "dragging" : ""}`}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id="fileInput"
          type="file"
          className="dropzone-input"
          disabled={uploading}
          onChange={(e) => validateAndSetFile(e.target.files?.[0] || null)}
        />

        <div className="dropzone-left">
          <div className="dropzone-icon">
            <Upload size={18} />
          </div>
          <div>
            <p className="dropzone-title">
              {isDragging ? (
                "Drop file to stage for upload"
              ) : (
                <>
                  Drag and drop a file to upload, or <span>choose file</span>
                </>
              )}
            </p>
            <p className="dropzone-hint">
              Uploads directly to Mumbai (ap-south-1) · Maximum file size 10 MB
            </p>
          </div>
        </div>

        <span className="btn-browse">Browse</span>
      </div>

      {selectedFile && (
        <div className="staged-file">
          <div className="staged-meta">
            <div className="file-icon">
              <FileText size={16} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="staged-name" title={selectedFile.name}>
                {selectedFile.name}
              </div>
              <div className="staged-size">{formatBytes(selectedFile.size)}</div>
            </div>
          </div>

          <div className="staged-actions">
            <button
              type="button"
              className="btn-clear"
              onClick={handleClear}
              disabled={uploading}
              aria-label="Remove selected file"
              title="Remove file"
            >
              <X size={16} />
            </button>

            <button
              type="button"
              className="btn-primary"
              onClick={onUpload}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <Loader2 size={15} className="spin" />
                  Uploading {uploadProgress}%
                </>
              ) : (
                <>
                  <Upload size={15} />
                  Upload File
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {uploading && (
        <div className="upload-progress">
          <div className="upload-progress-row">
            <span>Uploading to ap-south-1...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="upload-progress-track">
            <div
              className="upload-progress-fill"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default UploadDropzone;

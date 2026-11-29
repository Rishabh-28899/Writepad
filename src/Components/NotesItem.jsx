
import { useContext, useEffect, useRef, useState } from "react";
import DOMPurify from "dompurify";
import "./NotesItem.css";
import noteContext from "../context_notes/noteContext";
import Swal from "sweetalert2";

const NotesItem = ({ note, onEdit, onDelete }) => {

    const context = useContext(noteContext);

    const {
        togglePin,
        toggleFavourite,
        getAttachments,
        uploadAttachment,
        downloadAttachment,
        deleteAttachment
    } = context;

    const [attachments, setAttachments] = useState([]);
    const [loadingAttachments, setLoadingAttachments] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [attachmentError, setAttachmentError] = useState("");

    const fileInputRef = useRef(null);

    // GET NOTE ID
    const noteId = note.noteId ?? note.NoteId ?? note.id ?? note.Id;

    // PIN STATUS
    const isPinned = note.isPinned ?? note.IsPinned ?? false;

    // FAVOURITE STATUS
    const isFavourite =
        note.isFavourite ?? note.IsFavourite ?? false;

    // GET NOTE CONTENT
    const content =
        note.description ??
        note.content ??
        note.Content ??
        "No description available.";

    // SANITIZE HTML CONTENT
    const sanitizedContent = DOMPurify.sanitize(content);

    // LOAD ATTACHMENTS
    const loadAttachments = async () => {
        try {
            setAttachmentError("");

            const result = await getAttachments(noteId);

            setAttachments(result);

        } catch (error) {
            console.error("Get attachments error:", error);
            setAttachmentError("Unable to load attachments.");
        }
    };

    // LOAD ATTACHMENTS WHEN NOTE CHANGES
    useEffect(() => {
        let isActive = true;

        const fetchAttachments = async () => {
            try {
                const result = await getAttachments(noteId);

                if (isActive) {
                    setAttachments(result);
                    setAttachmentError("");
                }

            } catch (error) {
                console.error("Get attachments error:", error);

                if (isActive) {
                    setAttachmentError("Unable to load attachments.");
                }

            } finally {
                if (isActive) {
                    setLoadingAttachments(false);
                }
            }
        };

        fetchAttachments();

        return () => {
            isActive = false;
        };

    }, [noteId, getAttachments]);

    // HANDLE PIN
    const handlePin = async () => {
        try {
            await togglePin(noteId);
        } catch (error) {
            console.error("Pin operation failed:", error);
        }
    };

    // HANDLE FAVOURITE
    const handleFavourite = async () => {
        try {
            await toggleFavourite(noteId);
        } catch (error) {
            console.error("Favourite operation failed:", error);
        }
    };

    // OPEN FILE SELECTOR
    const handleChooseFile = () => {
        fileInputRef.current?.click();
    };

    // UPLOAD ATTACHMENT
    const handleUpload = async (event) => {

        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        try {
            setUploading(true);

            await uploadAttachment(noteId, file);

            await loadAttachments();

            await Swal.fire({
                title: "File Uploaded!",
                text: `${file.name} uploaded successfully.`,
                icon: "success"
            });

        } catch (error) {

            console.error("Attachment upload error:", error);

            await Swal.fire({
                title: "Upload Failed",
                text: error.message || "Unable to upload file.",
                icon: "error"
            });

        } finally {
            setUploading(false);

            // Allow selecting the same file again
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    // DOWNLOAD ATTACHMENT
    const handleDownload = async (attachment) => {

        const attachmentId =
            attachment.id ?? attachment.Id;

        const fileName =
            attachment.fileName ?? attachment.FileName;

        try {
            await downloadAttachment(attachmentId, fileName);

        } catch (error) {

            console.error("Attachment download error:", error);

            await Swal.fire({
                title: "Download Failed",
                text: error.message || "Unable to download file.",
                icon: "error"
            });
        }
    };

    // DELETE ATTACHMENT
    const handleDeleteAttachment = async (attachment) => {

        const attachmentId =
            attachment.id ?? attachment.Id;

        try {
            const deleted = await deleteAttachment(attachmentId);

            if (deleted) {
                await loadAttachments();
            }

        } catch (error) {

            console.error("Attachment delete error:", error);

            await Swal.fire({
                title: "Delete Failed",
                text: error.message || "Unable to delete attachment.",
                icon: "error"
            });
        }
    };

    // FORMAT FILE SIZE
    const formatFileSize = (bytes) => {

        if (!bytes || bytes <= 0) {
            return "0 Bytes";
        }

        if (bytes < 1024) {
            return `${bytes} Bytes`;
        }

        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    return (
        <article className={`wp-note-card ${isPinned ? "wp-note-pinned" : ""}`}>

            {/* CARD HEADER */}
            <div className="wp-note-card-header">

                <div className="wp-note-title-area">
                    <span className="wp-note-icon">▤</span>

                    <h3>
                        {note.title || note.Title || "Untitled Note"}
                    </h3>
                </div>

                {/* NOTE ACTIONS */}
                <div className="wp-note-actions">

                    {/* PIN BUTTON */}
                    <button
                        type="button"
                        className={`wp-note-pin ${isPinned ? "active" : ""}`}
                        title={isPinned ? "Unpin note" : "Pin note"}
                        aria-label={isPinned ? "Unpin note" : "Pin note"}
                        aria-pressed={isPinned}
                        onClick={handlePin}
                    >
                        {isPinned ? "📌" : "📍"}
                    </button>

                    {/* FAVOURITE BUTTON */}
                    <button
                        type="button"
                        className={`wp-note-favourite ${isFavourite ? "active" : ""}`}
                        title={
                            isFavourite
                                ? "Remove from favourites"
                                : "Add to favourites"
                        }
                        aria-label={
                            isFavourite
                                ? "Remove from favourites"
                                : "Add to favourites"
                        }
                        aria-pressed={isFavourite}
                        onClick={handleFavourite}
                    >
                        {isFavourite ? "❤️" : "🤍"}
                    </button>

                    {/* EDIT BUTTON */}
                    <button
                        type="button"
                        className="wp-note-edit"
                        title="Edit note"
                        aria-label="Edit note"
                        onClick={() => onEdit?.(note)}
                    >
                        ✏️
                    </button>

                    {/* DELETE BUTTON */}
                    <button
                        type="button"
                        className="wp-note-delete"
                        title="Delete note"
                        aria-label="Delete note"
                        onClick={() => onDelete?.(noteId)}
                    >
                        🗑️
                    </button>

                </div>

            </div>

            {/* NOTE CONTENT - RICH TEXT */}
            <div
                className="wp-note-card-content wp-note-rich-content"
                dangerouslySetInnerHTML={{
                    __html: sanitizedContent
                }}
            />

            {/* ATTACHMENTS SECTION */}
            <div
                className="wp-note-attachments"
                style={{
                    marginTop: "15px",
                    padding: "12px",
                    border: "1px solid #ddd",
                    borderRadius: "8px"
                }}
            >

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap"
                    }}
                >
                    <h4 style={{ margin: 0 }}>
                        📎 Attachments ({attachments.length})
                    </h4>

                    <button
                        type="button"
                        onClick={handleChooseFile}
                        disabled={uploading}
                    >
                        {uploading ? "Uploading..." : "+ Add File"}
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.gif,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv"
                        style={{ display: "none" }}
                        onChange={handleUpload}
                    />
                </div>

                {loadingAttachments && (
                    <p>Loading attachments...</p>
                )}

                {!loadingAttachments && attachmentError && (
                    <p style={{ color: "red" }}>
                        {attachmentError}
                    </p>
                )}

                {!loadingAttachments &&
                    !attachmentError &&
                    attachments.length === 0 && (
                        <p style={{ marginBottom: 0 }}>
                            No attachments yet.
                        </p>
                    )}

                {!loadingAttachments &&
                    attachments.map((attachment) => {

                        const attachmentId =
                            attachment.id ?? attachment.Id;

                        const fileName =
                            attachment.fileName ??
                            attachment.FileName ??
                            "Unnamed file";

                        const fileSize =
                            attachment.fileSize ??
                            attachment.FileSize ??
                            0;

                        return (
                            <div
                                key={attachmentId}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: "10px",
                                    flexWrap: "wrap",
                                    padding: "10px 0",
                                    borderTop: "1px solid #eee"
                                }}
                            >

                                <div style={{ minWidth: 0 }}>
                                    <div
                                        style={{
                                            overflowWrap: "anywhere",
                                            fontWeight: "500"
                                        }}
                                    >
                                        📄 {fileName}
                                    </div>

                                    <small>
                                        {formatFileSize(fileSize)}
                                    </small>
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        gap: "8px"
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDownload(attachment)
                                        }
                                    >
                                        Download
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDeleteAttachment(attachment)
                                        }
                                    >
                                        Delete
                                    </button>
                                </div>

                            </div>
                        );
                    })}

            </div>

            {/* NOTE TAG */}
            <div className="wp-note-card-footer">

                <span className="wp-note-tag">
                    #{note.tag || note.topic || note.Topic || "General"}
                </span>

            </div>

        </article>
    );
};

export default NotesItem;


import { useContext, useEffect, useState } from "react";
import noteContext from "../context_notes/noteContext";
import DOMPurify from "dompurify";
import "./RecycleBin.css";

const RecycleBin = () => {
    const {
        recycleBinNotes = [],
        getRecycleBinNotes,
        restoreNote,
        permanentDeleteNote
    } = useContext(noteContext);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchRecycleBin = async () => {
            try {
                setLoading(true);
                setError("");
                await getRecycleBinNotes();
            } catch (err) {
                console.error("Recycle Bin loading failed:", err);
                setError("Unable to load Recycle Bin notes.");
            } finally {
                setLoading(false);
            }
        };

        fetchRecycleBin();
    }, [getRecycleBinNotes]);

    if (loading) {
        return <div className="recycle-bin-message">Loading Recycle Bin...</div>;
    }

    if (error) {
        return <div className="recycle-bin-error">{error}</div>;
    }

    return (
        <div className="recycle-bin-container">
            <div className="recycle-bin-header">
                <div>
                    <h2>Recycle Bin</h2>
                    <p>Restore deleted notes or permanently remove them.</p>
                </div>

                <span className="recycle-bin-count">
                    {recycleBinNotes.length} Deleted
                </span>
            </div>

            {recycleBinNotes.length === 0 ? (
                <div className="recycle-bin-empty">
                    <h3>Recycle Bin is empty</h3>
                    <p>Notes you delete will appear here.</p>
                </div>
            ) : (
                <div className="recycle-bin-list">
                    {recycleBinNotes.map((note) => {
                        const id = note.noteId ?? note.NoteId ?? note.id ?? note.Id;
                        const title = note.title ?? note.Title ?? "Untitled";
                        const topic = note.topic ?? note.Topic ?? "General";
                        const content = note.content ?? note.Content ?? "";

                        return (
                            <div className="recycle-bin-card" key={id}>
                                <div className="recycle-bin-card-content">
                                    <h3>{title}</h3>
                                    <span className="recycle-bin-topic">{topic}</span>

                                    <div
                                        className="recycle-bin-note-content"
                                        dangerouslySetInnerHTML={{
                                            __html: DOMPurify.sanitize(content)
                                        }}
                                    />
                                </div>

                                <div className="recycle-bin-actions">
                                    <button
                                        className="restore-note-btn"
                                        onClick={() => restoreNote(id)}
                                    >
                                        Restore
                                    </button>

                                    <button
                                        className="permanent-delete-btn"
                                        onClick={() => permanentDeleteNote(id)}
                                    >
                                        Delete Permanently
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default RecycleBin;

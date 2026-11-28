
import { useContext } from "react";
import DOMPurify from "dompurify";
import "./NotesItem.css";
import noteContext from "../context_notes/noteContext";

const NotesItem = ({ note, onEdit, onDelete }) => {

    const context = useContext(noteContext);

    const { togglePin, toggleFavourite } = context;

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




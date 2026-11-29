
import { useState, useCallback } from "react";
import { apiRequest } from "../Services/apiClient";
import noteContext from "./noteContext";
import Swal from "sweetalert2";

const HOST = "https://localhost:7067";

const NoteState = (props) => {

    const [notes, setNotes] = useState([]);
    const [recycleBinNotes, setRecycleBinNotes] = useState([]);

    // GET NOTE ID
    const getNoteId = (note) =>
        note.noteId ?? note.NoteId ?? note.id ?? note.Id;

    // CLEAR NOTES
    const clearNotes = useCallback(() => {
        setNotes([]);
        setRecycleBinNotes([]);
    }, []);

    // GET NOTES
    const getNotes = useCallback(async () => {

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            console.error("Access token is missing!");
            clearNotes();
            return [];
        }

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes/all`,
                { method: "GET" }
            );

            console.log("Get Notes API Status:", response.status);

            const result = await response.json();

            console.log("Get Notes API Response:", result);

            if (!response.ok || !result.success) {

                if (
                    (response.status === 401 ||
                        response.status === 403) &&
                    localStorage.getItem("accessToken") === accessToken
                ) {
                    clearNotes();
                }

                throw new Error(
                    result.message || "Unable to retrieve notes."
                );
            }

            const noteList = Array.isArray(result.data)
                ? result.data
                : [];

            setNotes(noteList);

            return noteList;

        } catch (error) {
            console.error("Get notes error:", error);
            throw error;
        }

    }, [clearNotes]);

    // GET RECYCLE BIN NOTES
    const getRecycleBinNotes = useCallback(async () => {

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            setRecycleBinNotes([]);
            throw new Error("Please log in to view Recycle Bin.");
        }

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes/recycle-bin`,
                { method: "GET" }
            );

            const result = await response.json();

            console.log("Recycle Bin API Status:", response.status);
            console.log("Recycle Bin API Response:", result);

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to retrieve Recycle Bin."
                );
            }

            const deletedNotes = Array.isArray(result.data)
                ? result.data
                : [];

            setRecycleBinNotes(deletedNotes);

            return deletedNotes;

        } catch (error) {
            console.error("Get Recycle Bin error:", error);
            throw error;
        }

    }, []);

    // ADD NOTE
    const addNote = async (title, content, topic) => {

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            throw new Error("Please log in before adding a note.");
        }

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        title,
                        content,
                        topic
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to add note."
                );
            }

            await getNotes();

            await Swal.fire({
                title: "Note Added!",
                text: "Your note was saved successfully.",
                icon: "success",
                confirmButtonText: "OK"
            });

            return true;

        } catch (error) {
            await Swal.fire({
                title: "Unable to Add Note",
                text: error.message || "Something went wrong.",
                icon: "error"
            });

            throw error;
        }
    };

    // UPDATE NOTE
    const updateNote = async (id, title, description, tag) => {

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            throw new Error("Please log in before updating a note.");
        }

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes/${id}`,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        Title: title,
                        Content: description,
                        Topic: tag
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to update note."
                );
            }

            await getNotes();

            await Swal.fire({
                title: "Note Updated!",
                text: "Your changes have been saved.",
                icon: "success",
                confirmButtonText: "OK"
            });

            return true;

        } catch (error) {
            await Swal.fire({
                title: "Unable to Update Note",
                text: error.message || "Something went wrong.",
                icon: "error"
            });

            throw error;
        }
    };

    // SOFT DELETE NOTE
    const deleteNote = async (id) => {

        const confirmation = await Swal.fire({
            title: "Move to Recycle Bin?",
            text: "You can restore this note from the Recycle Bin.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            confirmButtonText: "Move to Recycle Bin",
            cancelButtonText: "Cancel"
        });

        if (!confirmation.isConfirmed) {
            return false;
        }

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            clearNotes();
            throw new Error("Please log in before deleting a note.");
        }

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes/${id}`,
                { method: "DELETE" }
            );

            let result = null;

            if (response.status !== 204) {
                result = await response.json().catch(() => null);
            }

            if (!response.ok || result?.success === false) {
                throw new Error(
                    result?.message || "Unable to move note to Recycle Bin."
                );
            }

            setNotes(previousNotes =>
                previousNotes.filter(note =>
                    String(getNoteId(note)) !== String(id)
                )
            );

            await getNotes();

            await Swal.fire({
                title: "Moved to Recycle Bin!",
                text: "Your note can be restored from the Recycle Bin.",
                icon: "success",
                confirmButtonText: "OK"
            });

            return true;

        } catch (error) {
            await Swal.fire({
                title: "Unable to Delete Note",
                text: error.message || "Something went wrong.",
                icon: "error"
            });

            throw error;
        }
    };

    // RESTORE NOTE
    const restoreNote = async (id) => {

        const confirmation = await Swal.fire({
            title: "Restore this note?",
            text: "The note will be moved back to your active Notes.",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, restore",
            cancelButtonText: "Cancel"
        });

        if (!confirmation.isConfirmed) {
            return false;
        }

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes/${id}/restore`,
                { method: "PUT" }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to restore note."
                );
            }

            setRecycleBinNotes(previousNotes =>
                previousNotes.filter(note =>
                    String(getNoteId(note)) !== String(id)
                )
            );

            await getNotes();

            await Swal.fire({
                title: "Note Restored!",
                text: "Your note is back in your active Notes.",
                icon: "success"
            });

            return true;

        } catch (error) {
            await Swal.fire({
                title: "Unable to Restore Note",
                text: error.message || "Something went wrong.",
                icon: "error"
            });

            throw error;
        }
    };

    // PERMANENTLY DELETE NOTE
    const permanentDeleteNote = async (id) => {

        const confirmation = await Swal.fire({
            title: "Delete permanently?",
            text: "This note will be permanently removed and cannot be restored.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            confirmButtonText: "Delete Permanently",
            cancelButtonText: "Cancel"
        });

        if (!confirmation.isConfirmed) {
            return false;
        }

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes/${id}/permanent`,
                { method: "DELETE" }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to permanently delete note."
                );
            }

            setRecycleBinNotes(previousNotes =>
                previousNotes.filter(note =>
                    String(getNoteId(note)) !== String(id)
                )
            );

            await Swal.fire({
                title: "Permanently Deleted!",
                text: "The note has been permanently removed.",
                icon: "success"
            });

            return true;

        } catch (error) {
            await Swal.fire({
                title: "Unable to Delete Note",
                text: error.message || "Something went wrong.",
                icon: "error"
            });

            throw error;
        }
    };

    // COMMON FUNCTION: PIN / FAVOURITE
    const toggleNoteStatus = async (id, action) => {

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            throw new Error("Please log in before changing note status.");
        }

        const endpoint = action === "pin" ? "pin" : "favourite";

        try {
            const response = await apiRequest(
                `${HOST}/api/Notes/${id}/${endpoint}`,
                { method: "PUT" }
            );

            const result = await response.json();

            console.log(`${action} API Status:`, response.status);
            console.log(`${action} API Response:`, result);

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message ||
                    `Unable to update note ${action} status.`
                );
            }

            const updatedNote = result.data;

            setNotes(previousNotes =>
                previousNotes.map(note =>
                    String(getNoteId(note)) === String(id)
                        ? { ...note, ...updatedNote }
                        : note
                )
            );

            return true;

        } catch (error) {
            console.error(`Toggle ${action} error:`, error);

            await Swal.fire({
                title: `Unable to Update ${action}`,
                text: error.message || "Something went wrong.",
                icon: "error"
            });

            throw error;
        }
    };

    // TOGGLE PIN
    const togglePin = async (id) => {
        return await toggleNoteStatus(id, "pin");
    };

    // TOGGLE FAVOURITE
    const toggleFavourite = async (id) => {
        return await toggleNoteStatus(id, "favourite");
    };

    // =========================================
    // FILE ATTACHMENT FUNCTIONS
    // =========================================

    // GET ATTACHMENTS FOR A NOTE
    const getAttachments = useCallback(async (noteId) => {

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            throw new Error("Please log in to view attachments.");
        }

        const response = await apiRequest(
            `${HOST}/api/Attachments/note/${noteId}`,
            { method: "GET" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to retrieve attachments."
            );
        }

        return Array.isArray(result.data) ? result.data : [];

    }, []);

    // UPLOAD ATTACHMENT
    const uploadAttachment = async (noteId, file) => {

        if (!localStorage.getItem("accessToken")) {
            throw new Error("Please log in before uploading a file.");
        }

        const formData = new FormData();

        formData.append("file", file);

        const response = await apiRequest(
            `${HOST}/api/Attachments/${noteId}/upload`,
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to upload attachment."
            );
        }

        return result.data;
    };

    // DOWNLOAD ATTACHMENT
    const downloadAttachment = async (attachmentId, fileName) => {

        if (!localStorage.getItem("accessToken")) {
            throw new Error("Please log in before downloading a file.");
        }

        const response = await apiRequest(
            `${HOST}/api/Attachments/${attachmentId}/download`,
            { method: "GET" }
        );

        if (!response.ok) {
            const errorResult = await response.json().catch(() => null);

            throw new Error(
                errorResult?.message || "Unable to download attachment."
            );
        }

        // Download response as binary data
        const blob = await response.blob();

        const downloadUrl = window.URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = downloadUrl;
        link.download = fileName || "attachment";
        document.body.appendChild(link);

        link.click();

        link.remove();

        window.URL.revokeObjectURL(downloadUrl);

        return true;
    };

    // DELETE ATTACHMENT
    const deleteAttachment = async (attachmentId) => {

        const confirmation = await Swal.fire({
            title: "Delete attachment?",
            text: "This file will be permanently deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            confirmButtonText: "Delete",
            cancelButtonText: "Cancel"
        });

        if (!confirmation.isConfirmed) {
            return false;
        }

        const response = await apiRequest(
            `${HOST}/api/Attachments/${attachmentId}`,
            { method: "DELETE" }
        );

        let result = null;

        if (response.status !== 204) {
            result = await response.json().catch(() => null);
        }

        if (!response.ok || result?.success === false) {
            throw new Error(
                result?.message || "Unable to delete attachment."
            );
        }

        await Swal.fire({
            title: "Attachment Deleted!",
            text: "The file has been deleted successfully.",
            icon: "success"
        });

        return true;
    };

    return (
        <noteContext.Provider
            value={{
                notes,
                recycleBinNotes,
                getNotes,
                getRecycleBinNotes,
                addNote,
                updateNote,
                deleteNote,
                restoreNote,
                permanentDeleteNote,
                togglePin,
                toggleFavourite,
                getAttachments,
                uploadAttachment,
                downloadAttachment,
                deleteAttachment,
                clearNotes
            }}
        >
            {props.children}
        </noteContext.Provider>
    );
};

export default NoteState;





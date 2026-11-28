
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import noteContext from "../context_notes/noteContext";
import RichTextEditor from "../RichTextEditor";

const AddNote = () => {

    const { addNote } = useContext(noteContext);

    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [topic, setTopic] = useState("");
    const [loading, setLoading] = useState(false);

    // HANDLE FORM SUBMISSION
    const handleSubmit = async (e) => {

        e.preventDefault();

        // VALIDATE RICH TEXT CONTENT
        const plainContent = content
            .replace(/<[^>]*>/g, "")
            .trim();

        if (!plainContent) {
            alert("Please enter note content.");
            return;
        }

        try {

            setLoading(true);

            // SAVE NOTE
            await addNote(title, content, topic);

            // CLEAR FORM
            setTitle("");
            setContent("");
            setTopic("");

            // NAVIGATE TO NOTES DASHBOARD
            navigate("/notes", { replace: true });

        } catch (error) {

            console.error("Error adding note:", error);

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="container">

            <h2 className="my-3">
                Add Note
            </h2>

            <form onSubmit={handleSubmit}>

                {/* TITLE */}
                <div className="mb-3">

                    <label
                        htmlFor="title"
                        className="form-label"
                    >
                        Title
                    </label>

                    <input
                        type="text"
                        className="form-control"
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                </div>

                {/* RICH TEXT CONTENT */}
                <div className="mb-3">

                    <label className="form-label">
                        Content
                    </label>

                    <RichTextEditor
                        value={content}
                        onChange={setContent}
                    />

                </div>

                {/* TOPIC */}
                <div className="mb-3">

                    <label
                        htmlFor="topic"
                        className="form-label"
                    >
                        Topic
                    </label>

                    <input
                        type="text"
                        className="form-control"
                        id="topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />

                </div>

                {/* SUBMIT */}
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                >
                    {loading ? "Saving..." : "Add Note"}
                </button>

            </form>

        </div>
    );
};

export default AddNote;

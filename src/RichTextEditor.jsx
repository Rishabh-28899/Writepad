
import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import "./RichTextEditor.css";

const RichTextEditor = ({ value, onChange }) => {

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TextAlign.configure({
                types: ["heading", "paragraph"]
            }),
            Link.configure({
                openOnClick: false,
                autolink: true
            })
        ],

        content: value || "",

        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        }
    });

    // UPDATE EDITOR WHEN VALUE CHANGES
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value || "");
        }
    }, [editor, value]);

    if (!editor) {
        return <p>Loading editor...</p>;
    }

    const setLink = () => {
        const previousUrl = editor.getAttributes("link").href;
        const url = window.prompt("Enter URL", previousUrl);

        if (url === null) return;

        if (url === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
        }

        editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    };

    return (
        <div className="wp-rich-editor">

            <div className="wp-editor-toolbar">

                <button
                    type="button"
                    className={editor.isActive("bold") ? "active" : ""}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                >
                    B
                </button>

                <button
                    type="button"
                    className={editor.isActive("italic") ? "active" : ""}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                    I
                </button>

                <button
                    type="button"
                    className={editor.isActive("underline") ? "active" : ""}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                >
                    U
                </button>

                <button
                    type="button"
                    className={editor.isActive("heading", { level: 1 }) ? "active" : ""}
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                >
                    H1
                </button>

                <button
                    type="button"
                    className={editor.isActive("heading", { level: 2 }) ? "active" : ""}
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                >
                    H2
                </button>

                <button
                    type="button"
                    className={editor.isActive("bulletList") ? "active" : ""}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                >
                    • List
                </button>

                <button
                    type="button"
                    className={editor.isActive("orderedList") ? "active" : ""}
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                >
                    1. List
                </button>

                <button
                    type="button"
                    onClick={() => editor.chain().focus().setTextAlign("left").run()}
                >
                    Left
                </button>

                <button
                    type="button"
                    onClick={() => editor.chain().focus().setTextAlign("center").run()}
                >
                    Center
                </button>

                <button
                    type="button"
                    onClick={() => editor.chain().focus().setTextAlign("right").run()}
                >
                    Right
                </button>

                <button
                    type="button"
                    className={editor.isActive("link") ? "active" : ""}
                    onClick={setLink}
                >
                    Link
                </button>

            </div>

            <EditorContent editor={editor} />

        </div>
    );
};

export default RichTextEditor;

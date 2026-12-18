import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import {
    getComments,
    createComment,
    updateComment,
    deleteComment
} from "../services/comment.service";

function CommentSection({ postId, onCommentAdded }) {
    const [comments, setComments] = useState([]);
    const [showAllComments, setShowAllComments] = useState(false);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editText, setEditText] = useState("");
    const { user } = useAuth();

    // Fetch comments
    useEffect(() => {
        const fetchComments = async () => {
            try {
                const response = await getComments(postId);
                setComments(response.comments);
            } catch {
                setError("Failed to load comments");
            } finally {
                setLoading(false);
            }
        };

        fetchComments();
    }, [postId]);

    // Add comment
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!text.trim()) return;

        try {
            const response = await createComment(postId, text);

            setComments((prev) => [
                response.comment,
                ...prev
            ]);

            onCommentAdded();

            setText("");
            setError("");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to add comment"
            );
        }
    };

    const handleEditClick = (comment) => {
        setEditingCommentId(comment._id);
        setEditText(comment.text);
    };

    const handleUpdateComment = async (commentId) => {
        if (!editText.trim()) return;

        try {
            const response = await updateComment(commentId, editText);

            setComments((prev) =>
                prev.map((comment) =>
                    comment._id === commentId
                        ? response.comment
                        : comment
                )
            );

            setEditingCommentId(null);
            setEditText("");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update comment"
            );
        }
    };

    const handleDeleteComment = async (commentId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this comment?"
        );

        if (!confirmDelete) return;

        try {
            await deleteComment(commentId);

            setComments((prev) =>
                prev.filter((comment) => comment._id !== commentId)
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete comment"
            );
        }
    };

    return (
        <section className="comment-section mt-4 border-t border-gray-800 pt-4">

            <h3 className="mb-3 font-semibold text-white">
                Comments ({comments.length})
            </h3>

            <form onSubmit={handleSubmit} className="flex gap-2">

                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write a comment..."
                    className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-[#222] px-3 py-2 text-white"
                />

                <button
                    type="submit"
                    disabled={!text.trim()}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                >
                    Post
                </button>

            </form>

            {error && (
                <p className="mt-2 text-sm text-red-500">
                    {error}
                </p>
            )}

            <div className="mt-4 space-y-3">

                {loading ? (
                    <p className="text-sm text-gray-400">
                        Loading comments...
                    </p>
                ) : comments.length === 0 ? (
                    <p className="text-sm text-gray-400">
                        No comments yet.
                    </p>
                ) : (
                    <>
                        {comments.length > 1 && (
                            <button
                                type="button"
                                className="comment-toggle"
                                onClick={() => setShowAllComments((previous) => !previous)}
                                aria-expanded={showAllComments}
                                aria-controls={`comments-${postId}`}
                            >
                                {showAllComments
                                    ? "Hide comments"
                                    : `View all ${comments.length} comments`}
                            </button>
                        )}

                        <div id={`comments-${postId}`}>
                            {(showAllComments ? comments : comments.slice(0, 1)).map((comment) => (
                                <div
                                    key={comment._id}
                                    className="comment-item rounded-lg bg-[#202020] p-3"
                                >
                                    <p className="text-sm font-semibold text-white">
                                        {comment.user?.username || "User"}
                                    </p>

                                    {editingCommentId === comment._id ? (
                                        <div className="mt-2 flex gap-2">
                                            <input
                                                type="text"
                                                value={editText}
                                                onChange={(e) => setEditText(e.target.value)}
                                                className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-[#151515] px-3 py-2 text-white"
                                            />

                                            <button
                                                onClick={() => handleUpdateComment(comment._id)}
                                                className="rounded-lg bg-blue-600 px-3 py-2 text-white"
                                            >
                                                Save
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setEditingCommentId(null);
                                                    setEditText("");
                                                }}
                                                className="rounded-lg bg-gray-700 px-3 py-2 text-white"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <p className="mt-1 text-sm text-gray-300">
                                                {comment.text}
                                            </p>

                                            {user &&
                                                String(comment.user?._id || comment.user) ===
                                                String(user.id || user._id) && (
                                                    <div className="mt-2 flex gap-3">
                                                        <button
                                                            onClick={() => handleEditClick(comment)}
                                                            className="text-xs text-blue-400 hover:text-blue-300"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            onClick={() => handleDeleteComment(comment._id)}
                                                            className="text-xs text-red-500 hover:text-red-400"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </>
                )}

            </div>

        </section>
    );
}

export default CommentSection;
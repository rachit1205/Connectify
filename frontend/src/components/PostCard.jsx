import { useState, useEffect } from "react";
import { likePost, unlikePost } from "../services/post.service";
import CommentSection from "./commentSection";
import {
    savePost,
    unsavePost,
    checkSavedPost
} from "../services/savedPost.service";

import { deletePost } from "../services/post.service";
import useAuth from "../hooks/useAuth";

function PostCard({ post, onPostDeleted }) {
    const { user } = useAuth();

    const [isLiked, setIsLiked] = useState(post.isLiked || false);
    const [totalLikes, setTotalLikes] = useState(post.totalLikes || 0);
    const [loading, setLoading] = useState(false);
    const [totalComments, setTotalComments] = useState(post.totalComments || 0);
    const [isSaved, setIsSaved] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);

    useEffect(() => {
        const checkPostSaved = async () => {
            try {
                const response = await checkSavedPost(post._id);
                setIsSaved(response.isSaved);
            } catch (error) {
                console.error("Check saved post error:", error);
            }
        };

        checkPostSaved();
    }, [post._id]);

    const handleLike = async () => {
            if (loading) return;

            try {
                setLoading(true);

                if (isLiked) {
                    await unlikePost(post._id);
                    setIsLiked(false);
                    setTotalLikes((prev) => prev - 1);
                } else {
                    await likePost(post._id);
                    setIsLiked(true);
                    setTotalLikes((prev) => prev + 1);
                }

            } catch (error) {
                console.error("Like error:", error);
            } finally {
                setLoading(false);
            }
    };

    const handleSave = async () => {
        if (saveLoading) return;

        try {
            setSaveLoading(true);

            if (isSaved) {
                await unsavePost(post._id);
                setIsSaved(false);
            } else {
                await savePost(post._id);
                setIsSaved(true);
            }
        } catch (error) {
            console.error("Save post error:", error);
        } finally {
            setSaveLoading(false);
        }
    };

    const handleDelete = async () => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) return;

        try {
            await deletePost(post._id);

            if (onPostDeleted) {
                onPostDeleted(post._id);
            }

        } catch (error) {
            console.error("Delete post error:", error);
            alert(error.response?.data?.message || "Failed to delete post");
        }
    };

    return (
        <article className="post-card w-full max-w-xl mx-auto mb-6 overflow-hidden rounded-2xl border border-gray-800 bg-[#151515] shadow-lg">

            {/* User Information */}
            <div className="post-author flex items-center justify-between p-4">

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white font-bold">
                    {post.user?.name?.charAt(0).toUpperCase()}
                </div>

                <div>
                    <h3 className="font-semibold text-white">
                        {post.user?.name}
                    </h3>

                    <p className="text-sm text-gray-400">
                        @{post.user?.username}
                    </p>
                </div>

                {user &&
                    String(post.user?._id || post.user?.id || post.user) ===
                        String(user.id || user._id) && (
                    <button
                        onClick={handleDelete}
                        className="rounded-lg bg-red-600/20 px-3 py-2 text-sm text-red-500 hover:bg-red-600 hover:text-white transition"
                    >
                        🗑️ Delete
                    </button>
                )}

            </div>

            {/* Post Image */}
            <img
                src={post.image?.url}
                alt="Post"
                className="w-full aspect-square object-cover"
            />

            {/* Post Details */}
            <div className="p-4">

                <p className="mb-4 text-gray-200">
                    {post.caption}
                </p>

                {/* Post Statistics */}
                <div className="flex gap-6 border-t border-gray-800 pt-4 text-sm">

                    <button
                        onClick={handleLike}
                        disabled={loading}
                        className={`transition ${
                            isLiked ? "text-red-500" : "text-gray-400"
                        }`}
                    >
                        {isLiked ? "❤️" : "🤍"} {totalLikes}
                    </button>

                    <span className="text-blue-400">
                        💬 {totalComments}
                    </span>

                    <span className="text-gray-300">
                        ↗️ {post.totalShares}
                    </span>

                    <button
                        onClick={handleSave}
                        disabled={saveLoading}
                        className={`transition ${
                            isSaved
                                ? "text-blue-500"
                                : "text-gray-400 hover:text-blue-400"
                        }`}
                    >
                        {isSaved ? "🔖 Saved" : "🔖 Save"}
                    </button>

                    <CommentSection
                        postId={post._id}
                        onCommentAdded={() => {
                            setTotalComments((prev) => prev + 1);
                        }}
                    />

                </div>

            </div>

        </article>
    );
}

export default PostCard;
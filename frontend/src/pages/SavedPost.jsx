import { useState, useEffect } from "react";

import { getSavedPosts } from "../services/savedPost.service";

import {unsavePost} from "../services/savedPost.service";

function SavedPosts() {
    const [savedPosts, setSavedPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSavedPosts = async () => {
            try {
                setLoading(true);

                const response = await getSavedPosts();

                setSavedPosts(response.savedPosts);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load saved posts"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSavedPosts();
    }, []);

    const handleUnsave = async (postId) => {
        try {
            await unsavePost(postId);

            setSavedPosts((prev) =>
                prev.filter((item) => item.post?._id !== postId)
            );

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to remove saved post"
            );
        }
    };

    if (loading) {
        return (
            <p className="py-10 text-center text-gray-400">
                Loading saved posts...
            </p>
        );
    }

    if (error) {
        return (
            <p className="py-10 text-center text-red-500">
                {error}
            </p>
        );
    }

    return (
        <section className="mx-auto w-full max-w-2xl px-4 py-8">

            {/* Page Heading */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">
                    Saved Posts
                </h1>

                <p className="mt-1 text-sm text-gray-400">
                    Your collection of saved posts.
                </p>
            </div>

            {/* Empty State */}
            {savedPosts.length === 0 ? (
                <p className="py-10 text-center text-gray-400">
                    You haven't saved any posts yet.
                </p>
            ) : (

                /* Saved Posts List */
                <div className="flex flex-col gap-6">

                    {savedPosts.map((savedItem) => {
                        const post = savedItem.post;

                        if (!post) return null;

                        return (
                            <article
                                key={savedItem._id}
                                className="overflow-hidden rounded-2xl border border-gray-800 bg-[#151515]"
                            >

                                {/* User Information */}
                                <div className="flex items-center gap-3 p-4">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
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
                                </div>

                                {/* Post Image */}
                                <img
                                    src={post.image?.url}
                                    alt="Saved post"
                                    className="aspect-square w-full object-cover"
                                />

                                {/* Post Caption */}
                                <div className="p-4">

                                    <p className="mb-4 text-gray-200">
                                        {post.caption}
                                    </p>

                                    <button
                                        onClick={() => handleUnsave(post._id)}
                                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                                    >
                                        🔖 Remove from Saved
                                    </button>

                                </div>

                            </article>
                        );
                    })}

                </div>
            )}

        </section>
    );
}

export default SavedPosts;
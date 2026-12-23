import { useState, useEffect } from "react";
import { getFeed } from "../services/post.service";
import PostCard from "../components/PostCard";
import CreatePost from "./CreatePost";
import socket from "../services/socket.service";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";

function Feed() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                setLoading(true);

                const response = await getFeed();
                setPosts(response.posts);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load posts"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, []);

    // Refresh feed after creating a post
    const handlePostCreated = async () => {
        try {
            const response = await getFeed();
            setPosts(response.posts);
        } catch (error) {
            console.error("Failed to refresh feed:", error);
        }
    };

    const handlePostDeleted = (postId) => {
        setPosts((previousPosts) =>
            previousPosts.filter((post) => post._id !== postId)
        );
    };

    // Listen for new posts from followed users
    useEffect(() => {
        const handleNewPost = (newPost) => {
            setPosts((previousPosts) => {
                // Prevent duplicate posts
                const alreadyExists = previousPosts.some(
                    (post) => post._id === newPost._id
                );

                if (alreadyExists) {
                    return previousPosts;
                }

                return [newPost, ...previousPosts];
            });
        };

        const handlePostDeleted = ({ postId }) => {
            console.log("POST DELETED EVENT RECEIVED:", postId);
            setPosts((previousPosts) =>
                previousPosts.filter((post) => String(post._id) !== String(postId))
            );
        };

        socket.on("new_post", handleNewPost);
        socket.on("post_deleted", handlePostDeleted);

        return () => {
            socket.off("new_post", handleNewPost);
            socket.off("post_deleted", handlePostDeleted);
        };
    }, []);

    return (
        <section className="feed-page mx-auto w-full max-w-2xl px-4 py-8">

            <div className="feed-heading mb-8 flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">
                        Home Feed
                    </h2>

                    <p className="mt-1 text-sm text-gray-400">
                        See what's happening in your community.
                    </p>
                </div>
                <Link
                    to="/notifications"
                    className="home-notification-button"
                    aria-label="Notifications"
                    title="Notifications"
                >
                    <Bell size={21} strokeWidth={2} />
                </Link>
            </div>

            {loading ? (
                <p className="py-10 text-center text-gray-400">
                    Loading posts...
                </p>
            ) : error ? (
                <p className="py-10 text-center text-red-500">
                    {error}
                </p>
            ) : (
                <>
                    <CreatePost onPostCreated={handlePostCreated} />

                    {posts.length === 0 ? (
                        <p className="py-10 text-center text-gray-400">
                            No posts available.
                        </p>
                    ) : (
                        <div className="flex flex-col gap-6">
                            {posts.map((post) => (
                                <PostCard
                                    key={post._id}
                                    post={post}
                                    onPostDeleted={handlePostDeleted}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

        </section>
    );
}

export default Feed;
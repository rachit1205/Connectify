import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import FollowList from "../components/FollowList";

import { getUserProfile, followUser , unfollowUser } from "../services/user.service";
import { createOrGetConversation } from "../services/conversation.service";

function Profile() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { user } = useAuth();

    const [messageLoading, setMessageLoading] = useState(false);

    const handleMessage = async () => {
        try {
            setMessageLoading(true);

            const response = await createOrGetConversation(id);

            navigate("/chat", {
                state: {
                    conversation: response.conversation
                }
            });

        } catch (error) {
            console.error("Message error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to open conversation."
            );
        } finally {
            setMessageLoading(false);
        }
    };

    const [isFollowing, setIsFollowing] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);

    const [showFollowList, setShowFollowList] = useState(false);
    const [followListType, setFollowListType] = useState("followers");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getUserProfile(id);

                setProfile(response.user);

                const followers = response.user.followers || [];

                const currentUserId = String(user?.id || user?._id);

                const followingStatus = followers.some((follower) => {
                    const followerId = String(follower?._id || follower);
                    return followerId === currentUserId;
                });

                setIsFollowing(followingStatus);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load profile"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [id, user]);

    const handleFollow = async () => {
        if (followLoading) return;

        const currentUserId = String(user?.id || user?._id);

        try {
            setFollowLoading(true);

            if (isFollowing) {
                // Unfollow API
                await unfollowUser(id);

                setIsFollowing(false);

                // Immediately update followers count
                setProfile((previous) => ({
                    ...previous,
                    followers: previous.followers.filter((follower) => {
                        const followerId = String(
                            follower?._id || follower
                        );

                        return followerId !== currentUserId;
                    })
                }));

            } else {
                // Follow API
                await followUser(id);

                setIsFollowing(true);

                // Immediately update followers count
                setProfile((previous) => ({
                    ...previous,
                    followers: [
                        ...previous.followers,
                        currentUserId
                    ]
                }));
            }

        } catch (error) {
            console.error("Follow error:", error);
            console.log("API response:", error.response?.data);
        } finally {
            setFollowLoading(false);
        }
    };

    if (loading) {
        return (
            <p className="py-10 text-center text-gray-400">
                Loading profile...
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

    if (!profile) {
        return (
            <p className="py-10 text-center text-gray-400">
                User not found.
            </p>
        );
    }


            return (
                <section className="mx-auto w-full max-w-3xl px-4 py-10">

                    <div className="flex flex-col items-center gap-6 rounded-2xl border border-gray-800 bg-[#151515] p-8 sm:flex-row">

                        {/* Profile Picture */}
                        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-blue-500 bg-gray-800 text-4xl font-bold text-white">

                            {profile.profilePicture ? (
                                <img
                                    src={
                                        typeof profile.profilePicture === "string"
                                            ? profile.profilePicture
                                            : profile.profilePicture.url
                                    }
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                profile.name?.charAt(0).toUpperCase()
                            )}

                        </div>

                        {/* Profile Details */}
                        <div className="text-center sm:text-left">

                            <h1 className="text-2xl font-bold text-white">
                                {profile.name}
                            </h1>

                            <p className="mt-1 text-gray-400">
                                @{profile.username}
                            </p>

                            <p className="mt-4 max-w-md text-gray-300">
                                {profile.bio || "No bio available."}
                            </p>

                            {/* Followers and Following */}
                            <div className="mt-5 flex justify-center gap-6 sm:justify-start">

                                <button
                                    onClick={() => {
                                        setFollowListType("followers");
                                        setShowFollowList(true);
                                    }}
                                    className="text-gray-300 hover:text-blue-400"
                                >
                                    <span className="font-bold text-white">
                                        {profile.followers?.length || 0}
                                    </span>{" "}
                                    Followers
                                </button>

                                <button
                                    onClick={() => {
                                        setFollowListType("following");
                                        setShowFollowList(true);
                                    }}
                                    className="text-gray-300 hover:text-blue-400"
                                >
                                    <span className="font-bold text-white">
                                        {profile.following?.length || 0}
                                    </span>{" "}
                                    Following
                                </button>

                            </div>

                            {/* Follow / Unfollow Button */}
                            {String(user?.id || user?._id) !== String(profile._id) && (
                                <button
                                    onClick={handleFollow}
                                    disabled={followLoading}
                                    className={`mt-5 rounded-lg px-6 py-2 font-semibold transition ${
                                        isFollowing
                                            ? "border border-gray-600 bg-transparent text-white hover:bg-gray-800"
                                            : "bg-blue-600 text-white hover:bg-blue-700"
                                    }`}
                                >
                                    {followLoading
                                        ? "Please wait..."
                                        : isFollowing
                                            ? "Following"
                                            : "Follow"}
                                </button>
                            )}

                            {String(user?.id || user?._id) !== String(profile._id) && (
                                <button
                                    onClick={handleMessage}
                                    disabled={messageLoading}
                                    className="ml-3 mt-5 rounded-lg bg-green-600 px-6 py-2 font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                                >
                                    {messageLoading ? "Opening..." : "Message"}
                                </button>
                            )}

                        </div>

                    </div>

                    {showFollowList && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

                        <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#151515] p-5">

                            <div className="mb-5 flex items-center justify-between">

                                <h2 className="text-xl font-bold text-white">
                                    {followListType === "followers"
                                        ? "Followers"
                                        : "Following"}
                                </h2>

                                <button
                                    onClick={() => setShowFollowList(false)}
                                    className="text-2xl text-gray-400 hover:text-white"
                                >
                                    &times;
                                </button>

                            </div>

                            <div className="max-h-96 overflow-y-auto">
                                <FollowList
                                    userId={id}
                                    type={followListType}
                                    onClose={() => setShowFollowList(false)}
                                />
                            </div>

                        </div>

                    </div>
                )}

                </section>
            );
    
}

export default Profile;
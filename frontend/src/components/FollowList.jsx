import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getFollowers, getFollowing } from "../services/user.service";

function FollowList({ userId, type, onClose }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError("");

                const response =
                    type === "followers"
                        ? await getFollowers(userId)
                        : await getFollowing(userId);

                setUsers(
                    type === "followers"
                        ? response.followers
                        : response.following
                );
            } catch (error) {
                setError(
                    error.response?.data?.message || "Failed to load users"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [userId, type]);

    return (
        <div>
            <h2>
                {type === "followers" ? "Followers" : "Following"}
            </h2>

            {loading && <p>Loading...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && users.length === 0 && (
                <p>No users found.</p>
            )}

            {users.map((person) => (
                <div key={person._id}>
                    <Link
                        to={`/profile/${person._id}`}
                        onClick={onClose}
                    >
                        {person.profilePicture?.url ? (
                            <img
                                src={person.profilePicture.url}
                                alt={person.name}
                                width="40"
                            />
                        ) : (
                            <span>
                                {person.name?.charAt(0).toUpperCase()}
                            </span>
                        )}

                        <span>
                            {person.name} @{person.username}
                        </span>
                    </Link>
                </div>
            ))}
        </div>
    );
}

export default FollowList;
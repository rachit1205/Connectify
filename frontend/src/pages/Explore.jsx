import { useState, useEffect } from "react";
import { exploreUsers } from "../services/user.service";
import { Link } from "react-router-dom";

function Explore() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);

                const response = await exploreUsers();

                setUsers(response.users);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load users"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    if (loading) {
        return <p className="py-10 text-center text-gray-400">Loading users...</p>;
    }

    if (error) {
        return <p className="py-10 text-center text-red-500">{error}</p>;
    }

    return (
        <section className="mx-auto w-full max-w-3xl px-4 py-10">
            <h1 className="mb-2 text-2xl font-bold text-white">
                Explore People
            </h1>

            <p className="mb-8 text-gray-400">
                Discover and connect with new people.
            </p>

            {users.length === 0 ? (
                <p className="py-10 text-center text-gray-400">
                    No other users found.
                </p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {users.map((user) => (
                        <article
                            key={user._id}
                            className="flex items-center gap-4 rounded-xl border border-gray-800 bg-[#151515] p-4"
                        >
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-xl font-bold text-white">
                                {user.profilePicture?.url ? (
                                    <img
                                        src={user.profilePicture.url}
                                        alt={user.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    user.name?.charAt(0).toUpperCase()
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <h2 className="truncate font-semibold text-white">
                                    {user.name}
                                </h2>

                                <p className="truncate text-sm text-gray-400">
                                    @{user.username}
                                </p>

                                <Link
                                    to={`/profile/${user._id}`}
                                    className="mt-2 inline-block text-sm font-semibold text-blue-400 hover:text-blue-300"
                                >
                                    View Profile →
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Explore;
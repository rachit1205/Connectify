import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { searchUsers } from "../services/user.service";

function Search() {
    const [search, setSearch] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!search.trim()) {
            setUsers([]);
            setError("");
            return;
        }

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setError("");

                const response = await searchUsers(search);
                setUsers(response.users);
            } catch (error) {
                setError(
                    error.response?.data?.message || "Search failed"
                );
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    return (
        <section className="mx-auto w-full max-w-2xl px-4 py-10">

            <h1 className="mb-2 text-2xl font-bold text-white">
                Search People
            </h1>

            <p className="mb-6 text-gray-400">
                Find people by name or username.
            </p>

            <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or username..."
                className="w-full rounded-xl border border-gray-700 bg-[#151515] px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500"
            />

            {loading && (
                <p className="mt-6 text-center text-gray-400">
                    Searching...
                </p>
            )}

            {error && (
                <p className="mt-6 text-center text-red-500">
                    {error}
                </p>
            )}

            {!loading && !error && search.trim() && users.length === 0 && (
                <p className="mt-6 text-center text-gray-400">
                    No users found.
                </p>
            )}

            <div className="mt-6 flex flex-col gap-3">

                {users.map((person) => (
                    <Link
                        key={person._id}
                        to={`/profile/${person._id}`}
                        className="flex items-center gap-4 rounded-xl border border-gray-800 bg-[#151515] p-4 transition hover:border-blue-500"
                    >
                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-xl font-bold text-white">

                            {person.profilePicture?.url ? (
                                <img
                                    src={person.profilePicture.url}
                                    alt={person.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                person.name?.charAt(0).toUpperCase()
                            )}

                        </div>

                        <div>
                            <h2 className="font-semibold text-white">
                                {person.name}
                            </h2>

                            <p className="text-sm text-gray-400">
                                @{person.username}
                            </p>
                        </div>

                    </Link>
                ))}

            </div>

        </section>
    );
}

export default Search;
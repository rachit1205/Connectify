import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import useAuth from "../hooks/useAuth";

function Login() {

    const navigate = useNavigate();

    const { login } = useAuth();

    // Form data
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    // Error message
    const [error, setError] = useState("");

    // Loading state
    const [loading, setLoading] = useState(false);

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    // Handle form submission
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            await login(formData);

            navigate("/");

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page flex min-h-screen items-center justify-center bg-[#0a0a0a] px-4 py-10 text-white">
            <div className="auth-panel w-full max-w-md rounded-2xl border border-white/10 bg-white/4 p-6 shadow-2xl shadow-black/40 sm:p-8">
                <div className="auth-brand">connectify</div>
                <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-white">
                    Welcome back
                </h1>

                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30"
                    />

                    <br /><br />

                    <input
                        type="password"
                        name="password"
                        placeholder="Enter password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-gray-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30"
                    />

                    <br /><br />

                    {error && <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-violet-600 px-4 py-3 font-semibold text-white transition hover:bg-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 focus:ring-offset-[#0a0a0a] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-400">
                    Don&apos;t have an account?{" "}
                    <Link to="/register" className="font-medium text-violet-400 transition hover:text-violet-300">Register</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
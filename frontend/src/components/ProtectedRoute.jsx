import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function ProtectedRoute() {

    const { user, loading } = useAuth();

    // Wait until authentication check completes
    if (loading) {
        return <h2>Loading...</h2>;
    }

    // If user is not logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // If user is logged in
    return <Outlet />;
}

export default ProtectedRoute;
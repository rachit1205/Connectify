import { Routes, Route, Link, NavLink, useNavigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

import Profile from "./pages/Profile";

import MainLayout from "./layouts/MainLayout";
import Explore from "./pages/Explore";
import Chat from "./pages/Chat";
import Notifications from "./pages/Notifications";
import SavedPosts from "./pages/SavedPost";
import ProtectedRoute from "./components/ProtectedRoute";
import Search from "./pages/Search";



function App() {
    return (
        <>

            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                        <Route path="/" element={<Home/>} />
                        <Route path="/profile/:id" element={<Profile />} />
                        <Route path="/explore" element={<Explore />} />
                        <Route path="/search" element={<Search />} />
                        <Route path="/chat" element={<Chat />} />
                        <Route path="/notifications" element={<Notifications />} />
                        <Route path="/saved" element={<SavedPosts />} />
                    </Route>
                </Route>

                <Route path="*" element={<NotFound />} />

            </Routes>
        </>
    );
}

export default App;
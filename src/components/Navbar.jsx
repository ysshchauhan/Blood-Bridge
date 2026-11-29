import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [user, setUser] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
        setMenuOpen(false);
        // Re-check user on every route change
        const stored = localStorage.getItem("bb_user");
        setUser(stored ? JSON.parse(stored) : null);
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem("bb_user");
        setUser(null);
        navigate("/");
    };

    return (
        <nav
            className={`fixed top-0 left-0 w-full z-50 px-4 py-4 text-white text-xl transition-all duration-300 
            ${scrolled || location.pathname !== "/"
                    ? "bg-red-800/90 backdrop-blur-md shadow-lg"
                    : "bg-transparent"
                }`}
        >
            <div className="flex justify-between items-center max-w-7xl mx-auto">

                {/* Logo */}
                <Link to="/" className="text-3xl font-bold tracking-tight">
                    Blood Bridge
                </Link>

                {/* Desktop Links */}
                <div className="hidden md:flex gap-6 px-7 items-center">
                    <Link to="/" className="hover:text-red-200 transition">Home</Link>
                    <Link to="/leaderBoard" className="hover:text-red-200 transition">LeaderBoard</Link>
                    <Link to="/Contact" className="hover:text-red-200 transition">Contact</Link>
                    <Link to="/About" className="hover:text-red-200 transition">About</Link>
                </div>

                {/* Desktop Right */}
                <div className="hidden md:flex items-center gap-3">
                    {user ? (
                        <>
                            <Link
                                to="/dashboard"
                                className="flex items-center gap-1 border border-white px-4 py-1 rounded hover:bg-white hover:text-red-800 transition text-base font-semibold"
                            >
                                {user.role === "donor" ? "🩸" : "🏥"} Dashboard
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="text-sm text-red-200 hover:text-white px-2 py-1 transition"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="border border-white px-4 py-1 rounded hover:bg-white hover:text-red-800 transition text-base font-semibold"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="bg-white text-red-800 px-4 py-1 rounded hover:bg-red-100 transition text-base font-semibold"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Button */}
                <button
                    className="md:hidden flex flex-col gap-1.5 p-2"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <span className={`w-6 h-0.5 bg-white transition ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
                    <span className={`w-6 h-0.5 bg-white transition ${menuOpen ? "opacity-0" : ""}`} />
                    <span className={`w-6 h-0.5 bg-white transition ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
                </button>
            </div>

            {/* Mobile Menu */}
            <div
                className={`md:hidden overflow-hidden transition-all duration-300 
                ${menuOpen ? "max-h-96 opacity-100 mt-4" : "max-h-0 opacity-0"}`}
            >
                <div className="flex flex-col gap-4 pb-2 text-lg border-t border-red-600 pt-4">
                    <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
                    <Link to="/leaderBoard" onClick={() => setMenuOpen(false)}>LeaderBoard</Link>
                    <Link to="/Contact" onClick={() => setMenuOpen(false)}>Contact</Link>
                    <Link to="/About" onClick={() => setMenuOpen(false)}>About</Link>
                    {user ? (
                        <>
                            <Link to="/dashboard" className="border border-white px-4 py-1 rounded w-fit" onClick={() => setMenuOpen(false)}>
                                {user.role === "donor" ? "🩸" : "🏥"} Dashboard
                            </Link>
                            <button className="text-left text-red-200 hover:text-white" onClick={() => { setMenuOpen(false); handleLogout(); }}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="border border-white px-4 py-1 rounded w-fit" onClick={() => setMenuOpen(false)}>
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="border border-white px-4 py-1 rounded w-fit"
                                onClick={() => setMenuOpen(false)}
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="text-lg font-semibold tracking-tight text-white">
          Fullstack Blog
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link
                to="/posts/new"
                className="rounded-lg bg-zinc-100 px-3.5 py-1.5 font-medium text-zinc-950 transition hover:bg-white"
              >
                New Post
              </Link>
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="text-zinc-300 transition hover:text-white"
                >
                  Admin
                </Link>
              )}
              <span className="hidden text-zinc-400 sm:inline">
                {user.username}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 transition hover:border-zinc-600 hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-zinc-300 transition hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-zinc-100 px-3.5 py-1.5 font-medium text-zinc-950 transition hover:bg-white"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
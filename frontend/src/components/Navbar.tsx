// Navbar.tsx

import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  PlusSquare,
  Heart,
  Search,
  LogOut,
  MessageCircle,
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";
import Avvvatars from "avvvatars-react";
import axios from "axios";
import { clearUser } from "@/redux/authSlice";
import { useState, useEffect } from "react";

interface User {
  _id: string;
  username: string;
  profilePic?: string;
}

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authUser = useSelector((state: RootState) => state.auth.user);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await axios.post(
        `${baseUrl}/api/auth/logout`,
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.error("Logout request error", error);
    } finally {
      dispatch(clearUser());
      navigate("/login");
    }
  };

  // Real-time search with debounce
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      try {
        setLoading(true);

        const res = await axios.get(
          `${baseUrl}/api/auth/search?q=${query}`,
          {
            withCredentials: true,
          }
        );

        setResults(Array.isArray(res.data) ? res.data : res.data.users || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, baseUrl]);

  return (
    <nav className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="text-xl font-bold tracking-tight hover:opacity-80 transition-opacity"
          >
            CodeGram
          </Link>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-xs mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />

              <input
                type="text"
                placeholder="Search coders..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-secondary border border-border rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />

              {/* Dropdown */}
              {query && (
                <div className="absolute top-12 left-0 w-full bg-background border border-border rounded-lg shadow-lg overflow-hidden z-50">
                  
                  {/* Loading */}
                  {loading && (
                    <div className="p-3 text-sm text-muted-foreground">
                      Searching...
                    </div>
                  )}

                  {/* No Results */}
                  {!loading && results.length === 0 && (
                    <div className="p-3 text-sm text-muted-foreground">
                      No users found
                    </div>
                  )}

                  {/* Results */}
                  {!loading &&
                    results.map((user) => (
                      <div
                        key={user._id}
                        onClick={() => {
                          navigate(`/profile/${user._id}`);
                          setQuery("");
                          setResults([]);
                        }}
                        className="flex items-center gap-3 p-3 hover:bg-secondary cursor-pointer transition-colors"
                      >
                        <Avvvatars
                          value={user.username}
                          size={32}
                          style="shape"
                        />

                        <div className="flex flex-col">
                          <p className="text-sm font-medium">
                            {user.username}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Navigation Icons */}
          <div className="flex items-center gap-6">
            {/* Home */}
            <Link to="/" className="hover:opacity-60">
              <Home
                className="w-6 h-6"
                strokeWidth={isActive("/") ? 2.5 : 2}
              />
            </Link>

            {/* Messages */}
            <Link to="/chat" className="hover:opacity-60">
              <MessageCircle
                className="w-6 h-6"
                strokeWidth={isActive("/chat") ? 2.5 : 2}
              />
            </Link>

            {/* Create */}
            <Link to="/create" className="hover:opacity-60">
              <PlusSquare
                className="w-6 h-6"
                strokeWidth={isActive("/create") ? 2.5 : 2}
              />
            </Link>

            {/* Activity */}
            <Link to="/activity" className="hover:opacity-60">
              <Heart
                className="w-6 h-6"
                strokeWidth={isActive("/activity") ? 2.5 : 2}
              />
            </Link>

            {/* Profile */}
            <Link to={`/profile/${authUser?._id}`}>
              <Avvvatars
                value={authUser?.username}
                size={32}
                style="shape"
              />
            </Link>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="hover:opacity-60 transition-opacity"
              title="Logout"
            >
              <LogOut className="w-5 h-5 text-red-700" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
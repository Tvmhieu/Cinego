import { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

export const AppContext = createContext();

const normalizeUser = (u) => {
  if (!u) return null;
  return {
    ...u,
    id: u._id || u.id,
    _id: u._id || u.id,
    name: u.name,
    fullName: u.name,
    email: u.email,
    primaryEmailAddress: { emailAddress: u.email },
    image: u.image || "",
    imageUrl: u.image || "",
    role: u.role || "user",
    favourites: u.favourites || [],
  };
};

export const AppProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? normalizeUser(JSON.parse(saved)) : null;
    } catch {
      return null;
    }
  });
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved).role === "admin" : false;
    } catch {
      return false;
    }
  });

  const [shows, setShows] = useState([]);
  const [favouriteMovies, setFavouriteMovies] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;
  const location = useLocation();
  const navigate = useNavigate();

  // Keep axios auth header synchronized
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      localStorage.setItem("token", token);
    } else {
      delete axios.defaults.headers.common["Authorization"];
      localStorage.removeItem("token");
    }
  }, [token]);

  // Keep user synchronized to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
      setIsAdmin(user.role === "admin");
    } else {
      localStorage.removeItem("user");
      setIsAdmin(false);
    }
  }, [user]);

  const getToken = useCallback(async () => {
    return token || localStorage.getItem("token") || "";
  }, [token]);

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  // Authentication: Register
  const register = async (name, email, password) => {
    try {
      const { data } = await axios.post("/api/auth/register", {
        name,
        email,
        password,
      });

      if (data.success) {
        const normUser = normalizeUser(data.user);
        setToken(data.token);
        setUser(normUser);
        setIsAdmin(normUser.role === "admin");
        closeAuthModal();
        toast.success(data.message || "Đăng ký thành công!");
        return true;
      } else {
        toast.error(data.message || "Đăng ký thất bại");
        return false;
      }
    } catch (error) {
      console.error("Register error:", error);
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  };

  // Authentication: Login
  const login = async (email, password) => {
    try {
      const { data } = await axios.post("/api/auth/login", { email, password });

      if (data.success) {
        const normUser = normalizeUser(data.user);
        setToken(data.token);
        setUser(normUser);
        setIsAdmin(normUser.role === "admin");
        closeAuthModal();
        toast.success(data.message || "Đăng nhập thành công!");
        return true;
      } else {
        toast.error(data.message || "Đăng nhập thất bại");
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  };

  // Authentication: Google OAuth Login
  const googleLogin = async (credential) => {
    try {
      const { data } = await axios.post("/api/auth/google", { credential });

      if (data.success) {
        const normUser = normalizeUser(data.user);
        setToken(data.token);
        setUser(normUser);
        setIsAdmin(normUser.role === "admin");
        closeAuthModal();
        toast.success(data.message || "Đăng nhập Google thành công!");
        return true;
      } else {
        toast.error(data.message || "Đăng nhập Google thất bại");
        return false;
      }
    } catch (error) {
      console.error("Google auth error:", error);
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  };

  // Authentication: Logout
  const logout = () => {
    setToken("");
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete axios.defaults.headers.common["Authorization"];
    toast.success("Đã đăng xuất");
    if (location.pathname.startsWith("/admin") || location.pathname === "/my-bookings") {
      navigate("/");
    }
  };

  // Fetch admin status
  const fetchIsAdmin = async () => {
    const currentToken = token || localStorage.getItem("token");
    if (!currentToken) {
      setIsAdmin(false);
      return;
    }
    try {
      const { data } = await axios.get("/api/admin/is-admin", {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      setIsAdmin(Boolean(data.isAdmin));

      if (!data.isAdmin && location.pathname.startsWith("/admin")) {
        navigate("/");
        toast.error("Bạn không có quyền truy cập trang quản trị");
      }
    } catch (error) {
      console.error("fetchIsAdmin error:", error);
      setIsAdmin(false);
      if (location.pathname.startsWith("/admin")) {
        toast.error("Không thể xác thực quyền quản trị");
        navigate("/");
      }
    }
  };

  // Fetch all shows
  const fetchShows = async () => {
    try {
      const { data } = await axios.get("/api/show/all");
      if (data.success) {
        setShows(data.shows);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("fetchShows error:", error);
    }
  };

  // Fetch user favourite movies
  const fetchFavouriteMovies = async () => {
    const currentToken = token || localStorage.getItem("token");
    if (!currentToken) return;

    try {
      const { data } = await axios.get("/api/user/favourites", {
        headers: { Authorization: `Bearer ${currentToken}` },
      });

      if (data.success) {
        setFavouriteMovies(data.movies);
      }
    } catch (error) {
      console.error("fetchFavouriteMovies error:", error);
    }
  };

  useEffect(() => {
    fetchShows();
  }, []);

  useEffect(() => {
    if (token) {
      fetchIsAdmin();
      fetchFavouriteMovies();
    } else {
      setIsAdmin(false);
      setFavouriteMovies([]);
    }
  }, [token]);

  const value = {
    axios,
    token,
    user,
    isAdmin,
    getToken,
    navigate,
    shows,
    favouriteMovies,
    fetchShows,
    fetchIsAdmin,
    fetchFavouriteMovies,
    image_base_url,
    // Auth modal & methods
    isAuthModalOpen,
    openAuthModal,
    openSignIn: openAuthModal,
    closeAuthModal,
    login,
    register,
    googleLogin,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);

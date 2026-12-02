
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("pageturn_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (email, password) => {
    // Demo authentication only. Replace with backend API later.
    if (!email || !password) {
      return { success: false, message: "Please enter email and password." };
    }

    const role = email.toLowerCase().startsWith("admin")
      ? "librarian"
      : "member";

    const loggedInUser = {
      id: Date.now(),
      name: email.split("@")[0],
      email,
      role,
    };

    setUser(loggedInUser);
    localStorage.setItem("pageturn_user", JSON.stringify(loggedInUser));

    return { success: true };
  };

  const register = (name, email, password, role = "member") => {
    // Demo registration only. Real registration will use the backend.
    if (!name || !email || !password) {
      return { success: false, message: "Please fill in all fields." };
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      role,
    };

    setUser(newUser);
    localStorage.setItem("pageturn_user", JSON.stringify(newUser));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("pageturn_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
        isLibrarian: user?.role === "librarian",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

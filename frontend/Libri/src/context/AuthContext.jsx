import { createContext, useContext, useState } from "react";
import {serverURL} from "../utils/serverURL";

const API_URL = `${serverURL}/api/users/`;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("libri_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.detail || "Invalid email or password.",
        };
      }

      setUser(data);
      localStorage.setItem("libri_user", JSON.stringify(data));

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: "Unable to connect to the server. Please try again.",
      };
    }
  };

  const register = async (name, email, password, address, phone, role = "member") => {
    try {
      const response = await fetch(`${API_URL}register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          address,
          phone,
          role: "member",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.detail || "Registration failed.",
        };
      }

      setUser(data);
      localStorage.setItem("libri_user", JSON.stringify(data));

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: "Unable to connect to the server. Please try again.",
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("libri_user");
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

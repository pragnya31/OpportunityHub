
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("opportunityhub_token")
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("opportunityhub_user") || "null"
      );
    } catch {
      return null;
    }
  });

  function login(authToken, authUser) {
    localStorage.setItem("opportunityhub_token", authToken);
    localStorage.setItem(
      "opportunityhub_user",
      JSON.stringify(authUser)
    );

    setToken(authToken);
    setUser(authUser);
  }

  function logout() {
    localStorage.removeItem("opportunityhub_token");
    localStorage.removeItem("opportunityhub_user");

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

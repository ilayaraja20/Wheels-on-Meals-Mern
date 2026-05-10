import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null); // ✅ correct
  const [ loading , setLoading] = useState(true);

  // Load user from localStorage
  useEffect(() => {
      const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try{
       setUser(JSON.parse(storedUser));
      }
     catch (error) {
      setUser(null);
    }
  }
  setLoading(false);
  }, []);

  // Login
const login = (authData) => {
  try {
    setUser(authData.user);
    localStorage.setItem("user", JSON.stringify(authData.user));
    localStorage.setItem("token",authData.token);
  }catch(error){
  }
};

  // Logout
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  return useContext(AuthContext);
};
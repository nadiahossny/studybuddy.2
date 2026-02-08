// src/context/AuthContext.jsx
import React, { createContext, useEffect, useState } from "react";
import { auth } from "../services/firebase"; // v9 Modular SDK
import { onAuthStateChanged, signOut } from "firebase/auth";

const AuthContext = createContext();

export { AuthContext };

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for Guest Mode in LocalStorage
    const guestUser = localStorage.getItem("guestUser");
    if (guestUser) {
      setTimeout(() => {
        setUser(JSON.parse(guestUser));
        setIsGuest(true);
        setLoading(false);
      }, 0);
      return;
    }

    // Firebase Listener
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsGuest(false);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginAsGuest = () => {
    const guestData = {
      uid: `guest_${Date.now()}`,
      displayName: "Guest User",
      isGuest: true,
    };
    localStorage.setItem("guestUser", JSON.stringify(guestData));
    setUser(guestData);
    setIsGuest(true);
  };

  const loginGuest = (name) => {
    const guestData = {
      uid: `guest_${Date.now()}`,
      displayName: name,
      isGuest: true,
    };
    localStorage.setItem("guestUser", JSON.stringify(guestData));
    setUser(guestData);
    setIsGuest(true);
  };

  const logout = async () => {
    if (isGuest) {
      localStorage.removeItem("guestUser");
      setUser(null);
      setIsGuest(false);
    } else {
      await signOut(auth);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isGuest, loginAsGuest, loginGuest, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

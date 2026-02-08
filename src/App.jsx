// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { DataProvider } from "./context/DataContext";

import Layout from "./components/layout/Layout";
import Onboarding from "./pages/Onboarding/Onboarding";
import Dashboard from "./pages/Dashboard/Dashboard";
import Timer from "./pages/Timer/Timer";
import Tasks from "./pages/Tasks/Tasks";
import Notes from "./pages/Notes/Notes";
import Game from "./pages/Game/Game";
import Coloring from "./pages/Coloring/Coloring";
import Settings from "./pages/Settings/Settings";
import Account from "./pages/Account/Account";
import Login from "./pages/Login/Login";

// Route protection component
function ProtectedRoutes() {
  const [onboardingComplete, setOnboardingComplete] = React.useState(
    () => localStorage.getItem("onboardingComplete") === "true",
  );

  React.useEffect(() => {
    // Listen for storage changes (when onboarding is completed)
    const handleStorageChange = () => {
      const isComplete = localStorage.getItem("onboardingComplete") === "true";
      setOnboardingComplete(isComplete);
    };

    window.addEventListener("storage", handleStorageChange);
    // Also listen to a custom event dispatched in the same tab
    window.addEventListener("onboardingComplete", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("onboardingComplete", handleStorageChange);
    };
  }, []);

  // Show onboarding if not complete
  if (!onboardingComplete) {
    return (
      <Routes>
        <Route path="*" element={<Onboarding />} />
      </Routes>
    );
  }

  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes wrapped in Layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="timer" element={<Timer />} />
        <Route path="notes" element={<Notes />} />
        <Route path="game" element={<Game />} />
        <Route path="coloring" element={<Coloring />} />
        <Route path="settings" element={<Settings />} />
        <Route path="account" element={<Account />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <DataProvider>
            <ProtectedRoutes />
          </DataProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

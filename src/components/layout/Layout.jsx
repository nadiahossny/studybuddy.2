// src/components/layout/Layout.jsx
import { Outlet, NavLink } from "react-router-dom";
import { useState, useEffect } from "react";
import styles from "./Layout.module.css"; // CSS Module
import AnimatedBackground from "../common/AnimatedBackground";

export default function Layout() {
  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const [menuOrientation, setMenuOrientation] = useState(() => {
    // default to horizontal (top menu) for legacy-style layout
    return localStorage.getItem("menuOrientation") || "horizontal";
  });

  useEffect(() => {
    localStorage.setItem("menuOrientation", menuOrientation);
  }, [menuOrientation]);

  const toggleMenuOrientation = () => {
    setMenuOrientation(
      menuOrientation === "vertical" ? "horizontal" : "vertical",
    );
  };

  return (
    <div className={`${styles.appContainer} ${styles[menuOrientation]}`}>
      <AnimatedBackground />

      {/* Mobile Header */}
      <header className={styles.mobileHeader}>
        <h1>Study Buddy</h1>
        <div className={styles.headerActions}>
          <button
            onClick={toggleMenuOrientation}
            className={styles.orientationToggle}
            title="Toggle menu orientation"
          >
            {menuOrientation === "vertical" ? "→" : "↓"}
          </button>
          <button onClick={() => setMobileNavOpen(!isMobileNavOpen)}>☰</button>
        </div>
      </header>

      <div className={styles.contentWrapper}>
        {/* Navigation Sidebar/Navbar */}
        <nav
          className={`${styles.sidebar} ${isMobileNavOpen ? styles.open : ""}`}
        >
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            📊 Dashboard
          </NavLink>
          <NavLink
            to="/tasks"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            📋 Tasks
          </NavLink>
          <NavLink
            to="/notes"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            📝 Notes
          </NavLink>
          <NavLink
            to="/timer"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            ⏱️ Timer
          </NavLink>
          <NavLink
            to="/game"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            🎮 Game
          </NavLink>
          <NavLink
            to="/coloring"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            🎨 Coloring
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            ⚙️ Settings
          </NavLink>
          <NavLink
            to="/account"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            👤 Account
          </NavLink>
        </nav>

        {/* Main Page Content */}
        <main className={styles.mainContent}>
          <Outlet /> {/* Renders the matching child route */}
        </main>
      </div>
    </div>
  );
}

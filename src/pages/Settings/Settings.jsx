// src/pages/Settings.jsx
import React, { useState } from "react";
import { useTheme } from "../../hooks/useTheme";
import { useAuth } from "../../hooks/useAuth";
import styles from "./Settings.module.css";

export default function Settings() {
  const {
    theme,
    setTheme,
    darkMode,
    toggleDarkMode,
    /* highContrast removed from theme controls per user preference */
    fontSize,
    setFontSize,
    reduceMotion,
    toggleReduceMotion,
    animationSpeed,
    setAnimationSpeed,
    THEMES,
  } = useTheme();
  const { user, logout } = useAuth();
  const [soundEnabled, setSoundEnabled] = useState(
    localStorage.getItem("soundEnabled") !== "false",
  );
  const [notifications, setNotifications] = useState(
    localStorage.getItem("notifications") === "true",
  );
  const [autoSync, setAutoSync] = useState(
    localStorage.getItem("autoSync") !== "false",
  );
  const [logging, setLogging] = useState(
    localStorage.getItem("logging") !== "false",
  );

  const THEME_LIST = Object.keys(THEMES);
  const [animatedBg, setAnimatedBg] = useState(
    localStorage.getItem("animatedBg") || "stars",
  );
  const BG_OPTIONS = [
    { id: "stars", label: "⭐ Stars" },
    { id: "clouds", label: "☁️ Clouds" },
    { id: "leaves", label: "🍃 Leaves" },
    { id: "none", label: "⛔ None" },
  ];

  const handleSoundToggle = () => {
    setSoundEnabled(!soundEnabled);
    localStorage.setItem("soundEnabled", !soundEnabled);
  };

  const handleNotifications = () => {
    setNotifications(!notifications);
    localStorage.setItem("notifications", !notifications);
  };

  const handleAutoSync = () => {
    setAutoSync(!autoSync);
    localStorage.setItem("autoSync", !autoSync);
  };

  const handleLogging = () => {
    setLogging(!logging);
    localStorage.setItem("logging", !logging);
  };

  return (
    <div className={styles.settings}>
      <h2>Settings</h2>

      {/* Account Section */}
      <section className={styles.section}>
        <h3>👤 Account</h3>
        <div className={styles.accountInfo}>
          <p>
            Signed in as:{" "}
            <strong>{user?.displayName || user?.email || "Guest"}</strong>
          </p>
          <button onClick={logout} className={styles.logoutBtn}>
            Sign Out
          </button>
        </div>
      </section>

      {/* Appearance Section */}
      <section className={styles.section}>
        <h3>🎨 Appearance</h3>

        {/* Dark Mode */}
        <div className={styles.row}>
          <div className={styles.label}>
            <label>🌙 Dark Mode</label>
            <p className={styles.description}>Enable dark theme</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={darkMode}
              onChange={toggleDarkMode}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* High Contrast removed from themes (kept out of theme controls) */}

        {/* Theme Selection */}
        <div className={styles.row}>
          <label>🎨 Theme</label>
          <div className={styles.themeGrid}>
            {THEME_LIST.map((t) => {
              const themeData = THEMES[t];
              const colors = darkMode ? themeData.dark : themeData.light;
              return (
                <button
                  key={t}
                  className={`${styles.themeBtn} ${theme === t ? styles.active : ""}`}
                  style={{ backgroundColor: colors["--primary"] }}
                  onClick={() => setTheme(t)}
                  title={themeData.name}
                >
                  {themeData.name.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Background Selection */}
        <div className={styles.row}>
          <label>✨ Animated Background</label>
          <div className={styles.themeGrid}>
            {BG_OPTIONS.map((b) => (
              <button
                key={b.id}
                className={`${styles.themeBtn} ${animatedBg === b.id ? styles.active : ""}`}
                onClick={() => {
                  setAnimatedBg(b.id);
                  localStorage.setItem("animatedBg", b.id);
                }}
                title={b.label}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size */}
        <div className={styles.row}>
          <label>📝 Font Size</label>
          <div className={styles.fontSizeControl}>
            {["small", "medium", "large"].map((size) => (
              <button
                key={size}
                className={`${styles.sizeBtn} ${fontSize === size ? styles.active : ""}`}
                onClick={() => setFontSize(size)}
              >
                {size[0].toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Accessibility Section */}
      <section className={styles.section}>
        <h3>♿ Accessibility</h3>

        {/* Reduce Motion */}
        <div className={styles.row}>
          <div className={styles.label}>
            <label>⏸️ Reduce Motion</label>
            <p className={styles.description}>Minimize animations</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={reduceMotion}
              onChange={toggleReduceMotion}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* Animation Speed */}
        {!reduceMotion && (
          <div className={styles.row}>
            <label>⚡ Animation Speed</label>
            <div className={styles.speedControl}>
              {["slow", "normal", "fast"].map((speed) => (
                <button
                  key={speed}
                  className={`${styles.speedBtn} ${animationSpeed === speed ? styles.active : ""}`}
                  onClick={() => setAnimationSpeed(speed)}
                >
                  {speed}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Audio & Notifications Section */}
      <section className={styles.section}>
        <h3>🔊 Audio & Notifications</h3>

        {/* Sound */}
        <div className={styles.row}>
          <div className={styles.label}>
            <label>🔔 Sound Effects</label>
            <p className={styles.description}>Enable game and button sounds</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={handleSoundToggle}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* Notifications */}
        <div className={styles.row}>
          <div className={styles.label}>
            <label>📬 Notifications</label>
            <p className={styles.description}>Receive activity notifications</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={notifications}
              onChange={handleNotifications}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </section>

      {/* Data & Sync Section */}
      <section className={styles.section}>
        <h3>☁️ Data & Sync</h3>

        {/* Auto Sync */}
        <div className={styles.row}>
          <div className={styles.label}>
            <label>🔄 Auto Sync</label>
            <p className={styles.description}>
              Automatically sync data to Firebase
            </p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={autoSync}
              onChange={handleAutoSync}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* Logging */}
        <div className={styles.row}>
          <div className={styles.label}>
            <label>📊 Activity Logging</label>
            <p className={styles.description}>Track your learning activities</p>
          </div>
          <label className={styles.toggle}>
            <input type="checkbox" checked={logging} onChange={handleLogging} />
            <span className={styles.slider}></span>
          </label>
        </div>
      </section>

      {/* About Section */}
      <section className={styles.section}>
        <h3>ℹ️ About</h3>
        <p>StudyBuddy v1.0.0</p>
        <p className={styles.description}>
          Your personal study companion for productivity and learning.
        </p>
      </section>
    </div>
  );
}

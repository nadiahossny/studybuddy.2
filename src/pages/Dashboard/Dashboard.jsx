import React, { useEffect, useState } from "react";
import { useData } from "../../hooks/useData";
import { useNavigate } from "react-router-dom";
import styles from "./Dashboard.module.css";

const QUOTES = [
  "Every accomplishment starts with the decision to try.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Don't watch the clock; do what it does. Keep going.",
  "The future depends on what you do today.",
  "You are capable of amazing things.",
  "Your only limit is you.",
  "Stay focused and keep moving forward.",
  "Progress, not perfection.",
  "One step at a time.",
  "Believe in yourself.",
  "Dream big, work hard, stay focused.",
  "The only way to do great work is to love what you do.",
  "Success is not final, failure is not fatal.",
  "You have within you right now, everything you need.",
  "Opportunities don't happen. You create them.",
];

export default function Dashboard() {
  const { character, logs, tasks, folders, addLog, setCharacter } = useData();
  const navigate = useNavigate();
  const [quote, setQuote] = useState("");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    // Get date-based quote (same quote for entire day)
    const today = new Date().toDateString();
    const savedQuoteDate = localStorage.getItem("quoteDate");
    const savedQuote = localStorage.getItem("dailyQuote");

    if (savedQuoteDate !== today) {
      const dayOfYear = Math.floor(
        (new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000,
      );
      const q = QUOTES[dayOfYear % QUOTES.length];
      setTimeout(() => {
        setQuote(q);
        localStorage.setItem("quoteDate", today);
        localStorage.setItem("dailyQuote", q);
      }, 0);
    } else {
      setTimeout(() => setQuote(savedQuote || QUOTES[0]), 0);
    }

    // Format date
    const now = new Date();
    const options = { weekday: "long", month: "long", day: "numeric" };
    setTimeout(() => setDateStr(now.toLocaleDateString("en-US", options)), 0);
  }, []);

  const recentLogs = logs && logs.length > 0 ? logs.slice(0, 10) : [];

  // Derived stats
  const tasksToday = tasks
    ? tasks.filter((t) => {
        if (!t.createdAt) return false;
        const created = new Date(t.createdAt);
        const today = new Date();
        return (
          created.getDate() === today.getDate() &&
          created.getMonth() === today.getMonth() &&
          created.getFullYear() === today.getFullYear()
        );
      }).length
    : 0;

  const notesCount = Object.values(folders || {}).reduce((sum, f) => {
    return sum + ((f.notes && f.notes.length) || 0);
  }, 0);

  const handleQuickAction = (action) => {
    addLog && addLog(`Quick action: ${action}`);
    if (action === "timer") navigate("/timer");
    if (action === "tasks") navigate("/tasks");
    if (action === "notes") navigate("/notes");
  };

  return (
    <div className={styles.dashboard}>
      {/* Header with Character */}
      <div className={styles.headerCard}>
        <div
          className={styles.characterLarge}
          role="button"
          title="Click to change character"
          onClick={() => {
            const input = prompt(
              "Choose a character (emoji or text):",
              character?.value || "👋",
            );
            if (input) {
              setCharacter({ type: "emoji", value: input });
              addLog && addLog(`Character changed to ${input}`);
            }
          }}
        >
          {character?.value || "👋"}
        </div>
        <div className={styles.headerContent}>
          <h1 className={styles.welcomeTitle}>Welcome back! 👋</h1>
          <p className={styles.dateDisplay}>{dateStr}</p>
          <p className={styles.headerSubtitle}>
            Ready to focus and achieve your goals?
          </p>
        </div>
      </div>

      {/* Daily Quote */}
      <div className={styles.quoteCard}>
        <p className={styles.quoteMark}>"</p>
        <p className={styles.quoteText}>{quote}</p>
        <p className={styles.quoteAuthor}>— Daily Motivation</p>
      </div>

      {/* Quick Stats Grid */}
      <div className={styles.statsSection}>
        <h2 className={styles.sectionTitle}>📊 Today's Progress</h2>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>✅</div>
            <div className={styles.statNumber}>{tasksToday}</div>
            <div className={styles.statLabel}>Tasks Created</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>📝</div>
            <div className={styles.statNumber}>{notesCount}</div>
            <div className={styles.statLabel}>Total Notes</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>⏱️</div>
            <div className={styles.statNumber}>—</div>
            <div className={styles.statLabel}>Study Hours</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.quickActionsSection}>
        <h2 className={styles.sectionTitle}>🚀 Quick Start</h2>
        <div className={styles.quickActions}>
          <button
            className={styles.actionBtn}
            onClick={() => handleQuickAction("timer")}
          >
            <span className={styles.actionIcon}>⏱️</span>
            <span>Start Pomodoro</span>
          </button>
          <button
            className={styles.actionBtn}
            onClick={() => handleQuickAction("tasks")}
          >
            <span className={styles.actionIcon}>➕</span>
            <span>Add Task</span>
          </button>
          <button
            className={styles.actionBtn}
            onClick={() => handleQuickAction("notes")}
          >
            <span className={styles.actionIcon}>📝</span>
            <span>New Note</span>
          </button>
        </div>
      </div>

      {/* Activity Log */}
      <div className={styles.logsSection}>
        <h2 className={styles.sectionTitle}>📋 Recent Activity</h2>
        {recentLogs && recentLogs.length > 0 ? (
          <div className={styles.logsList}>
            {recentLogs.map((log) => (
              <div key={log.id} className={styles.logItem}>
                <div className={styles.logDot}></div>
                <span className={styles.logMessage}>{log.message}</span>
                <span className={styles.logTime}>
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.emptyLog}>
            No activities yet. Start by creating a task or note! 🌟
          </p>
        )}
      </div>
    </div>
  );
}

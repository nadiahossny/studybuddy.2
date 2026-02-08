import React, { useState, useEffect, useCallback } from "react";
import { useData } from "../../hooks/useData";
import styles from "./Timer.module.css";

const TIMER_PRESETS = {
  pomodoro: { name: "🍅 Pomodoro", seconds: 25 * 60, type: "work" },
  shortBreak: { name: "☕ Short Break", seconds: 5 * 60, type: "break" },
  longBreak: { name: "💤 Long Break", seconds: 15 * 60, type: "break" },
};

export default function Timer() {
  const { addLog } = useData();
  const [timeLeft, setTimeLeft] = useState(TIMER_PRESETS.pomodoro.seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [timerType, setTimerType] = useState("work");
  const [sessions, setSessions] = useState(() => {
    return JSON.parse(localStorage.getItem("sessions")) || [];
  });
  const [currentSession, setCurrentSession] = useState(null);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [volume, setVolume] = useState(
    parseInt(localStorage.getItem("timerVolume")) || 50,
  );
  const [soundEnabled, setSoundEnabled] = useState(
    localStorage.getItem("timerSound") !== "false",
  );
  const [manualType, setManualType] = useState("work");
  const [manualMinutes, setManualMinutes] = useState(25);
  const [manualTitle, setManualTitle] = useState("");

  const completeSession = useCallback(() => {
    if (currentSession && sessionStartTime) {
      const completedSession = {
        ...currentSession,
        endTime: new Date().toISOString(),
        completed: true,
        actualDuration: Math.floor((Date.now() - sessionStartTime) / 1000),
      };

      const updatedSessions = [completedSession, ...sessions].slice(0, 100);
      setSessions(updatedSessions);
      localStorage.setItem("sessions", JSON.stringify(updatedSessions));

      addLog(
        `Completed ${currentSession.type === "work" ? "work" : "break"} session`,
      );

      setCurrentSession(null);
      setSessionStartTime(null);
    }
  }, [currentSession, sessionStartTime, sessions, addLog]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600)
      .toString()
      .padStart(2, "0");
    const mins = Math.floor((seconds % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  };

  const playSound = useCallback(
    (type) => {
      if (!soundEnabled) return;
      try {
        const audioContext = new (
          window.AudioContext || window.webkitAudioContext
        )();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        if (type === "complete") {
          oscillator.frequency.value = 800;
          gainNode.gain.setValueAtTime(volume / 100, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.5,
          );
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.5);
        }
      } catch {
        console.log("Audio context not supported");
      }
    },
    [soundEnabled, volume],
  );

  // Timer interval
  useEffect(() => {
    let interval;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  // Handle timer completion and play sound
  useEffect(() => {
    if (timeLeft === 0 && currentSession) {
      playSound("complete");
      setTimeout(() => {
        completeSession();
      }, 0);
    }
  }, [timeLeft, currentSession, playSound, completeSession]);

  const startTimer = (preset) => {
    if (!currentSession) {
      setTimeLeft(preset.seconds);
      setTimerType(preset.type);
      const session = {
        id: Date.now(),
        type: preset.type,
        duration: preset.seconds,
        startTime: new Date().toISOString(),
        endTime: null,
      };
      setCurrentSession(session);
      setSessionStartTime(Date.now());
      addLog(`Started ${preset.name.split(" ")[1]} session`);
    }
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resumeTimer = () => {
    setIsRunning(true);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_PRESETS.pomodoro.seconds);
    setCurrentSession(null);
    setSessionStartTime(null);
  };

  const progressPercent =
    ((TIMER_PRESETS.pomodoro.seconds - timeLeft) /
      TIMER_PRESETS.pomodoro.seconds) *
    100;

  return (
    <div className={styles.container}>
      <h1>⏱️ Study Timer</h1>

      {/* Main Timer Display */}
      <div className={styles.timerCard}>
        <div className={styles.displayWrapper}>
          <div className={styles.progressRing}>
            <svg className={styles.svg} width="280" height="280">
              <circle className={styles.circleBg} cx="140" cy="140" r="130" />
              <circle
                className={styles.circleProgress}
                cx="140"
                cy="140"
                r="130"
                style={{
                  strokeDasharray: `${2 * Math.PI * 130}`,
                  strokeDashoffset: `${2 * Math.PI * 130 * (1 - progressPercent / 100)}`,
                }}
              />
            </svg>
            <div className={styles.timerDisplay}>{formatTime(timeLeft)}</div>
          </div>
          {currentSession && (
            <div className={styles.sessionType}>
              {timerType === "work" ? "🍅 Work Time" : "☕ Break Time"}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className={styles.controls}>
          {!isRunning ? (
            <>
              {!currentSession ? (
                <>
                  <button
                    onClick={() => startTimer(TIMER_PRESETS.pomodoro)}
                    className={styles.btn + " " + styles.btnPrimary}
                  >
                    ▶ Start Pomodoro
                  </button>
                </>
              ) : (
                <button
                  onClick={resumeTimer}
                  className={styles.btn + " " + styles.btnPrimary}
                >
                  ▶ Resume
                </button>
              )}
            </>
          ) : (
            <button
              onClick={pauseTimer}
              className={styles.btn + " " + styles.btnSecondary}
            >
              ⏸ Pause
            </button>
          )}
          <button
            onClick={resetTimer}
            className={styles.btn + " " + styles.btnGhost}
          >
            🔄 Reset
          </button>
        </div>

        {/* Quick Presets */}
        <div className={styles.presets}>
          {Object.entries(TIMER_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => {
                resetTimer();
                setTimeout(() => startTimer(preset), 100);
              }}
              className={styles.presetBtn}
              disabled={isRunning}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Settings */}
      <div className={styles.settingsCard}>
        <h3>⚙️ Settings</h3>
        <div className={styles.settingRow}>
          <label>🔊 Sound Volume: {volume}%</label>
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => {
              setVolume(parseInt(e.target.value));
              localStorage.setItem("timerVolume", e.target.value);
            }}
            className={styles.slider}
          />
        </div>
        {/* Manual session creation (legacy-style) */}
        <div className={styles.manualCreate}>
          <h4>Add Session</h4>
          <div className={styles.manualRow}>
            <select
              value={manualType}
              onChange={(e) => setManualType(e.target.value)}
            >
              <option value="work">Work (🍅)</option>
              <option value="break">Break (☕)</option>
            </select>
            <input
              type="number"
              min="1"
              value={manualMinutes}
              onChange={(e) => setManualMinutes(parseInt(e.target.value) || 0)}
            />
            <input
              type="text"
              placeholder="Title (optional)"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
            />
            <button
              onClick={() => {
                const duration = manualMinutes * 60;
                const s = {
                  id: Date.now(),
                  type: manualType,
                  title:
                    manualTitle ||
                    (manualType === "work" ? "Work Session" : "Break"),
                  duration,
                  startTime: new Date().toISOString(),
                  endTime: null,
                  completed: false,
                  actualDuration: duration,
                };
                const updated = [s, ...sessions].slice(0, 100);
                setSessions(updated);
                localStorage.setItem("sessions", JSON.stringify(updated));
                addLog(`Added manual session: ${s.title}`);
                setManualTitle("");
              }}
              className={styles.btn}
            >
              Add
            </button>
          </div>
        </div>
        <div className={styles.settingRow}>
          <label>Enable Sound</label>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => {
                setSoundEnabled(e.target.checked);
                localStorage.setItem("timerSound", e.target.checked);
              }}
            />
            <span className={styles.toggleSlider}></span>
          </label>
        </div>
      </div>

      {/* Session History */}
      <div className={styles.sessionsCard}>
        <h3>📊 Session History</h3>
        {sessions && sessions.length > 0 ? (
          <div className={styles.sessionsList}>
            {sessions.slice(0, 10).map((session) => (
              <div key={session.id} className={styles.sessionItem}>
                <span className={styles.sessionIcon}>
                  {session.type === "work" ? "🍅" : "☕"}
                </span>
                <div className={styles.sessionInfo}>
                  <div className={styles.sessionTitle}>
                    {session.type === "work" ? "Work Session" : "Break"}
                  </div>
                  <div className={styles.sessionTime}>
                    {new Date(session.startTime).toLocaleTimeString()}
                  </div>
                </div>
                <span className={styles.sessionDuration}>
                  {formatTime(session.actualDuration || session.duration)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>
            No sessions yet. Start your first timer! 🚀
          </p>
        )}
      </div>
    </div>
  );
}

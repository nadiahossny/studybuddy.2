import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useData } from "../../hooks/useData";
import { useTheme } from "../../hooks/useTheme";
import styles from "./Onboarding.module.css";

const THEME_OPTIONS = [
  {
    id: "default-blue",
    name: "Blue",
    emoji: "💙",
    colors: ["#64b5f6", "#42a5f5"],
  },
  {
    id: "green-nature",
    name: "Green",
    emoji: "💚",
    colors: ["#81c784", "#66bb6a"],
  },
  { id: "warm-red", name: "Red", emoji: "❤️", colors: ["#e57373", "#ef5350"] },
  {
    id: "purple-dream",
    name: "Purple",
    emoji: "💜",
    colors: ["#ba68c8", "#ab47bc"],
  },
  {
    id: "sunrise",
    name: "Sunrise",
    emoji: "🌅",
    colors: ["#ffb74d", "#ff9800"],
  },
];

const CHARACTER_OPTIONS = [
  "🎓",
  "👨‍🎓",
  "👩‍🎓",
  "🧑‍💻",
  "👨‍💼",
  "👩‍💼",
  "🎯",
  "⭐",
  "🚀",
  "💡",
  "🧠",
  "📚",
  "😊",
  "🤓",
  "😎",
  "🥳",
  "🤗",
  "😌",
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { loginAsGuest } = useAuth();
  const { setCharacter } = useData();
  const { applyTheme } = useTheme();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState("intro"); // intro, auth, character, theme, complete
  const [authMode, setAuthMode] = useState(null); // null, login, signup
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [selectedChar, setSelectedChar] = useState("🎓");
  const [selectedCharPhoto, setSelectedCharPhoto] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState("default-blue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuthChoice = (mode) => {
    setAuthMode(mode);
    if (mode === "guest") {
      loginAsGuest();
      setStep("character");
    } else {
      setStep("auth");
    }
  };

  const handleAuth = async () => {
    setLoading(true);
    setError("");
    try {
      // TODO: Integrate with actual Firebase auth
      // For now, treat as guest
      if (authMode === "login") {
        console.log("Login:", formData.email);
      } else {
        console.log("Signup:", formData);
      }
      setStep("character");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCharacterSelect = () => {
    const charData = selectedCharPhoto
      ? { type: "photo", value: selectedCharPhoto }
      : { type: "emoji", value: selectedChar };
    setCharacter(charData);
    // Finish onboarding immediately after selecting a character
    try {
      // Persist character via DataContext (already done) and complete onboarding
      window.dispatchEvent(new Event("onboardingComplete"));
      localStorage.setItem("onboardingComplete", "true");
    } catch (err) {
      console.error("Error finalizing onboarding after character select:", err);
    }
    navigate("/");
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedCharPhoto(event.target.result);
      setSelectedChar(null); // Clear emoji selection when photo is uploaded
    };
    reader.readAsDataURL(file);
  };

  const handleThemeSelect = () => {
    applyTheme(selectedTheme);
    localStorage.setItem("selectedTheme", selectedTheme);
    setStep("complete");
  };

  const handleComplete = () => {
    try {
      localStorage.setItem("onboardingComplete", "true");
      // Notify other parts of the app in this tab
      window.dispatchEvent(new Event("onboardingComplete"));
    } catch (err) {
      console.error("Failed to mark onboarding complete:", err);
    }
    navigate("/");
  };

  return (
    <div className={styles.container}>
      {/* Intro Step */}
      {step === "intro" && (
        <div className={styles.screen}>
          <div className={styles.card}>
            <div className={styles.emoji}>📚</div>
            <h1>Welcome to Study Buddy</h1>
            <p>
              Your personal study companion for focus, productivity, and
              learning.
            </p>

            <div className={styles.features}>
              <div className={styles.feature}>
                <span>⏱️</span>
                <div>
                  <h3>Smart Timer</h3>
                  <p>Pomodoro sessions with break tracking</p>
                </div>
              </div>
              <div className={styles.feature}>
                <span>📋</span>
                <div>
                  <h3>Task Manager</h3>
                  <p>Eisenhower Matrix for smart prioritization</p>
                </div>
              </div>
              <div className={styles.feature}>
                <span>📝</span>
                <div>
                  <h3>Rich Notes</h3>
                  <p>Text and canvas drawing with auto-save</p>
                </div>
              </div>
              <div className={styles.feature}>
                <span>🎮</span>
                <div>
                  <h3>Study Games</h3>
                  <p>Memorization games and coloring for breaks</p>
                </div>
              </div>
            </div>

            <button
              className={styles.btnPrimary}
              onClick={() => setStep("auth-choice")}
            >
              Let's Get Started
            </button>
          </div>
        </div>
      )}

      {/* Auth Choice Step */}
      {step === "auth-choice" && (
        <div className={styles.screen}>
          <div className={styles.card}>
            <h2>How would you like to start?</h2>
            <p>
              You can always sign in later to sync your data across devices.
            </p>

            <div className={styles.authOptions}>
              <button
                className={styles.optionCard}
                onClick={() => handleAuthChoice("guest")}
              >
                <span className={styles.optionEmoji}>🔓</span>
                <h3>Continue as Guest</h3>
                <p>Start immediately • Data saved locally</p>
              </button>

              <button
                className={styles.optionCard}
                onClick={() => handleAuthChoice("login")}
              >
                <span className={styles.optionEmoji}>🔐</span>
                <h3>Sign In</h3>
                <p>Access your account • Sync across devices</p>
              </button>

              <button
                className={styles.optionCard}
                onClick={() => handleAuthChoice("signup")}
              >
                <span className={styles.optionEmoji}>✨</span>
                <h3>Create Account</h3>
                <p>New user • Full feature access</p>
              </button>
            </div>

            <button className={styles.btnLink} onClick={() => setStep("intro")}>
              ← Back
            </button>
          </div>
        </div>
      )}

      {/* Auth Step */}
      {step === "auth" && (
        <div className={styles.screen}>
          <div className={styles.card}>
            <h2>{authMode === "login" ? "Sign In" : "Create Account"}</h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAuth();
              }}
            >
              {authMode === "signup" && (
                <input
                  type="text"
                  placeholder="Your name"
                  className={styles.input}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email"
                className={styles.input}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />

              <input
                type="password"
                placeholder="Password"
                className={styles.input}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
              />

              {error && <div className={styles.error}>{error}</div>}

              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={loading}
              >
                {loading
                  ? "Loading..."
                  : authMode === "login"
                    ? "Sign In"
                    : "Create Account"}
              </button>
            </form>

            <button
              className={styles.btnLink}
              onClick={() => {
                setStep("auth-choice");
                setAuthMode(null);
                setError("");
              }}
            >
              ← Back
            </button>
          </div>
        </div>
      )}

      {/* Character Selection Step */}
      {step === "character" && (
        <div className={styles.screen}>
          <div className={styles.card}>
            <h2>Choose Your Study Buddy</h2>
            <p>Pick a character or upload a photo to represent you.</p>

            {/* Photo Upload */}
            <div className={styles.photoUploadSection}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ display: "none" }}
              />
              <button
                className={styles.photoUploadBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                📸 Upload Your Photo
              </button>
              {selectedCharPhoto && (
                <div className={styles.photoPreview}>
                  <img src={selectedCharPhoto} alt="Selected character" />
                  <button
                    className={styles.removePhotoBtn}
                    onClick={() => setSelectedCharPhoto(null)}
                  >
                    ✕ Remove
                  </button>
                </div>
              )}
            </div>

            {!selectedCharPhoto && (
              <>
                <p className={styles.orText}>or choose an emoji</p>
                <div className={styles.characterGrid}>
                  {CHARACTER_OPTIONS.map((char) => (
                    <button
                      key={char}
                      className={`${styles.charOption} ${
                        selectedChar === char ? styles.selected : ""
                      }`}
                      onClick={() => setSelectedChar(char)}
                    >
                      {char}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className={styles.charPreview}>
              <p>Your buddy:</p>
              <div className={styles.previewEmoji}>
                {selectedCharPhoto ? (
                  <img
                    src={selectedCharPhoto}
                    alt="Character preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "12px",
                    }}
                  />
                ) : (
                  selectedChar
                )}
              </div>
            </div>

            <button
              className={styles.btnPrimary}
              onClick={() => {
                try {
                  handleCharacterSelect();
                } catch (err) {
                  console.error("Error selecting character:", err);
                  setError("Failed to select character. Please try again.");
                }
              }}
            >
              Continue →
            </button>

            <button
              className={styles.btnLink}
              onClick={() => {
                setStep("auth-choice");
                setAuthMode(null);
              }}
            >
              ← Back
            </button>
          </div>
        </div>
      )}

      {/* Theme Selection Step */}
      {step === "theme" && (
        <div className={styles.screen}>
          <div className={styles.card}>
            <h2>Choose Your Theme</h2>
            <p>Personalize your study space. You can change this anytime.</p>

            <div className={styles.themeGrid}>
              {THEME_OPTIONS.map((theme) => (
                <button
                  key={theme.id}
                  className={`${styles.themeOption} ${
                    selectedTheme === theme.id ? styles.selected : ""
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${theme.colors[0]} 0%, ${theme.colors[1]} 100%)`,
                  }}
                  onClick={() => setSelectedTheme(theme.id)}
                >
                  <span className={styles.themeEmoji}>{theme.emoji}</span>
                  <span className={styles.themeName}>{theme.name}</span>
                </button>
              ))}
            </div>

            <button
              className={styles.btnPrimary}
              onClick={() => {
                try {
                  handleThemeSelect();
                } catch (err) {
                  console.error("Error selecting theme:", err);
                  setError("Failed to select theme. Please try again.");
                }
              }}
            >
              Continue →
            </button>

            <button
              className={styles.btnLink}
              onClick={() => setStep("character")}
            >
              ← Back
            </button>
          </div>
        </div>
      )}

      {/* Complete Step */}
      {step === "complete" && (
        <div className={styles.screen}>
          <div className={styles.card}>
            <div className={styles.successEmoji}>🎉</div>
            <h2>You're All Set!</h2>
            <p>
              Welcome to Study Buddy! Your personalized study space is ready.
            </p>

            <div className={styles.readyFeatures}>
              <div>✅ Smart timer for focused sessions</div>
              <div>✅ Task management with priorities</div>
              <div>✅ Note-taking with drawing</div>
              <div>✅ Study games and breaks</div>
              <div>✅ Progress tracking & insights</div>
            </div>

            <button
              className={styles.btnPrimary}
              onClick={() => {
                try {
                  handleComplete();
                } catch (err) {
                  console.error("Error completing onboarding:", err);
                }
              }}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

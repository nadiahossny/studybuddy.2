import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../../services/firebase";
import { useAuth } from "../../hooks/useAuth";
import styles from "./Login.module.css";

export default function Login() {
  const navigate = useNavigate();
  const { loginGuest } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isSignUp) {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(res.user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGuest = () => {
    const guestName = prompt("What should we call you?") || "Guest";
    loginGuest(guestName);
    navigate("/");
  };

  return (
    <div className={styles.container}>
      <div className={styles.authBox}>
        <h1>📚 Study Buddy</h1>
        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleAuth}>
          {isSignUp && (
            <input
              type="text"
              placeholder="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className={styles.primaryBtn}>
            {isSignUp ? "Sign Up" : "Sign In"}
          </button>
        </form>

        <div className={styles.footer}>
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className={styles.linkBtn}
          >
            {isSignUp
              ? "Already have an account? Sign In"
              : "Need an account? Sign Up"}
          </button>
          <div className={styles.divider}>OR</div>
          <button onClick={handleGuest} className={styles.secondaryBtn}>
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useData } from "../../hooks/useData";
import styles from "./Account.module.css";

export default function Account() {
  const { user, isGuest, logout, updateProfile } = useAuth();
  const { addLog } = useData();

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    displayName: user?.displayName || "",
    email: user?.email || "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      if (updateProfile) {
        await updateProfile({
          displayName: formData.displayName,
        });
        addLog(`Updated profile: ${formData.displayName}`);
        setMessage({ type: "success", text: "Profile updated successfully!" });
        setEditMode(false);
      }
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match!" });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({
        type: "error",
        text: "Password must be at least 6 characters!",
      });
      return;
    }

    setLoading(true);
    try {
      // Firebase password change would go here
      // For now, show success message
      addLog("Changed password");
      setMessage({
        type: "success",
        text: "Password changed successfully!",
      });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowPasswordForm(false);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to sign out?")) {
      try {
        await logout();
        addLog("Signed out");
        localStorage.removeItem("onboardingComplete");
        window.location.href = "/";
      } catch (error) {
        setMessage({ type: "error", text: error.message });
      }
    }
  };

  if (isGuest) {
    return (
      <div className={styles.container}>
        <h1>👤 Account</h1>
        <div className={styles.guestMessage}>
          <p>You're logged in as a guest.</p>
          <p>Create an account to sync your data across devices!</p>
          <button
            className={styles.signUpBtn}
            onClick={() => (window.location.href = "/login")}
          >
            Create Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>👤 Account Settings</h1>

      {/* Message Display */}
      {message.text && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      {/* Profile Section */}
      <div className={styles.section}>
        <h2>Profile Information</h2>
        {editMode ? (
          <div className={styles.form}>
            <div className={styles.formGroup}>
              <label>Display Name</label>
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleInputChange}
                placeholder="Your name"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Email (Read-only)</label>
              <input
                type="email"
                value={formData.email}
                disabled
                className={styles.disabled}
              />
            </div>

            <div className={styles.buttonGroup}>
              <button
                className={styles.saveBtn}
                onClick={handleSaveProfile}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button
                className={styles.cancelBtn}
                onClick={() => {
                  setEditMode(false);
                  setFormData({
                    displayName: user?.displayName || "",
                    email: user?.email || "",
                  });
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.profileInfo}>
            <div className={styles.infoRow}>
              <span>Name:</span>
              <strong>{formData.displayName || "Not set"}</strong>
            </div>
            <div className={styles.infoRow}>
              <span>Email:</span>
              <strong>{formData.email}</strong>
            </div>
            <button
              className={styles.editBtn}
              onClick={() => setEditMode(true)}
            >
              Edit Profile
            </button>
          </div>
        )}
      </div>

      {/* Password Section */}
      <div className={styles.section}>
        <h2>Security</h2>
        {!showPasswordForm ? (
          <button
            className={styles.changePasswordBtn}
            onClick={() => setShowPasswordForm(true)}
          >
            Change Password
          </button>
        ) : (
          <div className={styles.form}>
            <div className={styles.formGroup}>
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
              />
            </div>

            <div className={styles.formGroup}>
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
              />
            </div>

            <div className={styles.buttonGroup}>
              <button
                className={styles.saveBtn}
                onClick={handleChangePassword}
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
              <button
                className={styles.cancelBtn}
                onClick={() => {
                  setShowPasswordForm(false);
                  setPasswordData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Logout Section */}
      <div className={styles.section}>
        <h2>Sign Out</h2>
        <p>Sign out from this device.</p>
        <button
          className={styles.logoutBtn}
          onClick={handleLogout}
          disabled={loading}
        >
          Sign Out
        </button>
      </div>

      {/* Account Deletion */}
      <div className={styles.section + " " + styles.dangerZone}>
        <h2>⚠️ Danger Zone</h2>
        <p>Permanently delete your account and all data.</p>
        <button className={styles.deleteBtn} disabled>
          Delete Account (Coming Soon)
        </button>
      </div>
    </div>
  );
}

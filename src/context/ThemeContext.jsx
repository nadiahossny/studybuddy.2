// src/context/ThemeContext.jsx
import React, { createContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export { ThemeContext };

// Define themes object (migrated from script.js)
const THEMES = {
  "default-blue": {
    name: "Default Blue",
    light: {
      "--primary": "#64b5f6",
      "--primary-dark": "#42a5f5",
      "--secondary": "#fff59d",
      "--bg-light": "#e3f2fd",
      "--bg-lighter": "#bbdefb",
      "--text": "#333",
      "--white": "#ffffff",
      "--border": "#e3f2fd",
    },
    dark: {
      "--primary": "#64b5f6",
      "--primary-dark": "#42a5f5",
      "--secondary": "#fff59d",
      "--bg-light": "#121212",
      "--bg-lighter": "#1E1E1E",
      "--text": "#E0E0E0",
      "--white": "#1E1E1E",
      "--border": "#2C2C2C",
    },
  },
  "green-nature": {
    name: "Green Nature",
    light: {
      "--primary": "#81c784",
      "--primary-dark": "#66bb6a",
      "--secondary": "#ffeb3b",
      "--bg-light": "#e8f5e9",
      "--bg-lighter": "#c8e6c9",
      "--text": "#212121",
      "--white": "#ffffff",
      "--border": "#e8f5e9",
    },
    dark: {
      "--primary": "#81c784",
      "--primary-dark": "#66bb6a",
      "--secondary": "#ffeb3b",
      "--bg-light": "#121212",
      "--bg-lighter": "#1E1E1E",
      "--text": "#E0E0E0",
      "--white": "#1E1E1E",
      "--border": "#2C2C2C",
    },
  },
  "warm-red": {
    name: "Warm Red",
    light: {
      "--primary": "#e57373",
      "--primary-dark": "#ef5350",
      "--secondary": "#fff59d",
      "--bg-light": "#ffebee",
      "--bg-lighter": "#ffcdd2",
      "--text": "#333",
      "--white": "#ffffff",
      "--border": "#ffebee",
    },
    dark: {
      "--primary": "#e57373",
      "--primary-dark": "#ef5350",
      "--secondary": "#fff59d",
      "--bg-light": "#121212",
      "--bg-lighter": "#1E1E1E",
      "--text": "#E0E0E0",
      "--white": "#1E1E1E",
      "--border": "#2C2C2C",
    },
  },
  "purple-dream": {
    name: "Purple Dream",
    light: {
      "--primary": "#ba68c8",
      "--primary-dark": "#ab47bc",
      "--secondary": "#fff59d",
      "--bg-light": "#f3e5f5",
      "--bg-lighter": "#e1bee7",
      "--text": "#333",
      "--white": "#ffffff",
      "--border": "#f3e5f5",
    },
    dark: {
      "--primary": "#ba68c8",
      "--primary-dark": "#ab47bc",
      "--secondary": "#fff59d",
      "--bg-light": "#121212",
      "--bg-lighter": "#1E1E1E",
      "--text": "#E0E0E0",
      "--white": "#1E1E1E",
      "--border": "#2C2C2C",
    },
  },
  sunrise: {
    name: "Sunrise",
    light: {
      "--primary": "#ffb74d",
      "--primary-dark": "#ff9800",
      "--secondary": "#ffe0b2",
      "--bg-light": "#fff3e0",
      "--bg-lighter": "#ffe0b2",
      "--text": "#333",
      "--white": "#ffffff",
      "--border": "#fff3e0",
    },
    dark: {
      "--primary": "#ffb74d",
      "--primary-dark": "#ff9800",
      "--secondary": "#ffe0b2",
      "--bg-light": "#121212",
      "--bg-lighter": "#1E1E1E",
      "--text": "#E0E0E0",
      "--white": "#1E1E1E",
      "--border": "#2C2C2C",
    },
  },
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem("theme") || "default-blue";
  });
  const [darkMode, setDarkModeState] = useState(() => {
    return localStorage.getItem("darkMode") === "true" || false;
  });
  const [highContrast, setHighContrastState] = useState(() => {
    return localStorage.getItem("highContrast") === "true" || false;
  });
  const [fontSize, setFontSizeState] = useState(() => {
    return localStorage.getItem("fontSize") || "medium";
  });
  const [reduceMotion, setReduceMotionState] = useState(() => {
    return localStorage.getItem("reduceMotion") === "true" || false;
  });
  const [animationSpeed, setAnimationSpeedState] = useState(() => {
    return localStorage.getItem("animationSpeed") || "normal";
  });

  // Apply CSS Variables to :root
  useEffect(() => {
    const root = document.documentElement;
    const currentTheme = THEMES[theme];
    const colors = darkMode ? currentTheme.dark : currentTheme.light;

    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Apply dark mode and high contrast classes
    document.body.classList.toggle("dark-mode", darkMode);
    document.body.classList.toggle("high-contrast", highContrast);

    // Set background gradient
    document.body.style.background = `linear-gradient(135deg, ${colors["--bg-light"]} 0%, ${colors["--bg-lighter"]} 100%)`;

    // Font Size
    const sizeMap = { small: "14px", medium: "16px", large: "18px" };
    root.style.fontSize = sizeMap[fontSize];

    // Animation Speed
    const speedMap = { slow: "4s", normal: "2s", fast: "1s" };
    document.documentElement.style.setProperty(
      "--animation-speed",
      speedMap[animationSpeed],
    );

    // Save to localStorage
    localStorage.setItem("theme", theme);
    localStorage.setItem("darkMode", darkMode);
    localStorage.setItem("highContrast", highContrast);
    localStorage.setItem("fontSize", fontSize);
    localStorage.setItem("reduceMotion", reduceMotion);
    localStorage.setItem("animationSpeed", animationSpeed);
  }, [theme, darkMode, fontSize, highContrast, reduceMotion, animationSpeed]);

  const setTheme = (t) => setThemeState(t);
  const toggleDarkMode = () => setDarkModeState(!darkMode);
  const toggleHighContrast = () => setHighContrastState(!highContrast);
  const toggleReduceMotion = () => setReduceMotionState(!reduceMotion);
  const setFontSize = (size) => setFontSizeState(size);
  const setAnimationSpeed = (speed) => setAnimationSpeedState(speed);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        darkMode,
        toggleDarkMode,
        highContrast,
        toggleHighContrast,
        fontSize,
        setFontSize,
        reduceMotion,
        toggleReduceMotion,
        animationSpeed,
        setAnimationSpeed,
        THEMES,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

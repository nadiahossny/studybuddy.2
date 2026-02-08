// src/components/common/AnimatedBackground.jsx
import React, { useEffect, useState } from "react";
import { useTheme } from "../../hooks/useTheme";
import styles from "./AnimatedBackground.module.css";

export default function AnimatedBackground() {
  const { theme } = useTheme(); // theme contains the theme name
  // animated background selection persists in localStorage (set by Settings)
  const storedBg =
    typeof window !== "undefined" && localStorage.getItem("animatedBg");
  const bgType = storedBg || theme || "stars";

  const [elements, setElements] = useState([]);

  useEffect(() => {
    const newElements = Array.from({ length: 20 }).map((_, i) => {
      const style = {
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 5}s`,
        animationDuration: `${5 + Math.random() * 10}s`,
      };
      return { id: i, style };
    });
    setTimeout(() => setElements(newElements), 0);
  }, []);

  if (bgType === "none") return null;

  return (
    <div className={styles.container}>
      {elements.map(({ id, style }) => (
        <div
          key={id}
          className={`${styles.particle} ${styles[bgType]}`}
          style={style}
        >
          {bgType === "stars" ? "⭐" : bgType === "leaves" ? "🍂" : "☁️"}
        </div>
      ))}
    </div>
  );
}

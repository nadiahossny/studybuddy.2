// src/hooks/useTimer.js
import { useState, useEffect, useRef } from 'react';

export const useTimer = (initialSeconds = 1500) => {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const endTimeRef = useRef(null);
  const requestRef = useRef(null);

  const start = () => {
    if (isRunning) return;
    // Calculate the target end time based on current time
    const now = Date.now();
    endTimeRef.current = now + timeLeft * 1000;
    setIsRunning(true);
  };

  const pause = () => {
    setIsRunning(false);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  const reset = (newSeconds) => {
    setIsRunning(false);
    setTimeLeft(newSeconds || initialSeconds);
  };

  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      const now = Date.now();
      const remaining = Math.ceil((endTimeRef.current - now) / 1000);

      if (remaining <= 0) {
        setTimeLeft(0);
        setIsRunning(false);
        // Trigger completion sound/notification here
      } else {
        setTimeLeft(remaining);
        requestRef.current = requestAnimationFrame(tick);
      }
    };

    requestRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(requestRef.current);
  }, [isRunning]);

  return { timeLeft, isRunning, start, pause, reset };
};
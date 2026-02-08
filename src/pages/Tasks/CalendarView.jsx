import React, { useState } from "react";
import styles from "./Tasks.module.css";

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function formatISODate(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function CalendarView({ tasks = [] }) {
  const [cursor, setCursor] = useState(new Date());

  const first = startOfMonth(cursor);
  const last = endOfMonth(cursor);

  // Build weeks: start on Sunday
  const startDay = new Date(first);
  startDay.setDate(first.getDate() - first.getDay());

  const days = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDay);
    d.setDate(startDay.getDate() + i);
    days.push(d);
  }

  const tasksByDate = {};
  tasks.forEach((t) => {
    if (!t.dueDate) return;
    try {
      const d = new Date(t.dueDate);
      const key = formatISODate(d);
      if (!tasksByDate[key]) tasksByDate[key] = [];
      tasksByDate[key].push(t);
    } catch (e) {
      // ignore invalid dates
    }
  });

  const prevMonth = () =>
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1));
  const nextMonth = () =>
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1));

  return (
    <div className={styles.calendarWrap}>
      <div className={styles.calendarHeader}>
        <button onClick={prevMonth} className={styles.navBtn}>
          ‹
        </button>
        <h3>
          {cursor.toLocaleString(undefined, { month: "long", year: "numeric" })}
        </h3>
        <button onClick={nextMonth} className={styles.navBtn}>
          ›
        </button>
      </div>

      <div className={styles.calendarGrid}>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className={styles.calendarWeekday}>
            {d}
          </div>
        ))}

        {days.map((d) => {
          const iso = formatISODate(d);
          const isCurrentMonth = d.getMonth() === cursor.getMonth();
          const dayTasks = tasksByDate[iso] || [];
          return (
            <div
              key={iso}
              className={`${styles.calendarDay} ${isCurrentMonth ? "" : styles.calendarMuted}`}
            >
              <div className={styles.dayNumber}>{d.getDate()}</div>
              <div className={styles.dayTasks}>
                {dayTasks.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className={styles.calendarTask}
                    title={t.description || ""}
                  >
                    {t.completed ? "✔️ " : ""}
                    {t.title}
                  </div>
                ))}
                {dayTasks.length > 3 && (
                  <div className={styles.moreBadge}>+{dayTasks.length - 3}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

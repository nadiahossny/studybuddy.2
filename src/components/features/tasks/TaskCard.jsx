import React, { useState } from "react";
import { useData } from "../../../hooks/useData";
import styles from "./TaskCard.module.css";

export default function TaskCard({ task }) {
  const { toggleTask, deleteTask } = useData(); // We'll assume updateTask exists in DataContext for subtasks
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubtask, setNewSubtask] = useState("");

  // Priority Color Mapping
  const priorityColors = {
    "urgent-important": "#ffcdd2", // Red
    "urgent-unimportant": "#ffe0b2", // Orange
    "unurgent-important": "#c8e6c9", // Green
    "unurgent-unimportant": "#e1f5fe", // Blue
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;

    // Logic to add subtask - In a real app, you'd call an updateTask function in DataContext
    // Here is a simplified optimistic update for demonstration
    // const updatedSubtasks = [
    //   ...(task.subtasks || []),
    //   { id: Date.now(), title: newSubtask, completed: false },
    // ];
    // Call context update method here (omitted for brevity)
    setNewSubtask("");
  };

  return (
    <div
      className={`${styles.card} ${task.completed ? styles.completed : ""}`}
      style={{ borderLeftColor: priorityColors[task.priority] || "#ccc" }}
    >
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => toggleTask(task.id, task.completed)}
          />
          <span className={styles.title}>{task.title}</span>
        </div>
        <div className={styles.actions}>
          <button onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? "🔼" : "🔽"}
          </button>
          <button
            onClick={() => deleteTask(task.id)}
            className={styles.deleteBtn}
          >
            🗑️
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className={styles.details}>
          <p className={styles.description}>{task.description}</p>
          <small>
            Due:{" "}
            {task.datetime
              ? new Date(task.datetime).toLocaleString()
              : "No date"}
          </small>

          <div className={styles.subtasks}>
            <h6>Subtasks</h6>
            <ul>
              {task.subtasks?.map((st) => (
                <li key={st.id}>
                  <input type="checkbox" checked={st.completed} readOnly />{" "}
                  {/* Connect to logic */}
                  <span>{st.title}</span>
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddSubtask}>
              <input
                type="text"
                placeholder="Add subtask..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
              />
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

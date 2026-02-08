import React, { useState } from "react";
import { useData } from "../../hooks/useData";
import styles from "./Tasks.module.css";
import CalendarView from "./CalendarView";

const PRIORITY_MATRIX = {
  "urgent-important": {
    label: "Urgent & Important",
    emoji: "🔴",
    description: "Do First",
    color: "#ef5350",
  },
  "urgent-unimportant": {
    label: "Urgent & Not Important",
    emoji: "🟠",
    description: "Schedule",
    color: "#ff9800",
  },
  "unurgent-important": {
    label: "Not Urgent & Important",
    emoji: "🟡",
    description: "Plan",
    color: "#fbc02d",
  },
  "unurgent-unimportant": {
    label: "Not Urgent & Not Important",
    emoji: "🔵",
    description: "Delegate",
    color: "#42a5f5",
  },
};

export default function Tasks() {
  const { tasks, addTask, toggleTask, deleteTask, addLog } = useData();
  const [view, setView] = useState("matrix"); // matrix, list, or calendar
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "unurgent-important",
    dueDate: "",
  });

  const tasksByPriority = {
    "urgent-important": tasks.filter((t) => t.priority === "urgent-important"),
    "urgent-unimportant": tasks.filter(
      (t) => t.priority === "urgent-unimportant",
    ),
    "unurgent-important": tasks.filter(
      (t) => t.priority === "unurgent-important",
    ),
    "unurgent-unimportant": tasks.filter(
      (t) => t.priority === "unurgent-unimportant",
    ),
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    addTask({
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      dueDate: formData.dueDate || undefined,
      completed: false,
      createdAt: new Date().toISOString(),
    });

    addLog(`Created task: ${formData.title}`);
    setFormData({ title: "", description: "", priority: "unurgent-important" });
    setShowForm(false);
  };

  const handleToggleTask = (taskId, currentStatus) => {
    toggleTask(taskId, currentStatus);
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      addLog(
        `${currentStatus ? "Uncompleted" : "Completed"} task: ${task.title}`,
      );
    }
  };

  const handleDeleteTask = (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    deleteTask(taskId);
    if (task) {
      addLog(`Deleted task: ${task.title}`);
    }
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>📋 Task Manager</h1>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{totalTasks}</span>
            <span className={styles.statLabel}>Total Tasks</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{completedTasks}</span>
            <span className={styles.statLabel}>Completed</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>
              {totalTasks > 0
                ? Math.round((completedTasks / totalTasks) * 100)
                : 0}
              %
            </span>
            <span className={styles.statLabel}>Progress</span>
          </div>
        </div>
      </div>

      {/* View Toggle & Add Task */}
      <div className={styles.controls}>
        <div className={styles.viewToggle}>
          <button
            className={view === "matrix" ? styles.active : ""}
            onClick={() => setView("matrix")}
          >
            📊 Matrix View
          </button>
          <button
            className={view === "list" ? styles.active : ""}
            onClick={() => setView("list")}
          >
            📝 List View
          </button>
          <button
            className={view === "calendar" ? styles.active : ""}
            onClick={() => setView("calendar")}
          >
            📅 Calendar
          </button>
        </div>
        <button
          className={styles.addBtn}
          onClick={() => setShowForm(!showForm)}
        >
          + Add Task
        </button>
      </div>

      {/* Add Task Form */}
      {showForm && (
        <div className={styles.formCard}>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Task title..."
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              autoFocus
              className={styles.input}
            />
            <textarea
              placeholder="Description (optional)"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className={styles.textarea}
            />
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) =>
                setFormData({ ...formData, dueDate: e.target.value })
              }
              className={styles.input}
            />
            <select
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value })
              }
              className={styles.select}
            >
              {Object.entries(PRIORITY_MATRIX).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.emoji} {val.label}
                </option>
              ))}
            </select>
            <div className={styles.formActions}>
              <button type="submit" className={styles.submitBtn}>
                Add Task
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Matrix View */}
      {view === "matrix" && (
        <div className={styles.matrix}>
          {Object.entries(PRIORITY_MATRIX).map(([key, priority]) => (
            <div
              key={key}
              className={styles.quadrant}
              style={{
                borderLeftColor: priority.color,
              }}
            >
              <div className={styles.quadrantHeader}>
                <span className={styles.quadrantEmoji}>{priority.emoji}</span>
                <div>
                  <h3>{priority.label}</h3>
                  <p>{priority.description}</p>
                </div>
              </div>

              <div className={styles.tasksList}>
                {tasksByPriority[key].length > 0 ? (
                  tasksByPriority[key].map((task) => (
                    <div
                      key={task.id}
                      className={`${styles.taskItem} ${
                        task.completed ? styles.completed : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() =>
                          handleToggleTask(task.id, task.completed)
                        }
                        className={styles.checkbox}
                      />
                      <div className={styles.taskContent}>
                        <h4>{task.title}</h4>
                        {task.description && <p>{task.description}</p>}
                        {task.dueDate && (
                          <div className={styles.taskDate}>
                            {new Date(task.dueDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className={styles.deleteBtn}
                        title="Delete"
                      >
                        ✕
                      </button>
                    </div>
                  ))
                ) : (
                  <p className={styles.emptyState}>No tasks yet</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {view === "list" && (
        <div className={styles.listView}>
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`${styles.listItem} ${
                  task.completed ? styles.completed : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggleTask(task.id, task.completed)}
                  className={styles.checkbox}
                />
                <div className={styles.listContent}>
                  <h4>{task.title}</h4>
                  {task.description && <p>{task.description}</p>}
                  {task.dueDate && (
                    <div className={styles.taskDate}>
                      {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                  <span className={styles.priority}>
                    {PRIORITY_MATRIX[task.priority]?.emoji}{" "}
                    {PRIORITY_MATRIX[task.priority]?.label}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className={styles.deleteBtn}
                >
                  ✕
                </button>
              </div>
            ))
          ) : (
            <div className={styles.emptyContainer}>
              <p className={styles.emptyText}>
                No tasks yet. Create one to get started! 🚀
              </p>
            </div>
          )}
        </div>
      )}

      {/* Calendar View */}
      {view === "calendar" && (
        <div className={styles.calendarViewCard}>
          <CalendarView tasks={tasks} />
        </div>
      )}
    </div>
  );
}

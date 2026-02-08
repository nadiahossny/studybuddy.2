// src/context/DataContext.jsx
import React, { createContext, useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { db } from "../services/firebase";
import {
  collection,
  query,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

const DataContext = createContext();

export { DataContext };

export const DataProvider = ({ children }) => {
  const { user, isGuest } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [folders, setFolders] = useState({
    General: { notes: [], drawings: [] },
  });
  const [logs, setLogs] = useState([]);
  const [character, setCharacter] = useState(() => {
    return (
      JSON.parse(localStorage.getItem("character")) || {
        type: "emoji",
        value: "👋",
      }
    );
  });

  // Sync Data Logic
  useEffect(() => {
    if (isGuest) {
      // Load from LocalStorage
      const savedTasks = JSON.parse(localStorage.getItem("guest_tasks")) || [];
      const savedFolders = JSON.parse(
        localStorage.getItem("guest_folders"),
      ) || {
        General: { notes: [], drawings: [] },
      };
      const savedLogs = JSON.parse(localStorage.getItem("guest_logs")) || [];
      setTimeout(() => {
        setTasks(savedTasks);
        setFolders(savedFolders);
        setLogs(savedLogs);
      }, 0);
    } else if (user) {
      // Real-time Firestore Listener
      const q = query(collection(db, `users/${user.uid}/tasks`));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const cloudTasks = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTasks(cloudTasks);
      });
      return unsubscribe;
    }
  }, [user, isGuest]);

  // Add log entry
  const addLog = (message) => {
    // Filter noisy UI logs (e.g., simple view/navigation events)
    const lower = (message || "").toLowerCase();
    if (
      lower.includes("opened") ||
      lower.includes("viewed") ||
      lower.includes("navigat") ||
      lower.includes("opened tab")
    ) {
      return; // skip noisy logs
    }

    const newLog = {
      id: Date.now(),
      message,
      timestamp: new Date().toISOString(),
    };
    const updatedLogs = [newLog, ...logs].slice(0, 100); // Keep last 100 logs
    setLogs(updatedLogs);

    if (isGuest) {
      localStorage.setItem("guest_logs", JSON.stringify(updatedLogs));
    } else if (user) {
      addDoc(collection(db, `users/${user.uid}/logs`), newLog).catch(
        console.error,
      );
    }
  };

  // Unified CRUD Actions
  const addTask = async (taskData) => {
    const newTask = { ...taskData, createdAt: new Date().toISOString() };

    if (isGuest) {
      const updated = [newTask, ...tasks];
      setTasks(updated);
      localStorage.setItem("guest_tasks", JSON.stringify(updated));
    } else {
      await addDoc(collection(db, `users/${user.uid}/tasks`), newTask);
    }
    addLog(`Task added: ${taskData.title}`);
  };

  const toggleTask = async (taskId, currentStatus) => {
    if (isGuest) {
      const updated = tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t,
      );
      setTasks(updated);
      localStorage.setItem("guest_tasks", JSON.stringify(updated));
    } else {
      const taskRef = doc(db, `users/${user.uid}/tasks`, taskId);
      await updateDoc(taskRef, { completed: !currentStatus });
    }
  };

  const deleteTask = async (taskId) => {
    if (isGuest) {
      const updated = tasks.filter((t) => t.id !== taskId);
      setTasks(updated);
      localStorage.setItem("guest_tasks", JSON.stringify(updated));
    } else {
      await deleteDoc(doc(db, `users/${user.uid}/tasks`, taskId));
    }
  };

  const updateFolders = (newFolders) => {
    setFolders(newFolders);
    if (isGuest) {
      localStorage.setItem("guest_folders", JSON.stringify(newFolders));
    }
  };

  const updateCharacter = (char) => {
    setCharacter(char);
    localStorage.setItem("character", JSON.stringify(char));
  };

  // Note Management Functions
  const addNote = (folderName, noteData) => {
    const newNote = {
      ...noteData,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };

    const updatedFolders = { ...folders };
    if (!updatedFolders[folderName]) {
      updatedFolders[folderName] = { notes: [] };
    }
    updatedFolders[folderName].notes = [
      ...(updatedFolders[folderName].notes || []),
      newNote,
    ];

    setFolders(updatedFolders);
    if (isGuest) {
      localStorage.setItem("guest_folders", JSON.stringify(updatedFolders));
    }
    addLog(`Added note: ${noteData.title} in "${folderName}"`);
    return newNote;
  };

  const updateNote = (folderName, noteId, noteData) => {
    const updatedFolders = { ...folders };
    if (updatedFolders[folderName]) {
      updatedFolders[folderName].notes = updatedFolders[folderName].notes.map(
        (n) => (n.id === noteId ? { ...n, ...noteData } : n),
      );
      setFolders(updatedFolders);
      if (isGuest) {
        localStorage.setItem("guest_folders", JSON.stringify(updatedFolders));
      }
      addLog(`Updated note: ${noteData.title}`);
    }
  };

  const deleteNote = (folderName, noteId) => {
    const updatedFolders = { ...folders };
    if (updatedFolders[folderName]) {
      updatedFolders[folderName].notes = updatedFolders[
        folderName
      ].notes.filter((n) => n.id !== noteId);
      setFolders(updatedFolders);
      if (isGuest) {
        localStorage.setItem("guest_folders", JSON.stringify(updatedFolders));
      }
      addLog(`Deleted note from "${folderName}"`);
    }
  };

  const createFolder = (folderName) => {
    const updatedFolders = { ...folders };
    if (!updatedFolders[folderName]) {
      updatedFolders[folderName] = { notes: [] };
      setFolders(updatedFolders);
      if (isGuest) {
        localStorage.setItem("guest_folders", JSON.stringify(updatedFolders));
      }
      addLog(`Created folder: "${folderName}"`);
    }
  };

  const renameFolder = (oldName, newName) => {
    const updatedFolders = { ...folders };
    if (updatedFolders[oldName] && !updatedFolders[newName]) {
      updatedFolders[newName] = updatedFolders[oldName];
      delete updatedFolders[oldName];
      setFolders(updatedFolders);
      if (isGuest) {
        localStorage.setItem("guest_folders", JSON.stringify(updatedFolders));
      }
      addLog(`Renamed folder: "${oldName}" → "${newName}"`);
    }
  };

  const deleteFolder = (folderName) => {
    const updatedFolders = { ...folders };
    if (updatedFolders[folderName]) {
      delete updatedFolders[folderName];
      setFolders(updatedFolders);
      if (isGuest) {
        localStorage.setItem("guest_folders", JSON.stringify(updatedFolders));
      }
      addLog(`Deleted folder: "${folderName}"`);
    }
  };

  return (
    <DataContext.Provider
      value={{
        tasks,
        addTask,
        toggleTask,
        deleteTask,
        folders,
        setFolders: updateFolders,
        addNote,
        updateNote,
        deleteNote,
        createFolder,
        renameFolder,
        deleteFolder,
        logs,
        addLog,
        character,
        setCharacter: updateCharacter,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

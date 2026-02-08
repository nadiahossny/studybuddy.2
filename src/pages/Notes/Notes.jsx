// src/pages/Notes/Notes.jsx
import React, { useState, useEffect, useRef } from "react";
import { useData } from "../../hooks/useData";
import styles from "./Notes.module.css";

export default function Notes() {
  const {
    folders,
    addNote,
    updateNote,
    deleteNote,
    createFolder,
    renameFolder,
    deleteFolder,
    addLog,
  } = useData();

  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const lastSavedRef = useRef({
    title: "",
    content: "",
    mode: "",
    image: "",
    folder: "",
  });

  // State for notes management
  const [currentFolder, setCurrentFolder] = useState("General");
  const [currentNoteId, setCurrentNoteId] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState("text"); // 'text' or 'draw'
  const [textContent, setTextContent] = useState("");
  const [title, setTitle] = useState("Untitled Note");
  const [brushSize, setBrushSize] = useState(2);
  const [brushColor, setBrushColor] = useState("#000000");

  // Folder management state
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [showRenameFolder, setShowRenameFolder] = useState(false);
  const [renameFolderValue, setRenameFolderValue] = useState("");

  // Initialize/resize canvas and restore drawing if available
  useEffect(() => {
    if (mode !== "draw") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      // snapshot existing drawing
      let snapshot = null;
      try {
        snapshot = canvas.toDataURL();
        // eslint-disable-next-line no-unused-vars
      } catch (e) {
        snapshot = null;
      }
      canvas.width = rect.width;
      canvas.height = rect.height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (snapshot) {
        const img = new Image();
        img.src = snapshot;
        img.onload = () =>
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      contextRef.current = ctx;
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [mode]);

  // Handle folder change
  const handleFolderChange = (folderName) => {
    setCurrentFolder(folderName);
    setCurrentNoteId(null);
    setTextContent("");
    setTitle("Untitled Note");
  };

  // Load note when selected (drawings load into canvas)
  const handleSelectNote = (noteId) => {
    const note =
      folders[currentFolder]?.notes?.find((n) => n.id === noteId) || null;
    if (note) {
      setCurrentNoteId(noteId);
      setTitle(note.title || "Untitled Note");
      if (note.type === "draw") {
        setMode("draw");
        // wait briefly for canvas to initialize
        setTimeout(() => {
          const canvas = canvasRef.current;
          const ctx = contextRef.current;
          if (canvas && ctx && note.content) {
            const img = new Image();
            img.src = note.content;
            img.onload = () =>
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          }
        }, 50);
        setTextContent("");
      } else {
        setMode("text");
        setTextContent(note.content || "");
      }
    }
  };

  // Save/create note (manual save)
  const handleSaveNote = () => {
    if (mode === "text") {
      if (currentNoteId) {
        updateNote(currentFolder, currentNoteId, {
          title: title || "Untitled Note",
          content: textContent,
          type: mode,
        });
        addLog(`Updated note: ${title}`);
        lastSavedRef.current = {
          title,
          content: textContent,
          mode,
          image: "",
          folder: currentFolder,
        };
      } else {
        const created = addNote(currentFolder, {
          title: title || "Untitled Note",
          content: textContent,
          type: mode,
        });
        if (created && created.id) setCurrentNoteId(created.id);
        addLog(`Created note: ${title}`);
        lastSavedRef.current = {
          title,
          content: textContent,
          mode,
          image: "",
          folder: currentFolder,
        };
      }
    } else {
      const canvas = canvasRef.current;
      const data = canvas ? canvas.toDataURL() : "";
      if (currentNoteId) {
        updateNote(currentFolder, currentNoteId, {
          title: title || "Untitled Note",
          content: data,
          type: "draw",
        });
        addLog(`Updated drawing: ${title}`);
        lastSavedRef.current = {
          title,
          content: "",
          mode: "draw",
          image: data,
          folder: currentFolder,
        };
      } else {
        const created = addNote(currentFolder, {
          title: title || "Untitled Note",
          content: data,
          type: "draw",
        });
        if (created && created.id) setCurrentNoteId(created.id);
        addLog(`Created drawing: ${title}`);
        lastSavedRef.current = {
          title,
          content: "",
          mode: "draw",
          image: data,
          folder: currentFolder,
        };
      }
    }
  };

  // Delete note
  const handleDeleteNote = () => {
    if (currentNoteId && window.confirm("Delete this note?")) {
      deleteNote(currentFolder, currentNoteId);
      setCurrentNoteId(null);
      setTextContent("");
      setTitle("Untitled Note");
      addLog("Deleted note");
    }
  };

  // Create new folder
  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      createFolder(newFolderName);
      setNewFolderName("");
      setShowNewFolderInput(false);
      addLog(`Created folder: ${newFolderName}`);
    }
  };

  // Rename folder
  const handleRenameFolder = () => {
    if (renameFolderValue.trim() && currentFolder !== "General") {
      renameFolder(currentFolder, renameFolderValue);
      setCurrentFolder(renameFolderValue);
      setShowRenameFolder(false);
      setRenameFolderValue("");
    }
  };

  // Delete folder
  const handleDeleteFolder = () => {
    if (
      currentFolder !== "General" &&
      window.confirm(
        `Delete folder "${currentFolder}" and all its notes? This cannot be undone.`,
      )
    ) {
      deleteFolder(currentFolder);
      setCurrentFolder("General");
      setCurrentNoteId(null);
      setTextContent("");
      setTitle("Untitled Note");
    }
  };

  // Drawing handlers
  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = contextRef.current;
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    setIsDrawing(true);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = contextRef.current;
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (window.confirm("Clear the canvas?")) {
      const ctx = contextRef.current;
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      addLog("Cleared canvas");
    }
  };

  const downloadNote = () => {
    if (mode === "text") {
      const element = document.createElement("a");
      const file = new Blob([textContent], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = `${title}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } else {
      const canvas = canvasRef.current;
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${title}.png`;
      link.click();
    }
    addLog(`Downloaded note: ${title}`);
  };

  // Autosave: compare against lastSavedRef and save if changed
  useEffect(() => {
    const interval = setInterval(() => {
      let needsSave = false;
      if (mode === "text") {
        if (
          textContent !== lastSavedRef.current.content ||
          title !== lastSavedRef.current.title ||
          currentFolder !== lastSavedRef.current.folder
        )
          needsSave = true;
      } else {
        const canvas = canvasRef.current;
        let image = "";
        try {
          image = canvas ? canvas.toDataURL() : "";
          // eslint-disable-next-line no-unused-vars
        } catch (e) {
          image = "";
        }
        if (
          image !== lastSavedRef.current.image ||
          title !== lastSavedRef.current.title ||
          currentFolder !== lastSavedRef.current.folder
        )
          needsSave = true;
      }

      if (needsSave) {
        // call save path
        if (mode === "text") {
          if (currentNoteId) {
            updateNote(currentFolder, currentNoteId, {
              title: title || "Untitled Note",
              content: textContent,
              type: mode,
            });
            lastSavedRef.current = {
              title,
              content: textContent,
              mode,
              image: "",
              folder: currentFolder,
            };
            addLog(`Auto-saved: ${title}`);
          } else {
            const created = addNote(currentFolder, {
              title: title || "Untitled Note",
              content: textContent,
              type: mode,
            });
            if (created && created.id) setCurrentNoteId(created.id);
            lastSavedRef.current = {
              title,
              content: textContent,
              mode,
              image: "",
              folder: currentFolder,
            };
            addLog(`Auto-saved (created): ${title}`);
          }
        } else {
          const canvas = canvasRef.current;
          const data = canvas ? canvas.toDataURL() : "";
          if (currentNoteId) {
            updateNote(currentFolder, currentNoteId, {
              title: title || "Untitled Note",
              content: data,
              type: "draw",
            });
            lastSavedRef.current = {
              title,
              content: "",
              mode: "draw",
              image: data,
              folder: currentFolder,
            };
            addLog(`Auto-saved drawing: ${title}`);
          } else {
            const created = addNote(currentFolder, {
              title: title || "Untitled Note",
              content: data,
              type: "draw",
            });
            if (created && created.id) setCurrentNoteId(created.id);
            lastSavedRef.current = {
              title,
              content: "",
              mode: "draw",
              image: data,
              folder: currentFolder,
            };
            addLog(`Auto-saved drawing (created): ${title}`);
          }
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [
    textContent,
    title,
    mode,
    currentFolder,
    currentNoteId,
    addNote,
    updateNote,
    addLog,
  ]);

  const currentFolderNotes = folders[currentFolder]?.notes || [];

  return (
    <div className={styles.container}>
      {/* Sidebar with Folders */}
      <aside className={styles.sidebar}>
        <div className={styles.foldersHeader}>
          <h3>📁 Folders</h3>
          <button
            className={styles.addFolderBtn}
            onClick={() => setShowNewFolderInput(true)}
            title="Create new folder"
          >
            ➕
          </button>
        </div>

        {showNewFolderInput && (
          <div className={styles.newFolderInput}>
            <input
              type="text"
              placeholder="Folder name..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              autoFocus
            />
            <button onClick={handleCreateFolder}>✓</button>
            <button onClick={() => setShowNewFolderInput(false)}>✕</button>
          </div>
        )}

        <div className={styles.foldersList}>
          {Object.keys(folders).map((folder) => (
            <div
              key={folder}
              className={`${styles.folderItem} ${currentFolder === folder ? styles.active : ""}`}
            >
              <button
                className={styles.folderBtn}
                onClick={() => handleFolderChange(folder)}
              >
                📁 {folder}
                <span className={styles.noteCount}>
                  ({folders[folder]?.notes?.length || 0})
                </span>
              </button>
              {folder !== "General" && currentFolder === folder && (
                <div className={styles.folderActions}>
                  <button
                    onClick={() => setShowRenameFolder(true)}
                    title="Rename"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={handleDeleteFolder}
                    title="Delete"
                    className={styles.deleteBtn}
                  >
                    🗑️
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {showRenameFolder && (
          <div className={styles.renameInput}>
            <input
              type="text"
              placeholder="New name..."
              value={renameFolderValue}
              onChange={(e) => setRenameFolderValue(e.target.value)}
              autoFocus
            />
            <button onClick={handleRenameFolder}>✓</button>
            <button onClick={() => setShowRenameFolder(false)}>✕</button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className={styles.main}>
        {/* Notes List */}
        <div className={styles.notesList}>
          <h3>Notes in {currentFolder}</h3>
          <div className={styles.notesGrid}>
            {currentFolderNotes.map((note) => (
              <div
                key={note.id}
                className={`${styles.noteItem} ${currentNoteId === note.id ? styles.selected : ""}`}
                onClick={() => handleSelectNote(note.id)}
              >
                <div className={styles.noteIcon}>
                  {note.type === "draw" ? "✍️" : "📝"}
                </div>
                <div className={styles.noteTitle}>{note.title}</div>
                <div className={styles.noteTime}>
                  {new Date(note.timestamp).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
          {currentFolderNotes.length === 0 && (
            <p className={styles.emptyState}>No notes in this folder yet</p>
          )}
        </div>

        {/* Editor */}
        <div className={styles.editor}>
          <div className={styles.header}>
            <input
              type="text"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={styles.titleInput}
            />
            <div className={styles.modeToggle}>
              <button
                className={`${styles.modeBtn} ${mode === "text" ? styles.active : ""}`}
                onClick={() => setMode("text")}
                title="Text mode"
              >
                📝 Text
              </button>
              <button
                className={`${styles.modeBtn} ${mode === "draw" ? styles.active : ""}`}
                onClick={() => setMode("draw")}
                title="Handwritten mode"
              >
                ✍️ Draw
              </button>
            </div>
          </div>

          {/* Text Mode */}
          {mode === "text" && (
            <div className={styles.textEditor}>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Start typing your notes here..."
                className={styles.textarea}
              />
              <div className={styles.actions}>
                <button onClick={handleSaveNote} className={styles.saveBtn}>
                  💾 Save
                </button>
                <button onClick={downloadNote} className={styles.downloadBtn}>
                  ⬇️ Download
                </button>
                {currentNoteId && (
                  <button
                    onClick={handleDeleteNote}
                    className={styles.deleteBtn}
                  >
                    🗑️ Delete
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Draw Mode */}
          {mode === "draw" && (
            <div className={styles.drawMode}>
              <div className={styles.drawControls}>
                <div className={styles.controlGroup}>
                  <label>Color</label>
                  <input
                    type="color"
                    value={brushColor}
                    onChange={(e) => setBrushColor(e.target.value)}
                    className={styles.colorPicker}
                  />
                </div>
                <div className={styles.controlGroup}>
                  <label>Size: {brushSize}px</label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className={styles.sizeSlider}
                  />
                </div>
                <button onClick={clearCanvas} className={styles.clearBtn}>
                  🗑️ Clear
                </button>
                <button onClick={handleSaveNote} className={styles.saveBtn}>
                  💾 Save
                </button>
                <button onClick={downloadNote} className={styles.downloadBtn}>
                  ⬇️ Download
                </button>
                {currentNoteId && (
                  <button
                    onClick={handleDeleteNote}
                    className={styles.deleteBtn}
                  >
                    🗑️ Delete
                  </button>
                )}
              </div>
              <canvas
                ref={canvasRef}
                className={styles.canvas}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              />
            </div>
          )}
        </div>
      </main>

      <div className={styles.info}>
        <p>💾 Auto-saving to local storage every 3 seconds</p>
      </div>
    </div>
  );
}

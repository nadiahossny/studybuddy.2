import React, { useEffect, useRef, useState } from "react";
import { useData } from "../../hooks/useData";
import styles from "./Coloring.module.css";

export default function Coloring() {
  const { addLog } = useData();
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("brush");
  const [color, setColor] = useState("#000000");
  const [brushSize, setBrushSize] = useState(3);
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [uploadedImage, setUploadedImage] = useState(null);

  const saveHistory = useRef((ctx) => {
    if (!ctx) return;
    const canvas = ctx.canvas;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => {
      const newHistory = prev.slice(0, historyStep + 1);
      newHistory.push(imageData);
      setHistoryStep(newHistory.length - 1);
      return newHistory;
    });
  });

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width;
    canvas.height = rect.height;

    // Fill with white background or uploaded image
    if (uploadedImage) {
      ctx.drawImage(uploadedImage, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    contextRef.current = ctx;
    if (saveHistory.current) {
      saveHistory.current(ctx);
    }
  }, [uploadedImage]);

  const undo = () => {
    if (historyStep > 0 && contextRef.current && history[historyStep - 1]) {
      const newStep = historyStep - 1;
      contextRef.current.putImageData(history[newStep], 0, 0);
      setHistoryStep(newStep);
    }
  };

  const redo = () => {
    if (
      historyStep < history.length - 1 &&
      contextRef.current &&
      history[historyStep + 1]
    ) {
      const newStep = historyStep + 1;
      contextRef.current.putImageData(history[newStep], 0, 0);
      setHistoryStep(newStep);
    }
  };

  const clearCanvas = () => {
    const ctx = contextRef.current;
    if (!ctx) return;
    if (window.confirm("Clear the entire canvas?")) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      if (saveHistory.current) {
        saveHistory.current(ctx);
      }
      addLog("Cleared coloring canvas");
    }
  };

  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);

    if (tool === "brush") {
      startDrawing(x, y);
    } else if (tool === "eraser") {
      startErasing(x, y);
    } else if (tool === "fill") {
      floodFill(x, y);
      if (saveHistory.current && contextRef.current) {
        saveHistory.current(contextRef.current);
      }
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === "brush") {
      draw(x, y);
    } else if (tool === "eraser") {
      erase(x, y);
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && (tool === "brush" || tool === "eraser")) {
      if (saveHistory.current && contextRef.current) {
        saveHistory.current(contextRef.current);
      }
    }
    setIsDrawing(false);
  };

  const startDrawing = (x, y) => {
    const ctx = contextRef.current;
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const draw = (x, y) => {
    const ctx = contextRef.current;
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const startErasing = (x, y) => {
    const ctx = contextRef.current;
    if (!ctx) return;
    ctx.clearRect(x - brushSize / 2, y - brushSize / 2, brushSize, brushSize);
  };

  const erase = (x, y) => {
    const ctx = contextRef.current;
    if (!ctx) return;
    ctx.clearRect(x - brushSize / 2, y - brushSize / 2, brushSize, brushSize);
  };

  const floodFill = (startX, startY) => {
    const ctx = contextRef.current;
    if (!ctx) return;
    const imageData = ctx.getImageData(
      0,
      0,
      ctx.canvas.width,
      ctx.canvas.height,
    );
    const data = imageData.data;

    const width = imageData.width;
    const height = imageData.height;

    // Get the color at the start point
    const startIndex = (Math.floor(startY) * width + Math.floor(startX)) * 4;
    const [r, g, b, a] = [
      data[startIndex],
      data[startIndex + 1],
      data[startIndex + 2],
      data[startIndex + 3],
    ];

    // Parse fill color
    const hexToRgb = (hex) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? [
            parseInt(result[1], 16),
            parseInt(result[2], 16),
            parseInt(result[3], 16),
            255,
          ]
        : [0, 0, 0, 255];
    };

    const [fr, fg, fb, fa] = hexToRgb(color);

    // Flood fill algorithm
    const stack = [[Math.floor(startX), Math.floor(startY)]];
    const visited = new Set();

    while (stack.length > 0) {
      const [x, y] = stack.pop();
      const key = `${x},${y}`;

      if (visited.has(key) || x < 0 || x >= width || y < 0 || y >= height) {
        continue;
      }

      visited.add(key);

      const index = (y * width + x) * 4;

      if (
        data[index] === r &&
        data[index + 1] === g &&
        data[index + 2] === b &&
        data[index + 3] === a
      ) {
        data[index] = fr;
        data[index + 1] = fg;
        data[index + 2] = fb;
        data[index + 3] = fa;

        stack.push([x + 1, y]);
        stack.push([x - 1, y]);
        stack.push([x, y + 1]);
        stack.push([x, y - 1]);
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `coloring-${Date.now()}.png`;
    link.click();
    addLog("Downloaded coloring image");
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        addLog(`Uploaded image for coloring`);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={styles.container}>
      <h1>🎨 Coloring Page</h1>

      <div className={styles.controls}>
        {/* Photo Upload */}
        <div className={styles.uploadGroup}>
          <label>📸 Upload Photo</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            style={{ display: "none" }}
          />
          <button
            className={styles.uploadBtn}
            onClick={() => fileInputRef.current?.click()}
          >
            📤 Choose Image
          </button>
          {uploadedImage && (
            <span className={styles.uploadInfo}>Image loaded ✓</span>
          )}
        </div>

        {/* Tool Selection */}
        <div className={styles.toolGroup}>
          <label>Tool</label>
          <div className={styles.toolButtons}>
            <button
              className={`${styles.toolBtn} ${
                tool === "brush" ? styles.active : ""
              }`}
              onClick={() => setTool("brush")}
              title="Brush"
            >
              🖌️ Brush
            </button>
            <button
              className={`${styles.toolBtn} ${
                tool === "eraser" ? styles.active : ""
              }`}
              onClick={() => setTool("eraser")}
              title="Eraser"
            >
              🧹 Eraser
            </button>
            <button
              className={`${styles.toolBtn} ${
                tool === "fill" ? styles.active : ""
              }`}
              onClick={() => setTool("fill")}
              title="Fill Bucket"
            >
              🪣 Fill
            </button>
          </div>
        </div>

        {/* Color Picker */}
        <div className={styles.colorGroup}>
          <label>Color</label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className={styles.colorPicker}
          />
          <span className={styles.colorValue}>{color.toUpperCase()}</span>
        </div>

        {/* Brush Size */}
        {tool !== "fill" && (
          <div className={styles.sizeGroup}>
            <label>Size: {brushSize}px</label>
            <input
              type="range"
              min="1"
              max="30"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className={styles.sizeSlider}
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className={styles.actionButtons}>
          <button
            className={styles.actionBtn}
            onClick={undo}
            disabled={historyStep <= 0}
            title="Undo"
          >
            ↶ Undo
          </button>
          <button
            className={styles.actionBtn}
            onClick={redo}
            disabled={historyStep >= history.length - 1}
            title="Redo"
          >
            ↷ Redo
          </button>
          <button
            className={styles.clearBtn}
            onClick={clearCanvas}
            title="Clear"
          >
            🗑️ Clear
          </button>
          <button
            className={styles.downloadBtn}
            onClick={downloadImage}
            title="Download"
          >
            ⬇️ Download
          </button>
        </div>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      <div className={styles.info}>
        <p>
          {uploadedImage
            ? "Upload a photo to color it in!"
            : "Select a tool and start coloring!"}
        </p>
      </div>
    </div>
  );
}

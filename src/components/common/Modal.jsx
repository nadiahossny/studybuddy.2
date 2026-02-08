// src/components/common/Modal.jsx
import React from 'react';
import { createPortal } from 'react-dom';
import styles from './Modal.module.css'; // Use CSS Modules

export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return createPortal(
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>{title}</h3>
          <button onClick={onClose} className={styles.closeBtn}>&times;</button>
        </div>
        <div className={styles.content}>{children}</div>
      </div>
    </div>,
    document.getElementById('modal-root') // Add <div id="modal-root"></div> to index.html
  );
}
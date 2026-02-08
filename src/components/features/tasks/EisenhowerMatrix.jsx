import React from 'react';
import styles from './EisenhowerMatrix.module.css';

const PRIORITIES = [
  { id: 'urgent-important', label: 'Do First', color: '#ffcdd2', desc: 'Urgent & Important' },
  { id: 'urgent-unimportant', label: 'Delegate', color: '#ffe0b2', desc: 'Urgent, Not Important' },
  { id: 'unurgent-important', label: 'Schedule', color: '#c8e6c9', desc: 'Not Urgent, Important' },
  { id: 'unurgent-unimportant', label: 'Eliminate', color: '#e1f5fe', desc: 'Not Urgent, Not Important' },
];

export default function EisenhowerMatrix({ selected, onSelect }) {
  return (
    <div className={styles.matrixGrid}>
      {PRIORITIES.map(p => (
        <div 
          key={p.id}
          className={`${styles.quadrant} ${selected === p.id ? styles.active : ''}`}
          style={{ backgroundColor: p.color }}
          onClick={() => onSelect(p.id)}
        >
          <strong>{p.label}</strong>
          <small>{p.desc}</small>
        </div>
      ))}
    </div>
  );
}
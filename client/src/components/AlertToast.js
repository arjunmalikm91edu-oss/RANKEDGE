import React from 'react';

export default function AlertToast({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="alert-toast">
      <span>{message}</span>
      <button type="button" className="toast-x" onClick={onClose}>&times;</button>
    </div>
  );
}

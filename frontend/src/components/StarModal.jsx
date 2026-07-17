import { useEffect, useRef } from "react";
import { resolveImageUrl, MOODS } from "../api.js";
import Button from "./Button.jsx";
import "./StarModal.css";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function StarModal({ memory, onClose, onEdit, onDelete }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    dialogRef.current?.focus();
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!memory) return null;

  const mood = MOODS.find((m) => m.value === memory.mood);

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div
        className="modal-card torn-card"
        style={{ borderTop: `6px solid ${memory.color}` }}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="memory-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <span className="tape modal-card__tape" style={{ left: "50%", transform: "translateX(-50%) rotate(-2deg)", top: "-14px" }} />

        <button className="modal-close" onClick={onClose} aria-label="Close memory">
          &times;
        </button>

        {memory.image && (
          <div className="modal-card__image-wrap">
            <img src={resolveImageUrl(memory.image)} alt="" className="modal-card__image" />
          </div>
        )}

        <div className="modal-card__meta">
          <span className="modal-card__mood">
            {mood ? `${mood.emoji} ${mood.label}` : memory.mood}
          </span>
          <span className="modal-card__date">
            {formatDate(memory.date)}
            {memory.time ? ` \u00b7 ${memory.time}` : ""}
          </span>
        </div>

        <h2 id="memory-title" className="modal-card__title">
          {memory.title}
        </h2>

        <p className="modal-card__body">{memory.memory}</p>

        <div className="modal-card__actions">
          <Button variant="secondary" size="sm" onClick={() => onEdit(memory)}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete(memory)}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

export default StarModal;

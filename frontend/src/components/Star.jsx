import "./Star.css";

/**
 * A single clickable paper star inside the jar, representing one memory.
 */
function Star({ memory, onClick, style }) {
  return (
    <button
      type="button"
      className="star"
      style={{ ...style, "--star-color": memory.color }}
      onClick={() => onClick(memory)}
      aria-label={`Open memory: ${memory.title}`}
      title={memory.title}
    >
      <svg viewBox="0 0 24 24" className="star__svg">
        <path d="M12 1l3 7.5L23 10l-6.5 5 1.8 8L12 19l-6.3 4L7.5 15 1 10l8-1.5z" />
      </svg>
    </button>
  );
}

export default Star;

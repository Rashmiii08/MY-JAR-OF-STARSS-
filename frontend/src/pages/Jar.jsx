import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchMemories,
  fetchRandomMemory,
  deleteMemory as deleteMemoryRequest,
  MOODS,
} from "../api.js";
import Star from "../components/Star.jsx";
import StarModal from "../components/StarModal.jsx";
import Button from "../components/Button.jsx";
import "./Jar.css";

// Deterministic pseudo-random position/size per star id so stars don't
// jump around between re-renders.
function seededPosition(id) {
  const seed = id * 9301 + 49297;
  const rand = (n) => ((seed * (n + 1)) % 233280) / 233280;
  return {
    top: `${10 + rand(1) * 68}%`,
    left: `${8 + rand(2) * 78}%`,
    delay: `${(rand(3) * 4).toFixed(2)}s`,
  };
}

function Jar() {
  const navigate = useNavigate();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [moodFilter, setMoodFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [activeMemory, setActiveMemory] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [randomPulse, setRandomPulse] = useState(false);

  const loadMemories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchMemories();
      setMemories(data);
    } catch (err) {
      setError(err.message || "Could not load your jar.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemories();
  }, [loadMemories]);

  const filtered = useMemo(() => {
    return memories.filter((m) => {
      const matchesSearch =
        !searchTerm ||
        m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.memory.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesMood = !moodFilter || m.mood === moodFilter;
      const matchesDate = !dateFilter || m.date === dateFilter;
      return matchesSearch && matchesMood && matchesDate;
    });
  }, [memories, searchTerm, moodFilter, dateFilter]);

  async function handleRandom() {
    setRandomPulse(true);
    setTimeout(() => setRandomPulse(false), 500);
    try {
      const memory = await fetchRandomMemory();
      setActiveMemory(memory);
    } catch (err) {
      setError(err.message || "Your jar is empty so far.");
    }
  }

  function handleEdit(memory) {
    navigate("/create", { state: { memory } });
  }

  async function handleConfirmDelete() {
    if (!confirmDelete) return;
    try {
      await deleteMemoryRequest(confirmDelete.id);
      setMemories((prev) => prev.filter((m) => m.id !== confirmDelete.id));
      setActiveMemory(null);
      setConfirmDelete(null);
    } catch (err) {
      setError(err.message || "Could not delete this memory.");
    }
  }

  function clearFilters() {
    setSearchTerm("");
    setMoodFilter("");
    setDateFilter("");
  }

  const hasFilters = searchTerm || moodFilter || dateFilter;

  return (
    <div className="jar-page container">
      <div className="jar-page__header">
        <div>
          <p className="jar-page__eyebrow">your collection</p>
          <h1>Open the jar</h1>
        </div>
        <div className="jar-page__header-actions">
          <Button variant="secondary" onClick={handleRandom} disabled={memories.length === 0}>
            <span className={randomPulse ? "pulse" : ""}>&#10022;</span> Random Memory
          </Button>
          <Button to="/create" variant="primary">
            Create Star
          </Button>
        </div>
      </div>

      <div className="jar-page__filters torn-card">
        <input
          type="search"
          placeholder="Search your memories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search memories"
        />
        <select
          value={moodFilter}
          onChange={(e) => setMoodFilter(e.target.value)}
          aria-label="Filter by mood"
        >
          <option value="">All moods</option>
          {MOODS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.emoji} {m.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
        />
        {hasFilters && (
          <button className="jar-page__clear" onClick={clearFilters} type="button">
            Clear
          </button>
        )}
      </div>

      {error && <p className="jar-page__error">{error}</p>}

      {loading ? (
        <p className="jar-page__status">Warming up the jar...</p>
      ) : memories.length === 0 ? (
        <div className="jar-empty torn-card">
          <p>Your jar is empty for now.</p>
          <Button to="/create" variant="primary">
            Add your first star
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="jar-empty torn-card">
          <p>No memories match those filters.</p>
          <button className="jar-page__clear" onClick={clearFilters} type="button">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="jar-container">
          <svg viewBox="0 0 400 460" className="jar-outline" aria-hidden="true">
            <path
              d="M120 90 L120 55 Q120 30 145 30 L255 30 Q280 30 280 55 L280 90
                 Q340 120 340 200 L340 380 Q340 430 280 430 L120 430
                 Q60 430 60 380 L60 200 Q60 120 120 90 Z"
              fill="rgba(255,255,255,0.28)"
              stroke="var(--ink)"
              strokeOpacity="0.45"
              strokeWidth="3"
            />
            <path
              d="M120 55 Q120 30 145 30 L255 30 Q280 30 280 55 L280 88 L120 88 Z"
              fill="var(--tape)"
              stroke="var(--ink)"
              strokeOpacity="0.45"
              strokeWidth="3"
            />
          </svg>

          <div className="jar-stars">
            {filtered.map((memory) => {
              const pos = seededPosition(memory.id);
              return (
                <Star
                  key={memory.id}
                  memory={memory}
                  onClick={setActiveMemory}
                  style={{
                    top: pos.top,
                    left: pos.left,
                    animationDelay: pos.delay,
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {activeMemory && (
        <StarModal
          memory={activeMemory}
          onClose={() => setActiveMemory(null)}
          onEdit={handleEdit}
          onDelete={setConfirmDelete}
        />
      )}

      {confirmDelete && (
        <div className="confirm-overlay" onMouseDown={() => setConfirmDelete(null)}>
          <div className="confirm-card torn-card" onMouseDown={(e) => e.stopPropagation()}>
            <h3>Let this star go?</h3>
            <p>&ldquo;{confirmDelete.title}&rdquo; will be removed for good.</p>
            <div className="confirm-card__actions">
              <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
                Keep it
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Jar;

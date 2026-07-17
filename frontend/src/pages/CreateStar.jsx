import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createMemory, updateMemory, resolveImageUrl, MOODS, STAR_COLORS } from "../api.js";
import Button from "../components/Button.jsx";
import "./CreateStar.css";

const MEMORY_LIMIT = 2000;
const TITLE_LIMIT = 80;

function CreateStar() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingMemory = location.state?.memory || null;
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState(editingMemory?.title || "");
  const [memory, setMemory] = useState(editingMemory?.memory || "");
  const [date, setDate] = useState(editingMemory?.date || "");
  const [time, setTime] = useState(editingMemory?.time || "");
  const [mood, setMood] = useState(editingMemory?.mood || "");
  const [color, setColor] = useState(editingMemory?.color || STAR_COLORS[0].value);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    editingMemory?.image ? resolveImageUrl(editingMemory.image) : null
  );
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!date && !editingMemory) {
      const today = new Date().toISOString().slice(0, 10);
      setDate(today);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setRemoveExistingImage(false);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  }

  function handleRemoveImage() {
    setImageFile(null);
    setImagePreview(null);
    setRemoveExistingImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function validate() {
    const next = {};
    if (!title.trim()) next.title = "Give your memory a title.";
    else if (title.length > TITLE_LIMIT) next.title = `Keep it under ${TITLE_LIMIT} characters.`;

    if (!memory.trim()) next.memory = "Write down what happened.";
    else if (memory.length > MEMORY_LIMIT) next.memory = `Keep it under ${MEMORY_LIMIT} characters.`;

    if (!date) next.date = "Pick a date.";
    if (!mood) next.mood = "Choose how it felt.";
    if (!color) next.color = "Pick a color for your star.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("memory", memory.trim());
    formData.append("date", date);
    formData.append("time", time);
    formData.append("mood", mood);
    formData.append("color", color);
    if (imageFile) formData.append("image", imageFile);
    if (removeExistingImage) formData.append("remove_image", "true");

    setSubmitting(true);
    try {
      if (editingMemory) {
        await updateMemory(editingMemory.id, formData);
      } else {
        await createMemory(formData);
      }
      navigate("/jar");
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      setSubmitError(err.message || "Could not save this memory.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="create-star container">
      <div className="create-star__intro">
        <p className="create-star__eyebrow">
          {editingMemory ? "editing a memory" : "a new memory"}
        </p>
        <h1>{editingMemory ? "Touch up this star" : "Fold a new star"}</h1>
        <p className="create-star__lede">
          Take your time. This is just for you.
        </p>
      </div>

      <form className="create-star__form torn-card" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={TITLE_LIMIT}
            placeholder="A name for this moment"
            aria-invalid={Boolean(errors.title)}
          />
          <div className="field__footer">
            {errors.title && <span className="field__error">{errors.title}</span>}
            <span className="field__counter">{title.length}/{TITLE_LIMIT}</span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="memory">Memory</label>
          <textarea
            id="memory"
            value={memory}
            onChange={(e) => setMemory(e.target.value)}
            maxLength={MEMORY_LIMIT}
            rows={6}
            placeholder="What happened? How did it feel?"
            aria-invalid={Boolean(errors.memory)}
          />
          <div className="field__footer">
            {errors.memory && <span className="field__error">{errors.memory}</span>}
            <span className="field__counter">{memory.length}/{MEMORY_LIMIT}</span>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-invalid={Boolean(errors.date)}
            />
            {errors.date && <span className="field__error">{errors.date}</span>}
          </div>
          <div className="field">
            <label htmlFor="time">Time (optional)</label>
            <input
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label>Mood</label>
          <div className="mood-grid" role="radiogroup" aria-label="Mood">
            {MOODS.map((m) => (
              <button
                type="button"
                key={m.value}
                className={`mood-chip ${mood === m.value ? "is-selected" : ""}`}
                onClick={() => setMood(m.value)}
                role="radio"
                aria-checked={mood === m.value}
              >
                <span aria-hidden="true">{m.emoji}</span> {m.label}
              </button>
            ))}
          </div>
          {errors.mood && <span className="field__error">{errors.mood}</span>}
        </div>

        <div className="field">
          <label>Star color</label>
          <div className="color-grid" role="radiogroup" aria-label="Star color">
            {STAR_COLORS.map((c) => (
              <button
                type="button"
                key={c.value}
                className={`color-swatch ${color === c.value ? "is-selected" : ""}`}
                style={{ backgroundColor: c.value }}
                onClick={() => setColor(c.value)}
                role="radio"
                aria-checked={color === c.value}
                aria-label={c.label}
                title={c.label}
              />
            ))}
          </div>
          {errors.color && <span className="field__error">{errors.color}</span>}
        </div>

        <div className="field">
          <label htmlFor="image">Photo (optional)</label>
          <input
            id="image"
            type="file"
            accept="image/png, image/jpeg, image/gif, image/webp"
            onChange={handleImageChange}
            ref={fileInputRef}
          />
          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Selected memory preview" />
              <button type="button" className="image-preview__remove" onClick={handleRemoveImage}>
                Remove photo
              </button>
            </div>
          )}
          {errors.image && <span className="field__error">{errors.image}</span>}
        </div>

        {submitError && <p className="form-error">{submitError}</p>}

        <div className="create-star__actions">
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? "Saving..." : editingMemory ? "Save changes" : "Save star"}
          </Button>
          <Button to="/jar" variant="ghost">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

export default CreateStar;

import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Dices, X, Feather, ImagePlus, Check, Sparkles, HardDrive } from "lucide-react";
import { MOODS, STAR_COLORS, localOnly, resolveImageUrl } from "../api";
import { saveEntry, errorText, dateKey } from "../journal";
import { prompts } from "../collection";
import Star, { Mood } from "../components/Star";
import Button, { IconButton } from "../components/Button";
import "./CreateStar.css";

export default function CreateStar({ entries, saved, status, reload }) {
  const [params] = useSearchParams();
  const edit = params.get("edit");
  const entry = entries.find((m) => m.id === Number(edit));
  if (status !== "ready" || (edit && !entry)) {
    const loading = status === "loading";
    return (
      <section className="empty">
        <h2>
          {loading
            ? "Getting your paper ready…"
            : edit && status === "ready"
              ? "Star not found"
              : "Couldn’t open the journal"}
        </h2>
        {status !== "ready" && !loading && (
          <>
            <p role="alert">{status}</p>
            <Button onClick={reload}>Try again</Button>
          </>
        )}
        {!loading && (
          <Button variant="secondary" to="/jar">
            Back to my jar
          </Button>
        )}
      </section>
    );
  }
  return <Editor original={entry} saved={saved} />;
}

function Editor({ original, saved }) {
  const navigate = useNavigate();
  const picker = useRef(null);
  const [fields, setFields] = useState(() => ({
    title: original?.title ?? "",
    memory: original?.memory ?? "",
    date: original?.date ?? dateKey(),
    time: original?.time ?? "",
    mood: original?.mood || "joyful",
    color: original?.color || "#E0C36B",
  }));
  const [prompt, setPrompt] = useState(() => Math.floor(Math.random() * prompts.length));
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(resolveImageUrl(original?.image));
  const [removePhoto, setRemove] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  useEffect(() => {
    if (!dirty || submitting) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, submitting]);
  function change(key, value) {
    setDirty(true);
    setFields((f) => ({ ...f, [key]: value }));
    setError("");
  }
  function selectPhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (
      !/^image\/(jpeg|png|gif|webp)$/.test(file.type) ||
      !/\.(jpe?g|png|gif|webp)$/i.test(file.name)
    ) {
      setError("Choose a JPG, PNG, GIF or WebP photo.");
      return;
    }
    if (file.size > 8_000_000) {
      setError("Please choose a photo under 8 MB.");
      return;
    }
    setError("");
    setDirty(true);
    setPhoto(file);
    setRemove(false);
  }
  function clearPhoto() {
    setPhoto(null);
    setRemove(true);
    setDirty(true);
    setPreview(null);
    setError("");
  }
  async function submit(e) {
    e.preventDefault();
    if (submitting) return;
    const values = { ...fields, title: fields.title.trim(), memory: fields.memory.trim() };
    if (!values.title || !values.memory) {
      setError("Add a title and a memory before folding your star.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const entry = await saveEntry(values, original, photo, removePhoto);
      saved(entry, !!original);
      navigate("/jar", { replace: true, state: { fresh: original ? null : entry.id } });
    } catch (e) {
      setError(errorText(e));
      setSubmitting(false);
    }
  }
  function cancel() {
    if (!dirty || window.confirm("Discard your unsaved changes?")) navigate("/jar");
  }
  return (
    <section className="write-page">
      <div className="write-heading">
        <h1>{original ? "Edit your star" : "Create a star"}</h1>
        <p>
          <HardDrive size={16} />
          {localOnly ? "Saved in this browser" : "Saved on the journal server"}
        </p>
      </div>
      <form className="editor paper" onSubmit={submit}>
        <div className="writing">
          <div className="when">
            <label>
              Date
              <input
                type="date"
                value={fields.date}
                required
                min="0001-01-01"
                max="9999-12-31"
                onChange={(e) => change("date", e.target.value)}
              />
            </label>
            <label>
              Time <span>(optional)</span>
              <input type="time" value={fields.time} onChange={(e) => change("time", e.target.value)} />
            </label>
          </div>
          <label className="sr-only" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            className="title-input"
            placeholder="Give this moment a name"
            required
            maxLength="80"
            value={fields.title}
            onChange={(e) => change("title", e.target.value)}
          />
          <label className="sr-only" htmlFor="memory">
            Memory
          </label>
          <textarea
            id="memory"
            required
            maxLength="2000"
            rows="6"
            placeholder="What do you want to remember?"
            value={fields.memory}
            onChange={(e) => change("memory", e.target.value)}
          />
          <div className="writing-footer">
            <button type="button" className="text-button" onClick={() => picker.current.click()}>
              <ImagePlus size={18} />
              {preview ? "Replace photo" : "Add a photo"}
            </button>
            <input
              ref={picker}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={selectPhoto}
            />
            <span>{fields.memory.length} / 2000</span>
          </div>
          {preview && (
            <div className="preview">
              <img alt="Selected photo" src={preview} />
              <IconButton label="Remove photo" onClick={clearPhoto}>
                <X size={18} />
              </IconButton>
            </div>
          )}
          {!original && (
            <div className="prompt">
              <Sparkles size={18} />
              <span aria-live="polite">{prompts[prompt]}</span>
              <IconButton
                label="Another writing prompt"
                onClick={() => setPrompt((prompt + 1) % prompts.length)}
              >
                <Dices size={20} />
              </IconButton>
            </div>
          )}
        </div>
        <aside className="folding">
          <div className="big-star" key={fields.color}>
            <Star size={84} color={fields.color} tilt={-11} />
          </div>
          <fieldset>
            <legend>Choose a color</legend>
            <div className="colors">
              {STAR_COLORS.map((c) => (
                <label
                  key={c.value}
                  title={c.label}
                  className="color-choice"
                  style={{ "--swatch": c.value }}
                >
                  <input
                    type="radio"
                    name="color"
                    aria-label={c.label}
                    value={c.value}
                    checked={fields.color === c.value}
                    onChange={(e) => change("color", e.target.value)}
                  />
                  {fields.color === c.value && <Check size={17} strokeWidth={2.6} />}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>How did you feel?</legend>
            <div className="mood-choices">
              {MOODS.map((m) => (
                <label key={m.value}>
                  <input
                    type="radio"
                    name="mood"
                    value={m.value}
                    checked={fields.mood === m.value}
                    onChange={(e) => change("mood", e.target.value)}
                  />
                  <Mood name={m.value} />
                </label>
              ))}
            </div>
          </fieldset>
        </aside>
        <footer className="editor-actions">
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" className="text-button" disabled={submitting} onClick={cancel}>
            Cancel
          </button>
          <Button type="submit" disabled={submitting}>
            <Feather size={18} />
            {submitting ? "Saving…" : original ? "Save changes" : "Fold into a star"}
          </Button>
        </footer>
      </form>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import { Pencil, Trash2, X, Printer, Dices, Download, Upload } from "lucide-react";
import { resolveImageUrl } from "../api";
import { errorText, dateLabel, timeLabel, removeEntry, saveBackup, importBackup } from "../journal";
import Star, { Mood } from "./Star";
import Button, { IconButton } from "./Button";
import "./StarModal.css";

export function Dialog({ children, close, title, busy = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="paper letter"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      onClick={(e) => {
        if (!busy && e.target === ref.current) close();
      }}
    >
      <div className="letter-inner">
        <IconButton label="Close" className="close" disabled={busy} onClick={close}>
          <X size={20} />
        </IconButton>
        {children}
      </div>
    </dialog>
  );
}

export function Backup({ entries, close, reload, notify }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  async function restore(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const n = await importBackup(file);
      await reload();
      notify(n ? n + (n === 1 ? " star restored" : " stars restored") : "No new stars to restore");
      close();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog close={close} title="Back up your jar" busy={busy}>
      <Star size={48} tilt={10} />
      <h2>Back up your jar</h2>
      <p>
        Your memories live in this browser. Download a copy before you clear site data or move to
        another device. Anyone with the file can read your entries and see your photos.
      </p>
      <p>
        Restoring adds missing stars and skips exact duplicates. Your current stars stay in the jar.
      </p>
      <input
        type="file"
        ref={input}
        accept=".json,application/json"
        hidden
        onChange={restore}
        onClick={(e) => {
          e.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="row">
        <Button onClick={() => saveBackup(entries)} disabled={!entries.length || busy}>
          <Download size={17} />
          Download copy
        </Button>
        <Button variant="secondary" onClick={() => input.current.click()} disabled={busy}>
          <Upload size={17} />
          {busy ? "Restoring…" : "Restore"}
        </Button>
      </div>
    </Dialog>
  );
}

export default function StarModal({ entry, close, removed, sample, another }) {
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try {
      await removeEntry(entry.id);
      removed(entry.id);
      close();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <Dialog close={close} busy={busy} title={entry.title}>
      <div className="letter-meta">
        <Star color={entry.color} size={48} tilt={-12} />
        <div>
          <Mood name={entry.mood} />
          <div>
            {dateLabel(entry.date, { day: "numeric", month: "long", year: "numeric" })}
            {entry.time && " · " + timeLabel(entry.time)}
          </div>
        </div>
      </div>
      <h2>{entry.title}</h2>
      {entry.image && (
        <img className="attached" src={resolveImageUrl(entry.image)} alt="Photo from this memory" />
      )}
      <p className="memory-text">{entry.memory}</p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {confirm ? (
        <div className="delete-check" role="alert">
          <strong>Delete this star permanently?</strong>
          <div className="row">
            <Button variant="secondary" disabled={busy} onClick={() => setConfirm(false)}>
              Keep it
            </Button>
            <Button variant="danger" disabled={busy} onClick={remove}>
              {busy ? "Deleting…" : "Delete forever"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="row letter-actions">
          {sample ? (
            <Button to="/create" className="small">
              Create my own
            </Button>
          ) : (
            <Button to={"/create?edit=" + entry.id} className="small" variant="secondary">
              <Pencil size={16} />
              Edit
            </Button>
          )}
          {another && (
            <Button className="small" variant="secondary" onClick={another}>
              <Dices size={17} />
              Another
            </Button>
          )}
          <IconButton label="Print or save as PDF" onClick={() => window.print()}>
            <Printer size={18} />
          </IconButton>
          {!sample && (
            <IconButton label="Delete star" className="delete-btn" onClick={() => setConfirm(true)}>
              <Trash2 size={18} />
            </IconButton>
          )}
        </div>
      )}
    </Dialog>
  );
}

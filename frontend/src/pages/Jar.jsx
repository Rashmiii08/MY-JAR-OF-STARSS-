import { useState } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import {
  Dices,
  Shuffle,
  Search,
  CalendarDays,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Image,
  HardDrive,
  Sparkles,
  Feather,
  ArchiveRestore,
} from "lucide-react";
import Button, { IconButton } from "../components/Button";
import Star, { Mood } from "../components/Star";
import StarModal, { Backup } from "../components/StarModal";
import { MOODS, localOnly } from "../api";
import { dateLabel } from "../journal";
import { filterStars, samples, shuffledIds } from "../collection";
import jar from "../assets/jar.webp";
import "./Jar.css";

const PER_JAR = 14;
const blank = { search: "", mood: "", date: "" };

function GlassJar({ entries, open, shuffle, spin, fresh }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(entries.length / PER_JAR);
  const current = Math.min(page, Math.max(0, pages - 1));
  const shown = entries.slice(current * PER_JAR, (current + 1) * PER_JAR);
  return (
    <div className="glass-area">
      <div className="glass-jar">
        <img src={jar} alt="" className="glass-art" />
        <div className={"jar-slots" + (spin ? " shuffling" : "")} key={spin}>
          {shown.map((m, i) => {
            const row = Math.floor(i / 3);
            const width = Math.min(3, shown.length - row * 3);
            // Keep the top-right corner clear for the ribbon and charm.
            const offset = row === 4 ? -6 : (row + spin) % 2 ? 2.4 : -2.4;
            const x = 49 + ((i % 3) - (width - 1) / 2) * 20.5 + offset;
            const y = 81.6 - row * 13.3 + Math.sin((i + spin) * 2.1) * 1.7;
            return (
              <button
                key={m.id}
                className={"jar-star" + (fresh === m.id ? " just-saved" : "")}
                aria-label={"Unfold " + m.title}
                title={m.title}
                onClick={() => open(m)}
                style={{ left: x + "%", top: y + "%", "--delay": (i % 5) * 0.04 + "s" }}
              >
                <Star color={m.color} size="100%" tilt={((i * 17 + spin * 13) % 43) - 21} />
              </button>
            );
          })}
        </div>
        {!shown.length && (
          <Link className="first-star" to="/create" aria-label="Add a star">
            <Plus size={32} />
          </Link>
        )}
      </div>
      {!!pages && (
        <div className="jar-caption">
          {pages > 1 && (
            <IconButton label="Previous stars" disabled={!current} onClick={() => setPage(current - 1)}>
              <ChevronLeft size={19} />
            </IconButton>
          )}
          <span>{pages > 1 ? "Jar " + (current + 1) + " of " + pages : "Tap a star to unfold it"}</span>
          {pages > 1 && (
            <IconButton
              label="Next stars"
              disabled={current === pages - 1}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight size={19} />
            </IconButton>
          )}
        </div>
      )}
      {!!entries.length && (
        <Button className="small" variant="secondary" onClick={shuffle}>
          <Shuffle size={17} />
          Shuffle stars
        </Button>
      )}
    </div>
  );
}

function Filters({ filters, change, reset }) {
  const active = filters.search || filters.mood || filters.date;
  return (
    <div className="filters">
      <label className="field search">
        <Search size={19} />
        <input
          aria-label="Search memories"
          type="search"
          value={filters.search}
          placeholder="Search memories"
          onChange={(e) => change({ search: e.target.value })}
        />
      </label>
      <label className="field">
        <select
          aria-label="Filter by mood"
          value={filters.mood}
          onChange={(e) => change({ mood: e.target.value })}
        >
          <option value="">All moods</option>
          {MOODS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
        <ChevronDown size={17} />
      </label>
      <label className="field date-filter">
        <CalendarDays size={17} />
        <span>{filters.date ? dateLabel(filters.date) : "Any date"}</span>
        <input
          aria-label="Filter by date"
          type="date"
          value={filters.date}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker?.();
            } catch {
              /* use native picker */
            }
          }}
          onChange={(e) => change({ date: e.target.value })}
        />
      </label>
      {active && (
        <button type="button" className="text-button clear" onClick={reset}>
          <X size={16} />
          Clear filters
        </button>
      )}
    </div>
  );
}

function Rows({ entries, open, timeline }) {
  return (
    <div className="memory-list">
      {entries.map((m, i) => {
        const month = m.date.slice(0, 7);
        const first = !i || month !== entries[i - 1].date.slice(0, 7);
        return (
          <div key={m.id}>
            {timeline && first && (
              <h2 className="month">{dateLabel(m.date, { month: "long", year: "numeric" })}</h2>
            )}
            <button className="memory-row" onClick={() => open(m)}>
              <Star color={m.color} tilt={(i % 4) * 7 - 13} size={36} />
              <div className="summary">
                <strong>{m.title}</strong>
                <span>
                  {dateLabel(m.date)}
                  {m.image && <Image size={15} aria-label="Photo attached" />}
                </span>
              </div>
              <Mood name={m.mood} />
              <ChevronRight size={18} className="reveal" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function Jar({ entries, status, reload, timeline = false, removed, notify }) {
  const [params] = useSearchParams();
  const sample = params.get("sample") === "1";
  const route = timeline ? "/timeline" : "/jar";
  const location = useLocation();
  const [filters, setFilters] = useState(blank);
  const [selected, open] = useState(null);
  const [backup, setBackup] = useState(false);
  const [order, setOrder] = useState([]);
  const [spin, setSpin] = useState(0);
  const data = sample ? samples : entries;
  const found = filterStars(data, filters);
  const ranks = new Map(order.map((id, i) => [id, i]));
  const ordered = order.length
    ? [...found].sort((a, b) => (ranks.get(a.id) ?? -1) - (ranks.get(b.id) ?? -1))
    : found;
  const ready = sample || status === "ready";
  function shuffle() {
    setOrder(shuffledIds(ordered));
    setSpin((n) => n + 1);
  }
  function surprise() {
    const choices = found.filter((m) => m.id !== selected?.id);
    open(choices[Math.floor(Math.random() * choices.length)]);
  }
  function reset() {
    setFilters(blank);
    setOrder([]);
    setSpin(0);
  }
  const title = timeline ? (sample ? "Sample timeline" : "Timeline") : sample ? "Sample jar" : "My jar";
  const loading = status === "loading";

  return (
    <section className={"jar-page" + (timeline ? " timeline" : "")}>
      {sample && (
        <div className="demo-note">
          <Sparkles size={17} />
          Example memories{" "}
          <Link to={route} onClick={reset}>
            Return to my {timeline ? "timeline" : "jar"}
          </Link>
        </div>
      )}
      {!ready ? (
        <div className="empty">
          <h1>{loading ? "Opening your jar…" : "Your jar couldn’t open"}</h1>
          {!loading && (
            <>
              <p role="alert">{status}</p>
              <Button onClick={reload}>Try again</Button>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="journal-heading">
            <div>
              <h1>{title}</h1>
              <p aria-live="polite">
                {found.length !== data.length && found.length + " of "}
                {data.length} {data.length === 1 ? "memory" : "memories"}
              </p>
            </div>
            <div className="jar-actions">
              {!!found.length && (
                <Button variant="secondary" onClick={surprise}>
                  <Dices size={19} />
                  Surprise me
                </Button>
              )}
              <Button to="/create" className="new-mobile">
                <Plus size={18} />
                New star
              </Button>
            </div>
          </div>
          <div className="collection">
            {!timeline && (
              <GlassJar
                entries={ordered}
                key={JSON.stringify(filters) + sample}
                spin={spin}
                shuffle={shuffle}
                open={open}
                fresh={!spin && location.state?.fresh}
              />
            )}
            <div className="shelf">
              {data.length ? (
                <>
                  <Filters
                    filters={filters}
                    change={(values) => setFilters((f) => ({ ...f, ...values }))}
                    reset={reset}
                  />
                  {found.length ? (
                    <Rows entries={found} open={open} timeline={timeline} />
                  ) : (
                    <div className="empty">
                      <h2>No matching stars</h2>
                      <p>Try another word, mood or date.</p>
                      <Button variant="secondary" onClick={reset}>
                        See all stars
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="empty">
                  <Star size={52} tilt={-13} />
                  <h2>{timeline ? "A story waiting to begin" : "Your first star starts here."}</h2>
                  <p>
                    {timeline
                      ? "Once you save a memory, you’ll see it here, arranged by month."
                      : "Write down a moment, pick a color and watch your paper star land in the jar."}
                  </p>
                  <Button to="/create">
                    <Feather size={19} />
                    Create a star
                  </Button>
                  <Link to={route + "?sample=1"} className="text-button" onClick={reset}>
                    <Sparkles size={17} />
                    {timeline ? "Explore a sample timeline" : "Explore a sample jar"}
                  </Link>
                </div>
              )}
              <div className="shelf-foot">
                {sample ? (
                  <Link className="text-button" to={(timeline ? "/jar" : "/timeline") + "?sample=1"}>
                    {timeline ? "See sample jar" : "See sample timeline"}
                  </Link>
                ) : (
                  <>
                    <span>
                      <HardDrive size={16} />
                      {localOnly ? "Saved in this browser" : "Saved on the journal server"}
                    </span>
                    {data.length > 0 && (
                      <Link className="text-button" to={route + "?sample=1"} onClick={reset}>
                        <Sparkles size={16} />
                        Try a sample
                      </Link>
                    )}
                    {localOnly && (
                      <button className="text-button" onClick={() => setBackup(true)}>
                        <ArchiveRestore size={16} />
                        Backup &amp; restore
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
      {selected && (
        <StarModal
          key={selected.id}
          entry={selected}
          close={() => open(null)}
          another={found.length > 1 ? surprise : null}
          removed={removed}
          sample={sample}
        />
      )}
      {backup && (
        <Backup
          entries={entries}
          reload={reload}
          notify={notify}
          close={() => {
            reset();
            setBackup(false);
          }}
        />
      )}
    </section>
  );
}

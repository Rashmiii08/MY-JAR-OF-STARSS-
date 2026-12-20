import { useState, useCallback, useEffect, useRef } from "react";
import { Routes, Route, Link, NavLink, useLocation } from "react-router-dom";
import { Sun, Moon, Plus, Menu, X, Check } from "lucide-react";
import Star from "./components/Star";
import Button, { IconButton } from "./components/Button";
import Sound from "./components/Sound";
import Home from "./pages/Home";
import CreateStar from "./pages/CreateStar";
import Jar from "./pages/Jar";
import NotFound from "./pages/NotFound";
import { errorText, readAll, newestFirst } from "./journal";
import "./App.css";

function Header({ theme, toggle, page }) {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const day = theme === "day";
  const ThemeIcon = day ? Moon : Sun;
  useEffect(() => {
    if (!open) return;
    function close(e) {
      if (e.key === "Escape" || (e.type === "pointerdown" && !header.current?.contains(e.target)))
        setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <header className="mast" ref={header}>
      <Link className="brand" to="/" onClick={() => setOpen(false)}>
        <span className="logo" aria-hidden="true">
          <Star size="100%" tilt={-12} />
        </span>
        My Jar of Stars
      </Link>
      <nav
        aria-label="Main"
        className={open ? "expanded" : ""}
        id="navigation"
        onClick={() => setOpen(false)}
      >
        <NavLink to="/">Home</NavLink>
        <NavLink to="/jar">My Jar</NavLink>
        <NavLink to="/timeline">Timeline</NavLink>
        <NavLink className="mobile-only" to="/create">
          Create a star
        </NavLink>
      </nav>
      <div className="tools">
        {(page === "/jar" || page === "/timeline") && (
          <Button to="/create" className="small nav-create">
            <Plus size={18} />
            New star
          </Button>
        )}
        <Sound />
        <IconButton label={day ? "Switch to night" : "Switch to day"} onClick={toggle}>
          <ThemeIcon size={21} />
        </IconButton>
        <IconButton
          className="mobile-only"
          aria-expanded={open}
          aria-controls="navigation"
          label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </IconButton>
      </div>
    </header>
  );
}

function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      {Array.from({ length: 54 }, (_, i) => (
        <i
          key={i}
          style={{
            top: ((i * i * 3 + 23 * i + 3) % 89) + "%",
            left: ((i * 71.7 + 7) % 99) + "%",
            animationDelay: -(i % 11) * 0.61 + "s",
            animationDuration: 3.8 + (i % 9) * 0.61 + "s",
          }}
        />
      ))}
    </div>
  );
}

function initialTheme() {
  try {
    return localStorage.getItem("stars-theme") === "day" ? "day" : "night";
  } catch {
    return "night";
  }
}

export default function App() {
  const { pathname, search } = useLocation();
  const [theme, setTheme] = useState(initialTheme);
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState("loading");
  const [toast, notify] = useState("");
  const revision = useRef(0);
  const reload = useCallback(async () => {
    const n = ++revision.current;
    setStatus("loading");
    try {
      const records = await readAll();
      if (revision.current === n) {
        setEntries(records);
        setStatus("ready");
      }
    } catch (error) {
      if (revision.current === n) setStatus(errorText(error));
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => notify(""), 3100);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("stars-theme", theme);
    } catch {
      /* session only */
    }
  }, [theme]);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      ({ "/jar": "My Jar", "/create": "Write a memory", "/timeline": "Timeline" }[pathname] || "Home") +
      " · My Jar of Stars";
  }, [pathname, search]);
  function saved(record, edit) {
    setEntries((prev) => [record, ...prev.filter((m) => m.id !== record.id)].sort(newestFirst));
    notify(edit ? "Your star has been updated" : "One more star in your jar!");
  }
  function removed(id) {
    setEntries((prev) => prev.filter((m) => m.id !== id));
    notify("Star deleted");
  }
  const journal = { entries, status, reload, removed, notify };
  return (
    <div className={"shell " + (pathname === "/" ? "landing" : "inside")} data-theme={theme}>
      <div className="scenery" aria-hidden="true" />
      <Sky />
      <Header
        theme={theme}
        toggle={() => setTheme(theme === "day" ? "night" : "day")}
        page={pathname}
      />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jar" element={<Jar {...journal} />} />
          <Route path="/timeline" element={<Jar {...journal} timeline />} />
          <Route path="/create" element={<CreateStar {...journal} saved={saved} key={search} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {toast && (
        <div role="status" className="toast">
          <Check size={18} />
          {toast}
        </div>
      )}
    </div>
  );
}

import { Routes, Route, Link, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import CreateStar from "./pages/CreateStar.jsx";
import Jar from "./pages/Jar.jsx";
import NotFound from "./pages/NotFound.jsx";
import "./App.css";

function App() {
  const location = useLocation();

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              &#10022;
            </span>
            <span className="brand__name">My Jar of Stars</span>
          </Link>
          <nav className="site-nav">
            <Link
              to="/jar"
              className={location.pathname === "/jar" ? "is-active" : ""}
            >
              Open Jar
            </Link>
            <Link
              to="/create"
              className={location.pathname === "/create" ? "is-active" : ""}
            >
              Create Star
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateStar />} />
          <Route path="/jar" element={<Jar />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>Made for the memories worth keeping. &mdash; My Jar of Stars</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

import Button from "../components/Button.jsx";
import "./NotFound.css";

function NotFound() {
  return (
    <div className="not-found container">
      <svg viewBox="0 0 24 24" className="not-found__star" aria-hidden="true">
        <path d="M12 1l3 7.5L23 10l-6.5 5 1.8 8L12 19l-6.3 4L7.5 15 1 10l8-1.5z" />
      </svg>
      <p className="not-found__eyebrow">page not found</p>
      <h1>This star drifted off.</h1>
      <p className="not-found__text">
        There's nothing here &mdash; but your jar is right where you left it.
      </p>
      <Button to="/" variant="primary">
        Back to safety
      </Button>
    </div>
  );
}

export default NotFound;

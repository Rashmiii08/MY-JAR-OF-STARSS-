import { Link } from "react-router-dom";
import { Feather } from "lucide-react";
import Button from "./Button";
import { JarIcon } from "./Star";
import "./Hero.css";

function Ornament() {
  return (
    <svg
      className="ornament"
      width="136"
      height="42"
      viewBox="0 0 136 42"
      aria-hidden="true"
      fill="currentColor"
    >
      <path
        d="M2 25Q31 37 57 22T109 8"
        stroke="currentColor"
        fill="none"
        strokeDasharray="1 5"
        strokeLinecap="round"
        opacity=".85"
      />
      <path d="M51 2Q52 17 63 19Q52 20 51 36Q49 20 38 19Q49 18 51 2ZM82 6Q82 13 89 14Q82 15 82 22Q81 15 75 14Q81 13 82 6ZM20 17Q20 24 25 25Q20 26 20 32Q19 26 15 25Q19 24 20 17Z" />
      <circle cx="35" cy="10" r="1.4" />
      <circle cx="65" cy="29" r="1.8" />
      <circle cx="94" cy="3" r="1.1" />
    </svg>
  );
}

export default function Hero() {
  return (
    <>
      <div className="intro">
        <Ornament />
        <h1>
          Little moments,
          <br />
          <em>
            kept in stars.
            <svg viewBox="0 0 330 23" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M4 20 Q131 -3 323 9 Q189 4 72 19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </em>
        </h1>
        <p>
          Fold your favorite memories into paper stars.
          <br className="wide-break" /> Open one whenever you want to feel it again.
        </p>
        <div className="calls">
          <Button to="/create">
            <Feather size={20} />
            Create a star
          </Button>
          <Button variant="secondary" to="/jar">
            <JarIcon size={22} />
            Open my jar
          </Button>
        </div>
      </div>
      <Link to="/jar" aria-label="Explore your star jar" className="jar-link">
        <span className="shine">✦</span>
        <span className="shine">✦</span>
        <span className="shine">✦</span>
      </Link>
    </>
  );
}

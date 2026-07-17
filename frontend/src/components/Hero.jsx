import Button from "./Button.jsx";
import "./Hero.css";

const FLOATERS = [
  { top: "12%", left: "8%", size: 14, delay: "0s", color: "var(--marigold)" },
  { top: "22%", left: "88%", size: 10, delay: "1.2s", color: "var(--rosewood)" },
  { top: "68%", left: "5%", size: 12, delay: "2.1s", color: "var(--periwinkle)" },
  { top: "78%", left: "90%", size: 16, delay: "0.6s", color: "var(--sage)" },
  { top: "8%", left: "48%", size: 9, delay: "1.7s", color: "var(--lilac)" },
  { top: "85%", left: "45%", size: 11, delay: "2.6s", color: "var(--honey)" },
];

function Star({ size, color }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        d="M12 1l3 7.5L23 10l-6.5 5 1.8 8L12 19l-6.3 4L7.5 15 1 10l8-1.5z"
        fill={color}
      />
    </svg>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero__floaters" aria-hidden="true">
        {FLOATERS.map((f, i) => (
          <span
            key={i}
            className="hero__floater"
            style={{ top: f.top, left: f.left, animationDelay: f.delay }}
          >
            <Star size={f.size} color={f.color} />
          </span>
        ))}
      </div>

      <div className="container hero__inner">
        <p className="hero__eyebrow">a quiet place for the good days</p>
        <h1 className="hero__title">
          Keep every little
          <br />
          moment of light.
        </h1>
        <p className="hero__subtitle">
          Fold a memory into a paper star, drop it into your jar, and watch
          your good days collect &mdash; one small light at a time.
        </p>

        <div className="hero__actions">
          <Button to="/create" variant="primary" size="md">
            Create a Star
          </Button>
          <Button to="/jar" variant="secondary" size="md">
            Open the Jar
          </Button>
        </div>

        <div className="hero__jar" role="img" aria-label="Illustration of a glass jar filled with colorful paper stars">
          <svg viewBox="0 0 260 300" className="jar-illustration">
            <ellipse cx="130" cy="284" rx="70" ry="10" fill="rgba(58,50,38,0.08)" />
            <path
              d="M75 60 L75 40 Q75 24 91 24 L169 24 Q185 24 185 40 L185 60
                 Q212 78 212 130 L212 230 Q212 268 174 268 L86 268
                 Q48 268 48 230 L48 130 Q48 78 75 60 Z"
              fill="rgba(255,255,255,0.35)"
              stroke="var(--ink)"
              strokeOpacity="0.5"
              strokeWidth="2.5"
            />
            <path
              d="M75 40 Q75 24 91 24 L169 24 Q185 24 185 40 L185 58 L75 58 Z"
              fill="var(--tape)"
              stroke="var(--ink)"
              strokeOpacity="0.5"
              strokeWidth="2.5"
            />
            <g>
              <g transform="translate(95,150) rotate(-10)"><path d="M0 -14L4.1 -4.3L15 -4.3L6.4 2.3L9.5 12.7L0 6.5L-9.5 12.7L-6.4 2.3L-15 -4.3L-4.1 -4.3Z" fill="var(--rosewood)"/></g>
              <g transform="translate(135,190) rotate(14)"><path d="M0 -16L4.7 -5L17 -5L7.3 2.6L10.9 14.5L0 7.4L-10.9 14.5L-7.3 2.6L-17 -5L-4.7 -5Z" fill="var(--periwinkle)"/></g>
              <g transform="translate(160,140) rotate(-18)"><path d="M0 -12L3.5 -3.7L13 -3.7L5.5 2L8.2 11L0 5.6L-8.2 11L-5.5 2L-13 -3.7L-3.5 -3.7Z" fill="var(--marigold)"/></g>
              <g transform="translate(110,210) rotate(6)"><path d="M0 -13L3.8 -4L14 -4L6 2.2L8.9 12L0 6.1L-8.9 12L-6 2.2L-14 -4L-3.8 -4Z" fill="var(--sage)"/></g>
              <g transform="translate(150,225) rotate(-6)"><path d="M0 -11L3.2 -3.4L12 -3.4L5.1 1.9L7.6 10.2L0 5.2L-7.6 10.2L-5.1 1.9L-12 -3.4L-3.2 -3.4Z" fill="var(--lilac)"/></g>
              <g transform="translate(125,165) rotate(20)"><path d="M0 -10L2.9 -3.1L11 -3.1L4.7 1.7L7 9.3L0 4.7L-7 9.3L-4.7 1.7L-11 -3.1L-2.9 -3.1Z" fill="var(--honey)"/></g>
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}

export default Hero;

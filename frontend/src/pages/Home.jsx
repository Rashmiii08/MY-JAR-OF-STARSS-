import Hero from "../components/Hero.jsx";
import "./Home.css";

const STEPS = [
  {
    title: "Write it down",
    text: "A title, the memory itself, and the mood it left behind &mdash; nothing more is required.",
  },
  {
    title: "Fold your star",
    text: "Pick a color and, if you like, a photo. Every star looks a little different, just like every memory.",
  },
  {
    title: "Drop it in the jar",
    text: "Watch it settle among the others. Shake the jar anytime to relive a random one.",
  },
];

function Home() {
  return (
    <div className="home">
      <Hero />

      <section className="how-it-works container">
        <h2 className="how-it-works__title">How a memory becomes a star</h2>
        <div className="how-it-works__grid">
          {STEPS.map((step, i) => (
            <div className="how-it-works__card torn-card" key={step.title}>
              <span className="how-it-works__index">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-cta container">
        <div className="home-cta__card">
          <h2>Your jar is waiting.</h2>
          <p>Start with one memory. The rest will follow.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;

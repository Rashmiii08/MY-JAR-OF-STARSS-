import Button from "../components/Button";
import Star from "../components/Star";
import "./NotFound.css";

export default function NotFound() {
  return (
    <section className="lost">
      <Star size={70} />
      <h1>A little lost?</h1>
      <Button to="/">Back home</Button>
    </section>
  );
}

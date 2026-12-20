import { Sun, Flower2, Moon, Sparkles, Heart, Award, Feather, Sprout } from "lucide-react";
import { MOODS } from "../api";
import "./Star.css";

const symbols = {
  joyful: Sun,
  grateful: Flower2,
  peaceful: Moon,
  excited: Sparkles,
  loved: Heart,
  proud: Award,
  nostalgic: Feather,
  hopeful: Sprout,
};

export function Mood({ name }) {
  const Icon = symbols[name] || Sparkles;
  return (
    <span className="mood">
      <Icon size={17} />
      {MOODS.find((m) => m.value === name)?.label || name}
    </span>
  );
}

export function JarIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 2.5h12v3H6zM8 5.5v1c0 2-4 1.6-4 5V19a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 19v-7.5c0-3.4-4-3-4-5v-1" />
      <path
        strokeWidth="1.35"
        d="m12 9.5 1.4 2.8 3.1.5-2.25 2.2.53 3.1L12 16.6l-2.78 1.5.53-3.1-2.25-2.2 3.1-.5z"
      />
    </svg>
  );
}

export default function Star({ color = "#ffbd50", size = 44, tilt = 0 }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="origami"
      style={{ color, transform: "rotate(" + tilt + "deg)" }}
      aria-hidden="true"
    >
      <path fill="currentColor" d="M50 2 66 33 99 39 75 63 80 96 50 81 20 96 25 63 1 39 34 33Z" />
      <g fill="white">
        <path opacity=".49" d="M50 2 50 51 34 33Z" />
        <path opacity=".67" d="M34 33 50 51 1 39Z" />
        <path opacity=".31" d="M50 51 66 33 99 39Z" />
        <path opacity=".38" d="M50 51 80 96 50 81Z" />
        <path opacity=".21" d="M50 51 25 63 20 96Z" />
      </g>
      <g fill="#611332">
        <path opacity=".12" d="M66 33 50 51 50 2Z" />
        <path opacity=".2" d="M99 39 75 63 50 51Z" />
        <path opacity=".12" d="M50 51 50 81 20 96Z" />
        <path opacity=".16" d="M34 33 1 39 25 63 50 51 1 39Z" />
      </g>
      <path
        d="M1 39 50 51 99 39M50 2V51L20 96M50 51 80 96"
        stroke="#fff7d0"
        fill="none"
        opacity=".52"
      />
    </svg>
  );
}

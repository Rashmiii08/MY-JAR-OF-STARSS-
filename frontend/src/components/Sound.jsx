import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { IconButton } from "./Button";

const melody = [
  392, 493.88, 587.33, 0, 659.25, 587.33, 493.88, 0, 329.63, 392, 493.88, 0, 440, 392, 293.66, 0,
  261.63, 329.63, 392, 493.88, 0, 440, 392, 0,
];

export default function Sound() {
  const audio = useRef(null);
  const [on, setOn] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (!on) return;
    const ctx = audio.current;
    let i = 0;
    function play() {
      if (document.hidden) return;
      const hz = melody[i++ % melody.length];
      if (!hz) return;
      const t = ctx.currentTime;
      for (const mult of [1, 2.003]) {
        const tone = ctx.createOscillator();
        const gain = ctx.createGain();
        tone.frequency.value = hz * mult;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(mult === 1 ? 0.039 : 0.005, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.9);
        tone.connect(gain).connect(ctx.destination);
        tone.start(t);
        tone.stop(t + 4);
      }
    }
    const change = () => (document.hidden ? ctx.suspend() : ctx.resume());
    document.addEventListener("visibilitychange", change);
    play();
    const timer = setInterval(play, 1000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", change);
    };
  }, [on]);
  async function toggle() {
    try {
      if (on) {
        await audio.current.close();
        audio.current = null;
      } else {
        audio.current = new (window.AudioContext || window.webkitAudioContext)();
        await audio.current.resume();
      }
      setOn(!on);
    } catch {
      setUnavailable(true);
    }
  }
  const Icon = on ? Volume2 : VolumeX;
  return (
    <IconButton
      label={unavailable ? "Audio unavailable" : on ? "Mute music" : "Play music"}
      disabled={unavailable}
      aria-pressed={on}
      onClick={toggle}
    >
      <Icon size={20} />
    </IconButton>
  );
}

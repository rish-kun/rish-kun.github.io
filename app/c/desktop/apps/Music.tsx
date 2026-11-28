"use client";

import { useEffect, useRef, useState } from "react";

// There is no real listening data wired up yet, so this widget plays a small
// loop that the page synthesises with WebAudio. Nothing is downloaded.
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
const PATTERN = [0, 2, 4, 6, 4, 2, 5, 3, 1, 3, 5, 7, 5, 3, 4, 2];
const BARS = 22;

export default function Music() {
  const [playing, setPlaying] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const raf = useRef(0);
  const bars = useRef<HTMLDivElement>(null);
  const step = useRef(0);
  const nextAt = useRef(0);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    cancelAnimationFrame(raf.current);
    ctx.current?.suspend();
    setPlaying(false);
  };

  const start = async () => {
    if (!ctx.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const c = new AC();
      const out = c.createGain();
      out.gain.value = 0.16;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1500;
      const delay = c.createDelay();
      delay.delayTime.value = 0.36;
      const fb = c.createGain();
      fb.gain.value = 0.34;
      const an = c.createAnalyser();
      an.fftSize = 64;
      lp.connect(out);
      lp.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(out);
      out.connect(an);
      an.connect(c.destination);
      ctx.current = c;
      analyser.current = an;
      (c as unknown as { _in: AudioNode })._in = lp;
    }
    const c = ctx.current;
    await c.resume();
    const input = (c as unknown as { _in: AudioNode })._in;
    nextAt.current = c.currentTime + 0.05;
    const note = (freq: number, at: number, len: number, type: OscillatorType, vol: number) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g);
      g.connect(input);
      o.start(at);
      o.stop(at + len + 0.05);
    };
    timer.current = setInterval(() => {
      while (nextAt.current < c.currentTime + 0.2) {
        const i = step.current++ % PATTERN.length;
        note(SCALE[PATTERN[i]], nextAt.current, 0.5, "triangle", 0.5);
        if (i % 8 === 0) note(SCALE[i === 0 ? 0 : 2] / 2, nextAt.current, 1.8, "sine", 0.7);
        nextAt.current += 0.24;
      }
    }, 60);
    const data = new Uint8Array(32);
    const draw = () => {
      analyser.current?.getByteFrequencyData(data);
      const kids = bars.current?.children;
      if (kids) for (let i = 0; i < kids.length; i++) (kids[i] as HTMLElement).style.transform = `scaleY(${0.08 + (data[i] / 255) * 0.92})`;
      raf.current = requestAnimationFrame(draw);
    };
    draw();
    setPlaying(true);
  };

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      cancelAnimationFrame(raf.current);
      ctx.current?.close();
    },
    [],
  );

  return (
    <div className="dk-music" data-playing={playing}>
      <div className="dk-music-top">
        <div className="dk-disc" aria-hidden>
          <i />
        </div>
        <div>
          <p className="dk-music-t">untitled loop</p>
          <p className="dk-music-a">made by this page, in your browser</p>
        </div>
      </div>
      <div className="dk-bars" ref={bars} aria-hidden>
        {Array.from({ length: BARS }, (_, i) => (
          <i key={i} style={{ ["--b" as string]: 0.18 + Math.abs(Math.sin(i * 1.7)) * 0.6 }} />
        ))}
      </div>
      <div className="dk-music-ctl">
        <button onClick={playing ? stop : start} aria-label={playing ? "Pause" : "Play"}>
          {playing ? "❚❚ pause" : "▶ play"}
        </button>
        <span>placeholder until my real listening is wired in</span>
      </div>
    </div>
  );
}

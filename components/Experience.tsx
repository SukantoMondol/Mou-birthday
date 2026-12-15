"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { content } from "../app/content";
import { fireConfetti } from "./confetti";

type Stage = "sealed" | "opening" | "open";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Experience() {
  const [stage, setStage] = useState<Stage>("sealed");

  // preview shortcut: add ?open to the link to skip the envelope
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("open")) setStage("open");
  }, []);

  // a little heart wherever she taps
  useEffect(() => {
    if (reduced()) return;
    const onDown = (e: PointerEvent) => {
      const h = document.createElement("span");
      h.className = "tap-heart";
      h.textContent = "♥";
      h.style.left = `${e.clientX}px`;
      h.style.top = `${e.clientY}px`;
      document.body.appendChild(h);
      window.setTimeout(() => h.remove(), 1100);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  const open = () => {
    if (stage !== "sealed") return;
    setStage("opening");
    window.setTimeout(() => {
      setStage("open");
      window.scrollTo(0, 0);
      fireConfetti();
    }, 2700);
  };

  return (
    <>
      <Petals />
      {stage !== "open" && <Envelope opening={stage === "opening"} onOpen={open} />}
      {stage === "open" && (
        <main className="page">
          <Hero />
          <Marquee />
          <Story />
          <Cake />
          <Wishes />
          <Gallery />
          <Reasons />
          <Letter />
          <Finale />
        </main>
      )}
    </>
  );
}

/* ---------- small decorative helpers ---------- */
function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37 + 5) % 100}%`,
            animationDuration: `${10 + ((i * 5) % 9)}s`,
            animationDelay: `${-((i * 3) % 13)}s`,
            width: `${10 + ((i * 7) % 12)}px`,
          }}
        />
      ))}
    </div>
  );
}

function Sparkles({ n = 14, className = "" }: { n?: number; className?: string }) {
  return (
    <div className={`sparkles ${className}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 53 + 7) % 96}%`,
            top: `${(i * 29 + 11) % 92}%`,
            fontSize: `${8 + ((i * 5) % 14)}px`,
            animationDelay: `${-((i * 0.7) % 4)}s`,
            animationDuration: `${2.4 + ((i * 3) % 5) * 0.5}s`,
          }}
        >
          ✦
        </i>
      ))}
    </div>
  );
}

function useInView<T extends HTMLElement>(threshold = 0.2, once = true) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);
  return [ref, inView] as const;
}

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);
  return (
    <div ref={ref} className={`reveal ${seen ? "is-seen" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function Heading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Reveal className="heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <span className="rule" aria-hidden="true" />
    </Reveal>
  );
}

function Letters({ text, start = 0, step = 70 }: { text: string; start?: number; step?: number }) {
  let n = 0;
  return (
    <>
      {text.split(" ").map((word, w) => (
        <span className="word" key={w}>
          {Array.from(word).map((ch, k) => (
            <span className="ch" key={k} style={{ animationDelay: `${start + n++ * step}ms` }}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/* ---------- envelope ---------- */
function Envelope({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  return (
    <section className={`gate ${opening ? "is-opening" : ""}`}>
      <Sparkles n={18} />
      <p className="gate-eyebrow">A little something</p>
      <div className="env-wrap">
        <span className="env-glow" aria-hidden="true" />
        <button className="env" onClick={onOpen} aria-label="খামটা খোলো">
          <span className="env-back" />
          <span className="env-card">
            <span className="env-card-script">Happy Birthday</span>
            <span className="env-card-name">{content.nameBn}</span>
          </span>
          <span className="env-front" />
          <span className="env-flap" />
          <span className="env-seal">{content.name.charAt(0)}</span>
        </button>
      </div>
      <p className="gate-to">
        {content.envelopeLine}, <strong>{content.nameBn}</strong>
      </p>
      <p className="gate-hint">খামটা ছুঁয়ে খোলো</p>
      {/* hero photo preloads while the envelope is on screen */}
      <Image className="preload" src={content.photos[0].src} alt="" width={960} height={1280} priority sizes="(max-width: 700px) 82vw, 400px" />
    </section>
  );
}

/* ---------- hero ---------- */
const BALLOONS = ["#e0457b", "#f7a8c4", "#e2b07a", "#b0205a", "#ffc4d8", "#f06a9b"];

function Hero() {
  const hero = content.photos[0];
  return (
    <section className="hero">
      <div className="hero-balloons" aria-hidden="true">
        {BALLOONS.map((c, i) => (
          <span
            key={i}
            style={
              {
                "--c": c,
                left: `${[4, 86, 16, 76, -3, 93][i]}%`,
                animationDuration: `${13 + i * 2}s`,
                animationDelay: `${-i * 3.1}s`,
                "--s": 0.7 + (i % 3) * 0.18,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <Sparkles n={16} />
      <p className="hero-script" aria-label="Happy Birthday">
        <Letters text="Happy Birthday" start={300} />
      </p>
      <h1 className="hero-name">{content.name}</h1>
      <div className="arch-wrap">
        <span className="rays" aria-hidden="true" />
        <span className="ring ring-1" aria-hidden="true" />
        <span className="ring ring-2" aria-hidden="true" />
        <div className="arch">
          <Image src={hero.src} alt={content.nameBn} width={960} height={1280} priority sizes="(max-width: 700px) 82vw, 400px" />
          <span className="shine" aria-hidden="true" />
        </div>
      </div>
      <p className="hero-bn">শুভ জন্মদিন, {content.nameBn}</p>
      <p className="hero-line">{content.heroLine}</p>
      <span className="scroll-cue" aria-hidden="true" />
    </section>
  );
}

function Marquee({ flip = false }: { flip?: boolean }) {
  const item = (
    <span>
      Happy Birthday <i>✦</i> শুভ জন্মদিন <i>✦</i> {content.name} <i>✦</i> {content.nameBn} <i>✦</i>{" "}
    </span>
  );
  return (
    <div className={`marquee ${flip ? "is-flip" : ""}`} aria-hidden="true">
      <div>
        {item}
        {item}
        {item}
        {item}
      </div>
    </div>
  );
}

/* ---------- cinematic story ---------- */
function Story() {
  const slides = content.story;
  const [ref, inView] = useInView<HTMLElement>(0.35, false);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % slides.length), 4600);
    return () => window.clearInterval(id);
  }, [inView, slides.length, i]);

  return (
    <section className="story" ref={ref} onClick={() => setI((v) => (v + 1) % slides.length)}>
      {slides.map((s, k) => (
        <div key={s.src} className={`story-slide ${k === i ? "is-active" : ""}`} aria-hidden={k !== i}>
          <span className="story-bg" style={{ backgroundImage: `url(${s.src})` }} />
          <div className="story-frame">
            <Image src={s.src} alt="" width={960} height={1280} sizes="(max-width: 700px) 100vw, 540px" />
          </div>
          <p className="story-line">{s.line}</p>
        </div>
      ))}
      <div className="story-shade" aria-hidden="true" />
      <p className="story-eyebrow">My favourite person</p>
      <div className="story-dots" aria-hidden="true">
        {slides.map((s, k) => (
          <span key={s.src} className={k === i ? "is-active" : k < i ? "is-done" : ""}>
            <b />
          </span>
        ))}
      </div>
    </section>
  );
}

/* ---------- cake ---------- */
function Cake() {
  const [out, setOut] = useState<boolean[]>([false, false, false, false, false]);
  const allOut = out.every(Boolean);
  const celebrated = useRef(false);

  useEffect(() => {
    if (allOut && !celebrated.current) {
      celebrated.current = true;
      fireConfetti(3600);
    }
    if (!allOut) celebrated.current = false;
  }, [allOut]);

  const blow = (i: number) => setOut((o) => o.map((v, k) => (k === i ? true : v)));

  return (
    <section className="section cake-sec">
      <Heading eyebrow="Make a wish" title="একটা ইচ্ছে করো" />
      <Reveal>
        <div className={`cake ${allOut ? "is-out" : ""}`}>
          <span className="cake-glow" aria-hidden="true" />
          <div className="candles">
            {out.map((o, i) => (
              <button key={i} className={`candle ${o ? "is-out" : ""}`} onClick={() => blow(i)} aria-label={`মোমবাতি ${i + 1}`}>
                <span className="flame" />
                <span className="smoke" />
              </button>
            ))}
          </div>
          <div className="tier tier-top" />
          <div className="tier tier-bottom" />
          <div className="plate" />
        </div>
        <p className="cake-msg" aria-live="polite">
          {allOut ? "তোমার মনের ইচ্ছেটা পূরণ হোক ✨" : "চোখ বন্ধ করে একটা ইচ্ছে করো, তারপর মোমবাতিগুলো ছুঁয়ে নিভিয়ে দাও"}
        </p>
        {allOut ? (
          <button className="btn ghost" onClick={() => setOut(out.map(() => false))}>
            আবার জ্বালাও
          </button>
        ) : (
          <button className="btn" onClick={() => setOut(out.map(() => true))}>
            এক ফুঁয়ে সব নেভাও
          </button>
        )}
      </Reveal>
    </section>
  );
}

/* ---------- balloon wishes ---------- */
function Wishes() {
  const [popped, setPopped] = useState<boolean[]>(content.wishes.map(() => false));
  const pop = (i: number) => setPopped((p) => p.map((v, k) => (k === i ? true : v)));
  return (
    <section className="section wishes-sec">
      <Heading eyebrow="Pop a wish" title="বেলুন ফাটাও, শুভেচ্ছা নাও" />
      <p className="sub">প্রতিটা বেলুনের ভেতরে তোমার জন্য একটা করে চাওয়া লুকানো আছে</p>
      <div className="wishes">
        {content.wishes.map((w, i) => (
          <Reveal key={i} delay={(i % 3) * 110}>
            <div className={`wish ${popped[i] ? "is-popped" : ""}`}>
              <button
                className="balloon"
                onClick={() => pop(i)}
                disabled={popped[i]}
                aria-label={`বেলুন ${i + 1}`}
                style={{ "--c": BALLOONS[i % BALLOONS.length], animationDelay: `${-i * 0.6}s` } as React.CSSProperties}
              />
              <span className="wish-burst" aria-hidden="true">
                {Array.from({ length: 8 }, (_, k) => (
                  <i key={k} style={{ "--a": `${k * 45}deg` } as React.CSSProperties} />
                ))}
              </span>
              <p className="wish-text">{w}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- gallery ---------- */
function Film({ photos, reverse }: { photos: { src: string }[]; reverse?: boolean }) {
  const row = [...photos, ...photos];
  return (
    <div className={`film-row ${reverse ? "is-reverse" : ""}`}>
      {row.map((p, i) => (
        <Image key={i} src={p.src} alt="" width={480} height={640} sizes="190px" />
      ))}
    </div>
  );
}

type Photo = { src: string; caption: string };

/* 3D album: centre photo big, neighbours tilted away */
function Coverflow({ photos, onOpen }: { photos: Photo[]; onOpen: (i: number) => void }) {
  const n = photos.length;
  const [cur, setCur] = useState(0);
  const [ref, inView] = useInView<HTMLDivElement>(0.4, false);
  const touched = useRef(0);
  const tx = useRef<number | null>(null);

  useEffect(() => {
    if (!inView || reduced()) return;
    const id = window.setInterval(() => {
      if (Date.now() - touched.current > 6000) setCur((c) => (c + 1) % n);
    }, 2800);
    return () => window.clearInterval(id);
  }, [inView, n]);

  const go = (d: number) => {
    touched.current = Date.now();
    setCur((c) => (c + d + n) % n);
  };
  const half = Math.floor(n / 2);

  return (
    <div
      className="cover"
      ref={ref}
      onTouchStart={(e) => (tx.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (tx.current === null) return;
        const dx = e.changedTouches[0].clientX - tx.current;
        tx.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="cover-stage">
        {photos.map((p, i) => {
          const d = ((i - cur + n + half) % n) - half;
          const a = Math.abs(d);
          return (
            <button
              key={p.src}
              className={`cover-card ${a === 0 ? "is-center" : ""}`}
              tabIndex={a === 0 ? 0 : -1}
              aria-label={p.caption}
              style={{
                transform: `translateX(${d * 58}%) scale(${Math.max(0.5, 1 - a * 0.15)}) rotateY(${Math.max(-60, Math.min(60, d * -26))}deg)`,
                zIndex: 20 - a,
                opacity: a > 2 ? 0 : 1,
                filter: a ? `brightness(${1 - a * 0.14})` : "none",
                pointerEvents: a > 2 ? "none" : "auto",
              }}
              onClick={() => {
                touched.current = Date.now();
                if (a === 0) onOpen(i);
                else setCur(i);
              }}
            >
              {a <= 3 && <Image src={p.src} alt="" width={960} height={1280} sizes="(max-width: 700px) 64vw, 340px" loading="eager" />}
            </button>
          );
        })}
      </div>
      <p className="cover-cap" key={cur}>
        {photos[cur].caption}
      </p>
      <div className="cover-ctrl">
        <button onClick={() => go(-1)} aria-label="আগের ছবি">
          ‹
        </button>
        <span>
          {String(cur + 1).padStart(2, "0")} <i>/</i> {n}
        </span>
        <button onClick={() => go(1)} aria-label="পরের ছবি">
          ›
        </button>
      </div>
    </div>
  );
}

/* photos arranged in the shape of a heart */
const HEART = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];

function HeartCollage({ photos, onOpen }: { photos: Photo[]; onOpen: (i: number) => void }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  let k = 0;
  return (
    <div className={`heart ${inView ? "is-in" : ""}`} ref={ref}>
      {HEART.join("")
        .split("")
        .map((c, cell) => {
          if (c === "0") return <span key={cell} />;
          const order = k++;
          const pi = order % photos.length;
          return (
            <button
              key={cell}
              className="heart-tile"
              style={{ "--i": order } as React.CSSProperties}
              onClick={() => onOpen(pi)}
              aria-label={photos[pi].caption}
            >
              <Image src={photos[pi].src} alt="" width={480} height={640} sizes="(max-width: 700px) 14vw, 90px" />
            </button>
          );
        })}
    </div>
  );
}

function Gallery() {
  const photos = content.photos;
  const half = Math.ceil(photos.length / 2);
  const [idx, setIdx] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const step = useCallback(
    (d: number) => setIdx((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length]
  );

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [idx, step]);

  return (
    <section className="gallery-sec">
      <div className="section section-tight">
        <Heading eyebrow="Swipe through" title="তোমার কিছু মুহূর্ত" />
        <p className="sub">ডানে বাঁয়ে সরিয়ে দেখো, ছবিতে ছুঁলে বড় হবে</p>
      </div>
      <Coverflow photos={photos} onOpen={setIdx} />

      <div className="film" aria-hidden="true">
        <Film photos={photos.slice(0, half)} />
        <Film photos={photos.slice(half)} reverse />
      </div>

      <div className="section section-tight">
        <Heading eyebrow="My whole heart" title="আমার হৃদয়জুড়ে শুধু তুমি" />
        <HeartCollage photos={photos} onOpen={setIdx} />
        <p className="heart-note">যেদিকেই তাকাই, শুধু তোমাকেই দেখি</p>
      </div>

      <div className="section section-tight wall">
        <Heading eyebrow="Every little memory" title="স্মৃতির দেয়াল" />
        <div className="grid">
          {photos.map((p, i) => (
            <Reveal key={p.src} delay={(i % 4) * 80}>
              <button className="polaroid" onClick={() => setIdx(i)}>
                <span className="polaroid-img">
                  <Image src={p.src} alt={p.caption} width={960} height={1280} sizes="(max-width: 700px) 44vw, 240px" />
                </span>
                <span className="polaroid-cap">{p.caption}</span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {idx !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setIdx(null)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
          }}
        >
          <button className="lb-close" aria-label="বন্ধ করো">
            ×
          </button>
          <figure onClick={(e) => e.stopPropagation()}>
            <Image key={photos[idx].src} src={photos[idx].src} alt={photos[idx].caption} width={960} height={1280} sizes="(max-width: 700px) 92vw, 520px" />
            <figcaption>{photos[idx].caption}</figcaption>
          </figure>
          <button
            className="lb-nav prev"
            aria-label="আগের ছবি"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
          >
            ‹
          </button>
          <button
            className="lb-nav next"
            aria-label="পরের ছবি"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- reasons ---------- */
function Reasons() {
  const [flipped, setFlipped] = useState<boolean[]>(content.reasons.map(() => false));
  return (
    <section className="section">
      <Heading eyebrow="Why I love you" title="তোমাকে কেন এত ভালোবাসি" />
      <p className="sub">কার্ডগুলো ছুঁয়ে উল্টে দেখো</p>
      <div className="reasons">
        {content.reasons.map((r, i) => (
          <Reveal key={r.title} delay={(i % 3) * 90}>
            <button
              className={`flip ${flipped[i] ? "is-flipped" : ""}`}
              onClick={() => setFlipped((f) => f.map((v, k) => (k === i ? !v : v)))}
              aria-pressed={flipped[i]}
            >
              <span className="flip-inner">
                <span className="flip-face flip-front">
                  <span className="flip-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flip-title">{r.title}</span>
                  <span className="flip-tap">ছুঁয়ে দেখো</span>
                </span>
                <span className="flip-face flip-back">{r.text}</span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- letter ---------- */
function graphemes(s: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(s), (x) => x.segment);
  }
  return Array.from(s);
}

function Letter() {
  const [ref, started] = useInView<HTMLDivElement>(0.25);
  const [count, setCount] = useState(0);
  const parts = useRef(content.letter.map(graphemes));
  const total = parts.current.reduce((n, p) => n + p.length, 0);
  const done = count >= total;

  useEffect(() => {
    if (!started) return;
    if (reduced()) {
      setCount(total);
      return;
    }
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= total) {
          window.clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, 28);
    return () => window.clearInterval(id);
  }, [started, total]);

  let used = 0;
  return (
    <section className="section letter-sec">
      <Heading eyebrow="A letter for you" title="তোমাকে লেখা চিঠি" />
      <div className="letter" ref={ref} onClick={() => setCount(total)}>
        <span className="letter-stamp" aria-hidden="true">
          ♥
        </span>
        <p className="letter-hi">প্রিয় {content.nameBn},</p>
        {parts.current.map((g, i) => {
          const shown = Math.max(0, Math.min(g.length, count - used));
          used += g.length;
          return (
            <p key={i}>
              <span>{g.slice(0, shown).join("")}</span>
              <span className="untyped">{g.slice(shown).join("")}</span>
            </p>
          );
        })}
        <p className={`letter-sign ${done ? "is-done" : ""}`}>
          ইতি,
          <br />
          {content.from}
        </p>
      </div>
    </section>
  );
}

/* ---------- night-sky finale with fireworks ---------- */
function Fireworks({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!active || !canvas || reduced()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const size = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    const hues = [335, 345, 320, 40, 300, 355];
    type R = { x: number; y: number; vy: number; ty: number; hue: number };
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; hue: number };
    const rockets: R[] = [];
    const parts: P[] = [];
    let last = 0;
    let raf = 0;

    const tick = (now: number) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      if (now - last > 620) {
        last = now;
        rockets.push({
          x: w * (0.12 + Math.random() * 0.76),
          y: h,
          vy: -(7 + Math.random() * 3),
          ty: h * (0.1 + Math.random() * 0.34),
          hue: hues[(Math.random() * hues.length) | 0],
        });
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        ctx.fillStyle = `hsla(${r.hue},90%,75%,.9)`;
        ctx.fillRect(r.x - 1, r.y, 2, 7);
        if (r.y <= r.ty) {
          rockets.splice(i, 1);
          const n = 54 + ((Math.random() * 30) | 0);
          for (let k = 0; k < n; k++) {
            const a = (Math.PI * 2 * k) / n;
            const s = 1.4 + Math.random() * 3.4;
            parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 60 + Math.random() * 40, hue: r.hue });
          }
        }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life++;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.035;
        p.x += p.vx;
        p.y += p.vy;
        const a = 1 - p.life / p.max;
        if (a <= 0) {
          parts.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `hsla(${p.hue},95%,${62 + a * 22}%,${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, [active]);

  return <canvas ref={ref} className="fireworks" aria-hidden="true" />;
}

function Finale() {
  const [ref, inView] = useInView<HTMLElement>(0.2, false);
  return (
    <section className={`finale-night ${inView ? "is-in" : ""}`} ref={ref}>
      <Sparkles n={34} className="stars" />
      <Fireworks active={inView} />
      <div className="finale-inner">
        <p className="finale-small">Once more, with all my heart</p>
        <p className="finale-script" aria-label="Happy Birthday">
          {inView && <Letters text="Happy Birthday" start={200} step={80} />}
        </p>
        <p className="finale-name">{content.nameBn}</p>
        <p className="finale-line">{content.finaleLine}</p>
        <div className="finale-hearts" aria-hidden="true">
          ♥ ♥ ♥
        </div>
        <button className="btn gold" onClick={() => fireConfetti(3800)}>
          আরেকবার উদযাপন করো
        </button>
        <button className="link" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          শুরু থেকে আবার দেখো
        </button>
      </div>
    </section>
  );
}

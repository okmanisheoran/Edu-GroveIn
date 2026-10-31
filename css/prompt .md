You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:
```tsx
perspective-tunnel-hero.tsx
"use client";

import {
    motion,
    useTransform,
    useReducedMotion,
    useMotionValue,
    useSpring,
    MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";

const IMAGES = [
    { src: "https://cdn.21st.dev/assets/mirror/c3/c3fbd2afa140223999a441b32ed986f61d473930002708df805a81532a326aac.jpg", title: "Chroma I" },
    { src: "https://cdn.21st.dev/assets/mirror/9d/9d8b2f675a5814476ada3736ce439bcda23c5c389e0ebf9b25d8a0c09f3bbcfe.jpg", title: "Prism III" },
    { src: "https://cdn.21st.dev/assets/mirror/8b/8bb738bf2f00d7f7ed3c3ec034adb9938ad38f4be4ac191d632a6a11ad525574.jpg", title: "Ether IV" },
    { src: "https://cdn.21st.dev/assets/mirror/ac/ac5ac700b188d7ef16ee9dab868098b59f15c440db3f71d4e8c03262a3287577.jpg", title: "Quantum V" },
    { src: "https://cdn.21st.dev/assets/mirror/ef/ef25eff6ce655fba459b3b7e7711524dc92499aa18f6c7dbea9a0fcc56a8f908.jpg", title: "Nebula VI" },
    { src: "https://cdn.21st.dev/assets/mirror/f2/f28b370a5dcbf76240f1504579c4b05fc0ff0bb990a42aff8dc2f73a5dc46072.jpg", title: "Cyber VII" },
    { src: "https://cdn.21st.dev/assets/mirror/f2/f26a1eac85704dda924820392dedfb72d51d8261d35354f83b35d683617295f3.jpg", title: "Flux VIII" },
    { src: "https://cdn.21st.dev/assets/mirror/77/7755d23eaaa0aa5b403343f44afa7a29b2d06d3065fe54c602b14ba01d00f2aa.jpg", title: "Aether IX" },
    { src: "https://cdn.21st.dev/assets/mirror/65/657317761fe9058a1d43711b13c543a71eb5199b7a5d9abf4c28479674e39cf7.jpg", title: "Chroma X" },
];


interface TunnelCardData {
    item: { src: string; title: string };
    angleCos: number;
    angleSin: number;
    radiusFactorX: number;
    radiusFactorY: number;
    rotationZ: number;
    index: number;
}

const TUNNEL_CARDS: TunnelCardData[] = IMAGES.map((item, i) => {
    const goldenAngle = i * 137.5 * (Math.PI / 180);
    const radiusFactorX = 0.28 + (i % 3) * 0.08;
    const radiusFactorY = 0.26 + (i % 2) * 0.09;

    return {
        item,
        angleCos: Math.cos(goldenAngle),
        angleSin: Math.sin(goldenAngle),
        radiusFactorX,
        radiusFactorY,
        rotationZ: (i % 2 === 0 ? 1 : -1) * (3 + (i % 5) * 2),
        index: i,
    };
});

const SPRING_CONFIG = { stiffness: 60, damping: 25, mass: 0.5 };

interface StageDimensions {
    width: number;
    height: number;
    isMobile: boolean;
}

function useCameraParallax(enabled: boolean) {
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const x = useSpring(rawX, SPRING_CONFIG);
    const y = useSpring(rawY, SPRING_CONFIG);

    useEffect(() => {
        if (!enabled) return;
        const onMove = (e: PointerEvent) => {
            rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
            rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
    }, [enabled, rawX, rawY]);

    return { x, y };
}

interface TunnelCardProps {
    card: TunnelCardData;
    progress: MotionValue<number>;
    pointer: { x: MotionValue<number>; y: MotionValue<number> };
    total: number;
    stage: StageDimensions;
}

function TunnelCard({ card, progress, pointer, total, stage }: TunnelCardProps) {
    const staggerSpan = 0.55;
    const start = (card.index / total) * (1 - staggerSpan);
    const end = start + staggerSpan;

    const localProgress = useTransform(progress, [start, end], [0, 1]);

    const farZ = stage.isMobile ? -1200 : -1700;
    const nearZ = stage.isMobile ? 350 : 500;
    const z = useTransform(localProgress, [0, 1], [farZ, nearZ]);

    const opacity = useTransform(localProgress, [0, 0.18, 0.82, 0.98], [0, 1, 1, 0]);

    const cardWidth = stage.isMobile
        ? Math.max(130, Math.min(180, stage.width * 0.38))
        : Math.max(180, Math.min(270, stage.width * 0.18));

    const baseX = card.angleCos * (stage.width * card.radiusFactorX);
    const baseY = card.angleSin * (stage.height * card.radiusFactorY);
    const panStrength = stage.isMobile ? 20 : 45;

    const transform = useTransform(
        [z, pointer.x, pointer.y],
        ([currZ, px, py]: number[]) => {
            const offsetX = baseX - px * panStrength;
            const offsetY = baseY - py * panStrength;
            return `translate3d(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px), ${currZ}px) rotateZ(${card.rotationZ}deg)`;
        }
    );

    return (
        <motion.div
            style={{
                width: cardWidth,
                transform,
                opacity,
                zIndex: card.index + 1,
            }}
            className="pointer-events-auto absolute left-1/2 top-1/2 aspect-[4/5] will-change-transform select-none cursor-pointer"
        >
            <div className="group relative h-full w-full overflow-hidden rounded-2xl bg-neutral-200 dark:bg-neutral-900 shadow-2xl shadow-neutral-950/20 dark:shadow-black/90 ring-1 ring-black/10 dark:ring-white/15 transition-all duration-500 hover:ring-indigo-500/70 dark:hover:ring-indigo-400/70 hover:shadow-indigo-500/25">
                <img
                    src={card.item.src}
                    alt={card.item.title}
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent flex items-end p-4 sm:p-5">
                    <span className="text-xs sm:text-sm font-mono tracking-widest uppercase text-white/95 drop-shadow-md">
                        {card.item.title}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}

export default function PerspectiveTunnelHero() {
    const containerRef = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();

    const [stage, setStage] = useState<StageDimensions>({
        width: 1440,
        height: 900,
        isMobile: false,
    });

    useEffect(() => {
        const updateDimensions = () => {
            setStage({
                width: window.innerWidth,
                height: window.innerHeight,
                isMobile: window.innerWidth < 768,
            });
        };

        updateDimensions();
        window.addEventListener("resize", updateDimensions);
        return () => window.removeEventListener("resize", updateDimensions);
    }, []);

    // Raw motion value controlled directly by mouse wheel / touch trackpad
    const rawProgress = useMotionValue(0);
    const smoothProgress = useSpring(rawProgress, {
        stiffness: 80,
        damping: 30,
        restDelta: 0.0001,
    });

    // Handle wheel scrolling locally inside the 100vh viewport container without page scroll
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            const current = rawProgress.get();
            const delta = e.deltaY * 0.0008; // Adjust speed of tunnel travel here
            const next = Math.min(1, Math.max(0, current + delta));
            rawProgress.set(next);
        };

        el.addEventListener("wheel", handleWheel, { passive: false });
        return () => el.removeEventListener("wheel", handleWheel);
    }, [rawProgress]);

    const pointer = useCameraParallax(!reduce);

    const titleScale = useTransform(smoothProgress, [0, 0.5, 1], [0.7, 1, 1.35]);
    const titleOpacity = useTransform(smoothProgress, [0, 0.12, 0.85, 1], [0.25, 1, 1, 0]);
    const promptOpacity = useTransform(smoothProgress, [0, 0.12], [1, 0]);

    return (
        <div
            ref={containerRef}
            className="relative h-[100svh] w-screen overflow-hidden bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white select-none flex items-center justify-center"
            style={{
                perspective: stage.isMobile ? "900px" : "1200px",
                transformStyle: "preserve-3d",
            }}
        >
            {/* Immersive Background Grid & Glow */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_60%,transparent_100%)] opacity-70 dark:opacity-65" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.2)_0%,transparent_75%)]" />

            {/* Depth Ring Guides */}
            <div className="pointer-events-none absolute h-[48vmin] w-[48vmin] rounded-full border border-indigo-500/15 dark:border-indigo-400/10" />
            <div className="pointer-events-none absolute h-[76vmin] w-[76vmin] rounded-full border border-dashed border-neutral-300/60 dark:border-white/10" />

            {/* Central Anchor Typography */}
            <motion.div
                style={{ scale: titleScale, opacity: titleOpacity }}
                className="pointer-events-none z-0 flex flex-col items-center text-center px-6 max-w-xl"
            >
                <p className="text-xs font-mono uppercase tracking-[0.4em] text-indigo-600 dark:text-indigo-400 mb-4">
                    Warp Drive Sequence
                </p>
                <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tighter leading-[0.9] bg-gradient-to-b from-neutral-950 via-neutral-800 to-neutral-400 dark:from-white dark:via-white dark:to-white/40 bg-clip-text text-transparent">
                    INTO THE
                    <br />
                    ETHER.
                </h1>
                <p className="mt-4 max-w-[36ch] text-sm sm:text-base font-light text-neutral-600 dark:text-neutral-400">
                    Scroll your trackpad or mouse wheel to fly through the spatial 3D corridor.
                </p>
            </motion.div>

            {/* Scroll Prompt */}
            <motion.div
                style={{ opacity: promptOpacity }}
                className="pointer-events-none absolute bottom-8 z-20 flex flex-col items-center gap-2 text-xs font-mono uppercase tracking-[0.3em] text-neutral-500 dark:text-neutral-400"
            >
                <span>Scroll to Explore</span>
                <div className="h-6 w-px bg-gradient-to-b from-indigo-500 to-transparent" />
            </motion.div>

            {/* 3D Z-Space Plane */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{ transformStyle: "preserve-3d" }}
            >
                {TUNNEL_CARDS.map((card, i) => (
                    <TunnelCard
                        key={i}
                        card={card}
                        progress={smoothProgress}
                        pointer={pointer}
                        total={TUNNEL_CARDS.length}
                        stage={stage}
                    />
                ))}
            </div>
        </div>
    );
}

demo.tsx
// This is a file with a demo for your component
// That's what users will see in the preview
// Create new files in this directory to add more demos

import CurtainSplitHero from "@/components/ui/perspective-tunnel-hero";

export default function DemoOne() {
    return (
        <main className="min-h-screen w-full flex items-center justify-center bg-stone-100 dark:bg-stone-950 p-4 sm:p-6 md:p-8 transition-colors duration-300">
            <div className="w-full max-w-3xl">
                <CurtainSplitHero />
            </div>
        </main>
    );
}
```

Install NPM dependencies:
```bash
framer-motion
```

Implementation Guidelines
 1. Analyze the component structure and identify all required dependencies
 2. Review the component's argumens and state
 3. Identify any required context providers or hooks and install them
 4. Questions to Ask
 - What data/props will be passed to this component?
 - Are there any specific state management requirements?
 - Are there any required assets (images, icons, etc.)?
 - What is the expected responsive behavior?
 - What is the best place to use this component in the app?

Steps to integrate
 0. Copy paste all the code above in the correct directories
 1. Install external dependencies
 2. Fill image assets with Unsplash stock images you know exist
 3. Use lucide-react icons for svgs or logos if component requires them




prompt 2 

You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:
```tsx
data-rain.tsx
// component.tsx
import { useEffect, useRef } from "react";
import "../../index.css";

export interface DataRainPalette {
  calm: string;
  mid: string;
  hot: string;
}

export interface DataRainProps {
  className?: string;
  count?: number;
  flowSpeed?: number;
  obstacleRadius?: number;
  autopilot?: boolean;
  fullscreen?: boolean;
  palette?: DataRainPalette;
}

interface EngineApi {
  refresh: () => void;
}

type RGB = readonly [number, number, number];

/* ───────────────────────────── constants ───────────────────────────── */

const MAX = 7000; // particle capacity
const L = 19; // history points per particle
const STEP = 1 / 60; // fixed physics step
const PUFFS = 32; // vortex pool size
const TAU = Math.PI * 2;
const AGE_BUCKETS = 6;
const SEGS_PER_BUCKET = 3;

const DEFAULT_CALM: RGB = [34, 230, 255];
const DEFAULT_MID: RGB = [138, 92, 255];
const DEFAULT_HOT: RGB = [255, 61, 154];
const DEFAULT_CORE: RGB = [234, 252, 255];

const BASE_ALPHA = [0.2, 0.32, 0.48];
const BASE_WIDTH = [0.7, 0.9, 1.2];
const ALPHA_GAIN = 1.3;
const HEAD_WIDTH = 1.4;

// precomputed per-step filter coefficients (the step is fixed)
const K_RELAX = 1 - Math.exp(-STEP / 0.12);
const K_Q = 1 - Math.exp(-STEP * 8);
const K_CURSOR = 1 - Math.exp(-STEP * 18);
const K_VEL = 1 - Math.exp(-STEP * 10);
const K_IN = 1 - Math.exp(-STEP / 0.06);
const K_OUT = 1 - Math.exp(-STEP / 0.2);
const FIRE_P = 0.03 * STEP;
const FIRE_DECAY = Math.exp(-STEP / 0.45);
const PUFF_DECAY = Math.exp(-STEP / 1.1);

/* ───────────────────────────── helpers ───────────────────────────── */

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseHex(input: string | undefined, fallback: RGB): RGB {
  if (!input) return fallback;
  let s = input.trim().replace(/^#/, "");
  if (s.length === 3) {
    s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
  }
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return fallback;
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

interface Wave {
  kx: number;
  ky: number;
  om: number;
  ph: number;
  au: number; // velocity amplitude along x per unit cos()
  av: number; // velocity amplitude along y per unit cos()
}

/**
 * One term of the divergence-free sway field ψ = A/|k| · sin(k·x + ωt + φ).
 * u = ∂ψ/∂y = A·sinθ·cos(·),  v = −∂ψ/∂x = −A·cosθ·cos(·)  (analytic, |(u,v)| ≤ A).
 */
function makeWave(lambda: number, angle: number, omega: number, phase: number, amp: number): Wave {
  const k = TAU / lambda;
  return {
    kx: k * Math.cos(angle),
    ky: k * Math.sin(angle),
    om: omega,
    ph: phase,
    au: amp * Math.sin(angle),
    av: -amp * Math.cos(angle),
  };
}

const WAVE_0 = makeWave(380, 0.35, 0.18, 0.7, 16);
const WAVE_1 = makeWave(620, 1.9, 0.27, 2.1, 13);
const WAVE_2 = makeWave(900, 3.4, 0.35, 4.2, 10);

/* ───────────────────────────── component ───────────────────────────── */

export default function DataRain(props: DataRainProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLCanvasElement | null>(null);
  const bloomRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef<DataRainProps>(props);
  const apiRef = useRef<EngineApi | null>(null);
  propsRef.current = props;

  useEffect(() => {
    const root = rootRef.current;
    const main = mainRef.current;
    const bloom = bloomRef.current;
    if (!root || !main || !bloom) return undefined;
    const ctx = main.getContext("2d");
    const bctx = bloom.getContext("2d");
    if (!ctx || !bctx) return undefined;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = mulberry32(7);

    let disposed = false;
    let initialised = false;
    let live = false;

    /* geometry */
    let w = 0;
    let h = 0;
    let dpr = 1;
    let bw = 1;
    let bh = 1;

    /* particles (allocated once) */
    const px = new Float32Array(MAX);
    const py = new Float32Array(MAX);
    const vx = new Float32Array(MAX);
    const vy = new Float32Array(MAX);
    const pz = new Float32Array(MAX);
    const v0 = new Float32Array(MAX);
    const qv = new Float32Array(MAX);
    const fire = new Float32Array(MAX);
    const len = new Uint8Array(MAX);
    const hx = new Float32Array(MAX * L);
    const hy = new Float32Array(MAX * L);
    let head = 0;

    /* render groups */
    const groupList: Int32Array[] = [];
    for (let g = 0; g < 6; g++) groupList.push(new Int32Array(MAX));
    const groupCount = new Int32Array(6);

    /* styles */
    const strokeStyles: string[] = new Array<string>(6 * AGE_BUCKETS).fill("");
    const strokeWidths = new Float32Array(6 * AGE_BUCKETS);
    const headStyles: string[] = ["", ""];
    let haloGradient: CanvasGradient | null = null;

    /* vortex pool */
    const pX = new Float32Array(PUFFS);
    const pY = new Float32Array(PUFFS);
    const pGamma = new Float32Array(PUFFS);
    const pAge = new Float32Array(PUFFS);
    const pAlive = new Uint8Array(PUFFS);
    const aX = new Float32Array(PUFFS); // compact per-step views of live puffs
    const aY = new Float32Array(PUFFS);
    const aG = new Float32Array(PUFFS);
    const aC2 = new Float32Array(PUFFS);
    const aR2 = new Float32Array(PUFFS);
    let aCount = 0;
    let puffCursor = 0;
    let shedSign = 1;
    let shedAcc = 0;

    /* simulation state */
    let simTime = 0;
    let liveTime = 0;
    let active = 0;
    let targetCount = 0;
    let quality = 1;

    /* input / cursor */
    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;
    let idleSince = 0;
    let idleDelay = 1.2;
    let prevSrc = 0;
    let tgtX = 0;
    let tgtY = 0;
    let cx = 0;
    let cy = 0;
    let pcx = 0;
    let pcy = 0;
    let vcx = 0;
    let vcy = 0;
    let influence = 0;
    let curA = 64;

    /* loop */
    let raf = 0;
    let last = 0;
    let acc = 0;
    let frameEma = 16.7;
    let workEma = 4;
    let slowFrames = 0;
    let fastFrames = 0;

    /* ─────────────── styles & palette ─────────────── */

    const buildStyles = (): void => {
      const cs = getComputedStyle(root);
      const pal = propsRef.current.palette;
      const calm = parseHex(pal?.calm ?? cs.getPropertyValue("--dr-calm"), DEFAULT_CALM);
      const mid = parseHex(pal?.mid ?? cs.getPropertyValue("--dr-mid"), DEFAULT_MID);
      const hot = parseHex(pal?.hot ?? cs.getPropertyValue("--dr-hot"), DEFAULT_HOT);
      const core = parseHex(cs.getPropertyValue("--dr-core"), DEFAULT_CORE);
      const colours: RGB[] = [calm, mid, hot];

      for (let g = 0; g < 6; g++) {
        const depth = g < 3 ? 0 : 1;
        const bucket = g % 3;
        const c = colours[bucket];
        for (let ab = 0; ab < AGE_BUCKETS; ab++) {
          const falloff = Math.pow(1 - (ab + 0.5) / AGE_BUCKETS, 1.5);
          const alpha = Math.min(
            0.95,
            BASE_ALPHA[bucket] * (depth === 0 ? 0.55 : 1) * falloff * ALPHA_GAIN,
          );
          strokeStyles[g * AGE_BUCKETS + ab] = `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
          const width =
            BASE_WIDTH[bucket] * (depth === 0 ? 0.75 : 1) * (1 - (0.45 * ab) / AGE_BUCKETS);
          strokeWidths[g * AGE_BUCKETS + ab] = clamp(width, 0.6, 1.3);
        }
      }
      headStyles[0] = `rgba(${core[0]},${core[1]},${core[2]},0.5)`;
      headStyles[1] = `rgba(${core[0]},${core[1]},${core[2]},0.85)`;

      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, `rgba(${hot[0]},${hot[1]},${hot[2]},1)`);
      grad.addColorStop(0.45, `rgba(${hot[0]},${hot[1]},${hot[2]},0.32)`);
      grad.addColorStop(1, `rgba(${hot[0]},${hot[1]},${hot[2]},0)`);
      haloGradient = grad;
    };

    /* ─────────────── particles ─────────────── */

    const seedParticle = (i: number, uniform: boolean): void => {
      let x: number;
      let y: number;
      if (uniform) {
        x = rand() * w;
        y = rand() * h;
      } else {
        x = -40 + rand() * (w + 80);
        y = -40 - rand() * 80;
      }
      const z = 0.35 + 0.65 * rand();
      const nominal = 70 + 90 * z * z;
      const flow = clamp(propsRef.current.flowSpeed ?? 1, 0.05, 5);
      pz[i] = z;
      v0[i] = nominal;
      len[i] = 9 + Math.floor(rand() * 11);
      px[i] = x;
      py[i] = y;
      vx[i] = 0;
      vy[i] = nominal * flow;
      qv[i] = 1;
      fire[i] = 0;
      const base = i * L;
      for (let k = 0; k < L; k++) {
        hx[base + k] = x;
        hy[base + k] = y;
      }
    };

    const seedAll = (): void => {
      for (let i = 0; i < MAX; i++) seedParticle(i, true);
    };

    const setActive = (n: number, uniform: boolean): void => {
      const next = clamp(Math.round(n), 1, MAX);
      for (let i = active; i < next; i++) seedParticle(i, uniform);
      active = next;
    };

    const applyCount = (uniform: boolean): void => {
      const auto = clamp(Math.round((w * h) / 520), 1200, 5200);
      const requested = propsRef.current.count;
      targetCount = clamp(Math.round(requested !== undefined ? requested : auto), 1, MAX);
      setActive(targetCount * quality, uniform);
    };

    /* ─────────────── vortex puffs ─────────────── */

    const spawnPuff = (a: number, speed: number): void => {
      const dxn = vcx / speed;
      const dyn = vcy / speed;
      const sign = shedSign;
      shedSign = -shedSign;
      const j = puffCursor;
      puffCursor = (puffCursor + 1) % PUFFS;
      pX[j] = cx - dxn * 0.6 * a - dyn * sign * 0.7 * a;
      pY[j] = cy - dyn * 0.6 * a + dxn * sign * 0.7 * a;
      pGamma[j] = clamp(sign * Math.min(speed, 1200) * a * 1.5, -105000, 105000);
      pAge[j] = 0;
      pAlive[j] = 1;
    };

    /* ─────────────── physics step ─────────────── */

    const simulate = (): void => {
      const p = propsRef.current;
      const flow = clamp(p.flowSpeed ?? 1, 0.05, 5);
      const obsR = p.obstacleRadius ?? 64;
      const autopilotOn = p.autopilot ?? true;

      head = (head + 1) % L;
      simTime += STEP;
      if (live) liveTime += STEP;

      /* cursor source: real pointer > ghost > none */
      const ghostOn = !reduced && autopilotOn && !pointerActive && live && liveTime - idleSince >= idleDelay;
      const src = pointerActive ? 2 : ghostOn ? 1 : 0;
      if (src === 1) {
        tgtX = w * (0.5 + 0.32 * Math.sin(0.37 * liveTime));
        tgtY = h * (0.5 + 0.28 * Math.sin(0.53 * liveTime + 1.2));
      } else if (src === 2) {
        tgtX = pointerX;
        tgtY = pointerY;
      }
      const snap = src !== 0 && prevSrc === 0 && influence < 0.05;
      prevSrc = src;

      if (snap) {
        cx = tgtX;
        cy = tgtY;
        pcx = cx;
        pcy = cy;
        vcx = 0;
        vcy = 0;
      } else {
        pcx = cx;
        pcy = cy;
        cx += (tgtX - cx) * K_CURSOR;
        cy += (tgtY - cy) * K_CURSOR;
        vcx += ((cx - pcx) / STEP - vcx) * K_VEL;
        vcy += ((cy - pcy) / STEP - vcy) * K_VEL;
      }

      /* influence envelope */
      influence += ((src !== 0 ? 1 : 0) - influence) * (src !== 0 ? K_IN : K_OUT);
      const infl = influence;

      const vcMag = Math.sqrt(vcx * vcx + vcy * vcy);
      const a = obsR + Math.min(vcMag * 0.025, 36);
      curA = a;

      /* shed Kármán puffs */
      if (infl > 0.3 && vcMag > 60) {
        const dxm = cx - pcx;
        const dym = cy - pcy;
        shedAcc += Math.sqrt(dxm * dxm + dym * dym);
        let guard = 0;
        while (shedAcc >= 28 && guard < 4) {
          shedAcc -= 28;
          guard++;
          spawnPuff(a, vcMag);
        }
        if (shedAcc >= 28) shedAcc = 0;
      } else {
        shedAcc = 0;
      }

      /* evolve puffs, build compact live list */
      aCount = 0;
      const puffDrift = 0.5 * 115 * flow * STEP;
      for (let j = 0; j < PUFFS; j++) {
        if (pAlive[j] === 0) continue;
        const age = pAge[j] + STEP;
        if (age > 2.4) {
          pAlive[j] = 0;
          continue;
        }
        pAge[j] = age;
        pGamma[j] *= PUFF_DECAY;
        pY[j] += puffDrift;
        const c2 = 676 + 90 * age; // 26² + 90·age (viscous spreading)
        aX[aCount] = pX[j];
        aY[aCount] = pY[j];
        aG[aCount] = pGamma[j] / TAU;
        aC2[aCount] = c2;
        aR2[aCount] = 36 * c2;
        aCount++;
      }

      /* sway phases */
      const ph0 = WAVE_0.om * simTime + WAVE_0.ph;
      const ph1 = WAVE_1.om * simTime + WAVE_1.ph;
      const ph2 = WAVE_2.om * simTime + WAVE_2.ph;
      const k0x = WAVE_0.kx;
      const k0y = WAVE_0.ky;
      const k1x = WAVE_1.kx;
      const k1y = WAVE_1.ky;
      const k2x = WAVE_2.kx;
      const k2y = WAVE_2.ky;
      const a0u = WAVE_0.au;
      const a0v = WAVE_0.av;
      const a1u = WAVE_1.au;
      const a1v = WAVE_1.av;
      const a2u = WAVE_2.au;
      const a2v = WAVE_2.av;

      const obsOn = infl > 0.002;
      const projectOn = infl > 0.05;
      const projScale = Math.min(1, infl * 1.5);
      const respawnBottom = h + 40;
      const respawnRight = w + 120;

      for (let i = 0; i < active; i++) {
        const x0 = px[i];
        const y0 = py[i];
        const z = pz[i];
        const v0e = v0[i] * flow;

        /* base + divergence-free sway */
        const c0 = Math.cos(k0x * x0 + k0y * y0 + ph0);
        const c1 = Math.cos(k1x * x0 + k1y * y0 + ph1);
        const c2 = Math.cos(k2x * x0 + k2y * y0 + ph2);
        let tx = (a0u * c0 + a1u * c1 + a2u * c2) * z;
        let ty = v0e + (a0v * c0 + a1v * c1 + a2v * c2) * z;

        const zf = 0.55 + 0.45 * z; // far lines are influenced less
        const aE = a * zf;
        const rx = x0 - cx;
        const ry = y0 - cy;

        let pertX = 0;
        let pertY = 0;
        let deficit = 0;

        if (obsOn) {
          const d2 = rx * rx + ry * ry;
          let Ux = -vcx;
          let Uy = v0e - vcy;
          let U = Math.sqrt(Ux * Ux + Uy * Uy);
          if (U > 1e-3) {
            if (U > 900) {
              const sc = 900 / U;
              Ux *= sc;
              Uy *= sc;
              U = 900;
            }
            const ex = Ux / U;
            const ey = Uy / U;
            const s = rx * ex + ry * ey; // along relative flow (+ = downstream)
            const n = -rx * ey + ry * ex; // across flow

            /* static wake deficit */
            if (s > 0 && s < 12 * aE) {
              const wd = 0.9 * aE + 0.2 * s;
              const nn = n / wd;
              deficit = 0.55 * Math.exp(-s / (3 * aE)) * Math.exp(-nn * nn);
            }

            /* potential flow around a cylinder — perturbation part only */
            const near = 9 * aE;
            if (d2 < near * near) {
              const rho2 = Math.max(s * s + n * n, aE * aE * 0.64);
              const k = (aE * aE) / (rho2 * rho2);
              const ds = -U * k * (s * s - n * n);
              const dn = -U * k * 2 * s * n;
              let win = 1;
              const inner = 5 * aE;
              if (d2 > inner * inner) {
                const t = (Math.sqrt(d2) - inner) / (4 * aE);
                win = 1 - t * t * (3 - 2 * t);
              }
              pertX = (ds * ex - dn * ey) * win;
              pertY = (ds * ey + dn * ex) * win;
            }
          }
        }

        /* Lamb–Oseen vortex puffs (decay on their own, so not scaled by influence) */
        let vorX = 0;
        let vorY = 0;
        for (let j = 0; j < aCount; j++) {
          const dx = x0 - aX[j];
          const dy = y0 - aY[j];
          const d2p = dx * dx + dy * dy + 1e-3;
          const r2 = aR2[j];
          if (d2p < r2) {
            const f = (aG[j] * (1 - Math.exp(-d2p / aC2[j]))) / d2p;
            const wnd = 1 - d2p / r2;
            const fw = f * wnd * wnd * zf;
            vorX += -dy * fw;
            vorY += dx * fw;
          }
        }

        const keep = 1 - deficit * infl;
        tx = tx * keep + pertX * infl + vorX;
        ty = ty * keep + pertY * infl + vorY;

        /* inertia */
        let ux = vx[i] + (tx - vx[i]) * K_RELAX;
        let uy = vy[i] + (ty - vy[i]) * K_RELAX;
        const sp2 = ux * ux + uy * uy;
        if (sp2 > 810000) {
          const sc = 900 / Math.sqrt(sp2);
          ux *= sc;
          uy *= sc;
        }
        let x = x0 + ux * STEP;
        let y = y0 + uy * STEP;

        /* never enter the disc */
        if (projectOn) {
          const aP = aE * projScale;
          const qx = x - cx;
          const qy = y - cy;
          const q2 = qx * qx + qy * qy;
          const lim = 0.98 * aP;
          if (q2 < lim * lim) {
            const rr = Math.sqrt(q2);
            const nx = rr < 1e-3 ? 0 : qx / rr;
            const ny = rr < 1e-3 ? 1 : qy / rr;
            x = cx + nx * aP;
            y = cy + ny * aP;
            const vn = (ux - vcx) * nx + (uy - vcy) * ny;
            if (vn < 0) {
              ux -= vn * nx;
              uy -= vn * ny;
            }
          }
        }

        vx[i] = ux;
        vy[i] = uy;
        px[i] = x;
        py[i] = y;

        /* respawn (full history reset → no streaks across the screen) */
        if (y > respawnBottom || x < -120 || x > respawnRight || y < -600) {
          seedParticle(i, false);
          continue;
        }

        /* smoothed speed ratio drives hue */
        qv[i] += (Math.sqrt(ux * ux + uy * uy) / v0e - qv[i]) * K_Q;

        /* synaptic firing */
        if (rand() < FIRE_P) {
          fire[i] = 1;
        } else {
          const f = fire[i] * FIRE_DECAY;
          fire[i] = f < 0.01 ? 0 : f;
        }

        const slot = i * L + head;
        hx[slot] = x;
        hy[slot] = y;
      }
    };

    /* ─────────────── rendering ─────────────── */

    const render = (): void => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      /* subtle cursor halo (one gradient, scaled by transform — no allocation) */
      if (influence > 0.02 && haloGradient) {
        const speed = Math.sqrt(vcx * vcx + vcy * vcy);
        const r = 1.5 * curA;
        ctx.globalAlpha = Math.min(1, (0.05 + Math.min(speed / 4000, 0.07)) * influence);
        ctx.setTransform(dpr * r, 0, 0, dpr * r, dpr * cx, dpr * cy);
        ctx.fillStyle = haloGradient;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.globalAlpha = 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      /* classify */
      groupCount.fill(0);
      for (let i = 0; i < active; i++) {
        const qq = qv[i];
        let b = qq < 1.25 ? 0 : qq < 1.85 ? 1 : 2;
        if (fire[i] > 0.35 && b < 2) b++;
        const g = (pz[i] < 0.62 ? 0 : 3) + b;
        groupList[g][groupCount[g]++] = i;
      }

      /* trails: group × age bucket, one stroke each */
      for (let g = 0; g < 6; g++) {
        const cnt = groupCount[g];
        if (cnt === 0) continue;
        const list = groupList[g];
        for (let ab = 0; ab < AGE_BUCKETS; ab++) {
          const k0 = ab * SEGS_PER_BUCKET;
          const k1 = k0 + SEGS_PER_BUCKET;
          ctx.strokeStyle = strokeStyles[g * AGE_BUCKETS + ab];
          ctx.lineWidth = strokeWidths[g * AGE_BUCKETS + ab];
          ctx.beginPath();
          for (let j = 0; j < cnt; j++) {
            const i = list[j];
            const segs = len[i] - 1;
            if (k0 >= segs) continue;
            const base = i * L;
            const kEnd = Math.min(k1, segs);
            let idx = (head - k0 + L) % L;
            ctx.moveTo(hx[base + idx], hy[base + idx]);
            for (let k = k0; k < kEnd; k++) {
              idx = idx === 0 ? L - 1 : idx - 1;
              ctx.lineTo(hx[base + idx], hy[base + idx]);
            }
          }
          ctx.stroke();
        }
      }

      /* white-hot head sparks: fastest lines and firing lines */
      const prevHead = head === 0 ? L - 1 : head - 1;
      ctx.lineWidth = HEAD_WIDTH;
      for (let depth = 0; depth < 2; depth++) {
        ctx.strokeStyle = headStyles[depth];
        ctx.beginPath();
        for (let b = 1; b < 3; b++) {
          const g = depth * 3 + b;
          const cnt = groupCount[g];
          const list = groupList[g];
          for (let j = 0; j < cnt; j++) {
            const i = list[j];
            if (b === 1 && fire[i] <= 0.5) continue;
            const base = i * L;
            ctx.moveTo(hx[base + head], hy[base + head]);
            ctx.lineTo(hx[base + prevHead], hy[base + prevHead]);
          }
        }
        ctx.stroke();
      }

      /* bloom: quarter-res copy, blurred by CSS */
      bctx.clearRect(0, 0, bw, bh);
      bctx.drawImage(main, 0, 0, bw, bh);
    };

    /* ─────────────── lifecycle helpers ─────────────── */

    const presim = (seconds: number): void => {
      const n = Math.round(seconds / STEP);
      for (let s = 0; s < n; s++) simulate();
    };

    const rebuildStatic = (): void => {
      // reduced motion: parked cursor, pre-simulated field, ONE frame
      seedAll();
      active = 0;
      applyCount(true);
      pointerActive = true;
      pointerX = w * 0.4;
      pointerY = h * 0.45;
      tgtX = pointerX;
      tgtY = pointerY;
      cx = pcx = pointerX;
      cy = pcy = pointerY;
      vcx = 0;
      vcy = 0;
      influence = 1;
      prevSrc = 2;
      aCount = 0;
      pAlive.fill(0);
      presim(3);
      render();
    };

    const resize = (): void => {
      const rect = root.getBoundingClientRect();
      const nw = Math.max(1, rect.width || window.innerWidth);
      const nh = Math.max(1, rect.height || window.innerHeight);
      let d = Math.min(window.devicePixelRatio || 1, 2);
      if (nw * nh * d * d > 4.5e6) d = Math.sqrt(4.5e6 / (nw * nh));
      if (nw === w && nh === h && d === dpr) return;

      w = nw;
      h = nh;
      dpr = d;
      main.width = Math.max(1, Math.round(w * dpr));
      main.height = Math.max(1, Math.round(h * dpr));
      bw = Math.max(1, Math.ceil(w / 4));
      bh = Math.max(1, Math.ceil(h / 4));
      bloom.width = bw;
      bloom.height = bh;
      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = "medium";

      if (!initialised) return;

      if (reduced) {
        rebuildStatic();
        return;
      }
      // keep the field; only recycle lines that are now out of bounds
      for (let i = 0; i < active; i++) {
        if (px[i] < -120 || px[i] > w + 120 || py[i] > h + 40) seedParticle(i, false);
      }
      applyCount(true);
      render();
    };

    /* ─────────────── input ─────────────── */

    const onMove = (e: PointerEvent): void => {
      const r = root.getBoundingClientRect();
      pointerX = e.clientX - r.left;
      pointerY = e.clientY - r.top;
      pointerActive = true;
    };
    const onLeave = (): void => {
      if (!pointerActive) return;
      pointerActive = false;
      idleSince = liveTime;
      idleDelay = 4;
    };
    const onUp = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse") onLeave();
    };

    /* ─────────────── main loop ─────────────── */

    const frame = (now: number): void => {
      if (disposed) return;
      const dtRaw = Math.max(0, now - last);
      last = now;
      acc += Math.min(0.05, dtRaw / 1000);

      const t0 = performance.now();
      let n = 0;
      while (acc >= STEP && n < 3) {
        simulate();
        acc -= STEP;
        n++;
      }
      if (n === 3) acc = 0;
      if (n > 0) render();
      const work = performance.now() - t0;

      /* adaptive quality (dpr never changes at runtime) */
      if (dtRaw > 0 && dtRaw < 100) {
        frameEma += (dtRaw - frameEma) * 0.05;
        workEma += (work - workEma) * 0.05;
      }
      if (frameEma > 20) {
        slowFrames++;
        fastFrames = 0;
      } else if (frameEma < 18.5 && workEma < 12) {
        fastFrames++;
        slowFrames = 0;
      } else {
        slowFrames = 0;
        fastFrames = 0;
      }
      if (slowFrames >= 60 && quality > 0.4) {
        quality = Math.max(0.4, quality - 0.1);
        slowFrames = 0;
        applyCount(false);
      } else if (fastFrames >= 180 && quality < 1) {
        quality = Math.min(1, quality + 0.05);
        fastFrames = 0;
        applyCount(false);
      }

      raf = requestAnimationFrame(frame);
    };

    const start = (): void => {
      cancelAnimationFrame(raf);
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = (): void => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (live && !disposed) {
        start();
      }
    };

    /* ─────────────── init ─────────────── */

    resize();
    buildStyles();
    seedAll();
    applyCount(true);
    cx = pcx = tgtX = w * 0.5;
    cy = pcy = tgtY = h * 0.5;

    const ro = new ResizeObserver(() => resize());
    ro.observe(root);

    apiRef.current = {
      refresh: () => {
        if (disposed || !initialised) return;
        buildStyles();
        if (reduced) {
          rebuildStatic();
        } else {
          applyCount(false);
        }
      },
    };

    if (reduced) {
      initialised = true;
      rebuildStatic();
    } else {
      presim(2.5);
      render();
      initialised = true;
      live = true;
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onLeave, { passive: true });
      window.addEventListener("blur", onLeave);
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      start();
    }

    return () => {
      disposed = true;
      live = false;
      cancelAnimationFrame(raf);
      raf = 0;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      apiRef.current = null;
      haloGradient = null;
    };
  }, []);

  const palette = props.palette;
  useEffect(() => {
    apiRef.current?.refresh();
  }, [props.count, palette?.calm, palette?.mid, palette?.hot]);

  const fullscreen = props.fullscreen ?? true;
  const cls =
    "dr-root" + (fullscreen ? "" : " dr-root--contained") + (props.className ? " " + props.className : "");

  return (
    <div ref={rootRef} className={cls} aria-hidden="true">
      <canvas ref={bloomRef} className="dr-bloom" />
      <canvas ref={mainRef} className="dr-main" />
      <div className="dr-vignette" />
      <div className="dr-grain" />
    </div>
  );
}

demo.tsx
// This is a file with a demo for your component
// That's what users will see in the preview
// Create new files in this directory to add more demos

import DataRain from "@/components/ui/data-rain";

// ONLY DEFAULT EXPORT WILL BE TREATED AS A DEMO
export default function DemoOne() {
  return <DataRain />;
}

```

Extend existing Tailwind 4 index.css with this code (or if project uses Tailwind 3, extend tailwind.config.js or globals.css):
```css
@import "tailwindcss";
@import "tw-animate-css";

:root {
  --dr-bg-0: #020308;
  --dr-bg-1: #05070d;
  --dr-bg-2: #0a1020;
  --dr-calm: #22e6ff;
  --dr-mid: #8a5cff;
  --dr-hot: #ff3d9a;
  --dr-core: #eafcff;
  --dr-vignette: 0.62;
  --dr-grain: 0.05;
  --dr-bloom-blur: 10px;
  --dr-bloom-opacity: 0.7;
}


@keyframes dr-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
```

Implementation Guidelines
 1. Analyze the component structure and identify all required dependencies
 2. Review the component's argumens and state
 3. Identify any required context providers or hooks and install them
 4. Questions to Ask
 - What data/props will be passed to this component?
 - Are there any specific state management requirements?
 - Are there any required assets (images, icons, etc.)?
 - What is the expected responsive behavior?
 - What is the best place to use this component in the app?

Steps to integrate
 0. Copy paste all the code above in the correct directories
 1. Install external dependencies
 2. Fill image assets with Unsplash stock images you know exist
 3. Use lucide-react icons for svgs or logos if component requires them

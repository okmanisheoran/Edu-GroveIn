"use client";

import {
    motion,
    useTransform,
    useReducedMotion,
    useMotionValue,
    useMotionValueEvent,
    useSpring,
    MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";

const IMAGES = [
    { src: "/images/forest-friends/monkey.png", title: "Milo · Monkey", animal: "monkey" },
    { src: "/images/forest-friends/koala.png", title: "Koko · Koala", animal: "koala" },
    { src: "/images/forest-friends/sheep.png", title: "Mallow · Sheep", animal: "sheep" },
    { src: "/images/forest-friends/eagle.png", title: "Skye · Eagle", animal: "eagle" },
    { src: "/images/forest-friends/panda.png", title: "Pip · Panda", animal: "panda" },
    { src: "/images/forest-friends/cat.png", title: "Clover · Cat", animal: "cat" },
];


interface TunnelCardData {
    item: { src: string; title: string; animal: string };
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
            className="tunnel-mascot pointer-events-auto absolute left-1/2 top-1/2 aspect-square will-change-transform select-none cursor-default"
        >
            <div className="tunnel-mascot-card group relative h-full w-full overflow-hidden rounded-2xl">
                <span className="tunnel-mascot-glow" aria-hidden="true" />
                <span className="tunnel-mascot-portrait" data-animal={card.item.animal}>
                <img
                    src={card.item.src}
                    alt={`${card.item.title} forest friend`}
                    draggable={false}
                    className="tunnel-mascot-image h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                </span>
                <div className="tunnel-mascot-caption">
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
    const swipeStartY = useRef<number | null>(null);
    const reduce = useReducedMotion() || document.body.classList.contains("reduce-motion");

    const [stage, setStage] = useState<StageDimensions>({
        width: 1440,
        height: 900,
        isMobile: false,
    });
    const [progressPercent, setProgressPercent] = useState(20);

    useEffect(() => {
        const updateDimensions = () => {
            const width = containerRef.current?.clientWidth || window.innerWidth;
            setStage({
                width,
                height: window.innerHeight,
                isMobile: width < 768,
            });
        };

        updateDimensions();
        window.addEventListener("resize", updateDimensions);
        const observer = containerRef.current
            ? new ResizeObserver(updateDimensions)
            : null;
        if (containerRef.current) observer?.observe(containerRef.current);
        return () => {
            window.removeEventListener("resize", updateDimensions);
            observer?.disconnect();
        };
    }, []);

    const rawProgress = useMotionValue(0.2);
    const smoothProgress = useSpring(rawProgress, {
        stiffness: 80,
        damping: 30,
        restDelta: 0.0001,
    });
    const navigationProgress = reduce ? rawProgress : smoothProgress;
    useMotionValueEvent(navigationProgress, "change", (latest) => {
        setProgressPercent(Math.round(latest * 100));
    });

    const changeProgress = (delta: number) => {
        rawProgress.set(Math.min(1, Math.max(0, rawProgress.get() + delta)));
    };

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const handleWheel = (e: WheelEvent) => {
            const current = rawProgress.get();
            if ((current <= 0 && e.deltaY < 0) || (current >= 1 && e.deltaY > 0)) return;
            e.preventDefault();
            changeProgress(e.deltaY * 0.0008);
        };

        el.addEventListener("wheel", handleWheel, { passive: false });
        return () => el.removeEventListener("wheel", handleWheel);
    }, [rawProgress]);

    const pointer = useCameraParallax(!reduce);

    const titleScale = useTransform(navigationProgress, [0, 0.5, 1], [0.8, 1, 1.2]);
    const titleOpacity = useTransform(navigationProgress, [0, 0.12, 0.85, 1], [1, 1, 1, 0]);
    const progressScale = useTransform(navigationProgress, [0, 1], [0, 1]);

    return (
        <div
            ref={containerRef}
            className="relative h-[100svh] w-screen overflow-hidden bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white select-none flex items-center justify-center"
            role="region"
            tabIndex={0}
            aria-label="Interactive focus tunnel. Scroll, swipe, or use the controls to explore."
            onPointerDown={(event) => {
                if (
                    event.pointerType === "touch"
                    && !(event.target instanceof Element && event.target.closest("button, a"))
                ) {
                    swipeStartY.current = event.clientY;
                }
            }}
            onPointerUp={(event) => {
                if (swipeStartY.current === null) return;
                const distance = swipeStartY.current - event.clientY;
                swipeStartY.current = null;
                if (Math.abs(distance) > 24) {
                    changeProgress((distance / Math.max(stage.height, 1)) * 1.6);
                }
            }}
            onPointerCancel={() => {
                swipeStartY.current = null;
            }}
            onKeyDown={(event) => {
                if (event.target instanceof Element && event.target.closest("button, a")) return;
                if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                    event.preventDefault();
                    changeProgress(0.12);
                } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                    event.preventDefault();
                    changeProgress(-0.12);
                }
            }}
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
                className="tunnel-title pointer-events-none z-0 flex flex-col items-center text-center px-6 max-w-xl"
            >
                <p className="text-xs font-mono uppercase tracking-[0.4em] text-indigo-600 dark:text-indigo-400 mb-4">
                    A little focus goes a long way
                </p>
                <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tighter leading-[0.9] bg-gradient-to-b from-neutral-950 via-neutral-800 to-neutral-400 dark:from-white dark:via-white dark:to-white/40 bg-clip-text text-transparent">
                    GROW YOUR
                    <br />
                    FOCUS.
                </h1>
                <p className="mt-4 max-w-[36ch] text-sm sm:text-base font-light text-neutral-600 dark:text-neutral-400">
                    One small win at a time. Scroll, swipe, or tap through your grove.
                </p>
            </motion.div>

            <div
                className="absolute bottom-8 z-20 flex w-full max-w-sm flex-col items-center gap-3 px-5"
            >
                <div className="flex items-center justify-between gap-5">
                    <button
                        type="button"
                        className="tunnel-control"
                        aria-label="Explore backwards"
                        disabled={progressPercent <= 0}
                        onClick={() => changeProgress(-0.12)}
                    >
                        <span aria-hidden="true">←</span> Back
                    </button>
                    <span className="tunnel-progress-label">
                        Your grove · {progressPercent}%
                    </span>
                    <button
                        type="button"
                        className="tunnel-control"
                        aria-label="Explore forwards"
                        disabled={progressPercent >= 100}
                        onClick={() => changeProgress(0.12)}
                    >
                        Grow <span aria-hidden="true">→</span>
                    </button>
                </div>
                <div
                    className="tunnel-progress-track"
                    role="progressbar"
                    aria-label="Tunnel progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                >
                    <motion.div className="tunnel-progress-fill" style={{ scaleX: progressScale }} />
                </div>
                <span className="tunnel-progress-hint">Scroll, swipe, or use the buttons</span>
            </div>

            {/* 3D Z-Space Plane */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{ transformStyle: "preserve-3d" }}
            >
                {TUNNEL_CARDS.map((card, i) => (
                    <TunnelCard
                        key={i}
                        card={card}
                        progress={navigationProgress}
                        pointer={pointer}
                        total={TUNNEL_CARDS.length}
                        stage={stage}
                    />
                ))}
            </div>
        </div>
    );
}

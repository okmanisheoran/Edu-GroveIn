import { createRoot, type Root } from "react-dom/client";
import { useEffect, useState } from "react";
import DataRain from "../components/ui/data-rain";
import PerspectiveTunnelHero from "../components/ui/perspective-tunnel-hero";
import "../index.css";

function PromptExperience() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  return (
    <>
      <DataRain
        className="grove-particles"
        count={isMobile ? 900 : 1800}
        flowSpeed={0.75}
        obstacleRadius={72}
        autopilot
        fullscreen={false}
        palette={{ calm: "#b7e07a", mid: "#8fd3f4", hot: "#ffd166" }}
      />
      <PerspectiveTunnelHero />
      <a className="tunnel-continue" href="#how">
        Continue exploring <span aria-hidden="true">↓</span>
      </a>
    </>
  );
}

function mountPromptExperience() {
  const rootElement = document.getElementById("prompt-components-root");
  if (!rootElement) {
    throw new Error("The interactive focus tunnel mount point is missing.");
  }
  const mount = rootElement as HTMLDivElement & { __lockInGroveRoot?: Root };
  mount.__lockInGroveRoot ??= createRoot(rootElement);
  mount.__lockInGroveRoot.render(<PromptExperience />);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountPromptExperience, { once: true });
} else {
  mountPromptExperience();
}

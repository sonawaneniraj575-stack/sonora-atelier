import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PreloaderApertureProps {
  onApertureStart: () => void;
  onComplete: () => void;
}

export const PreloaderAperture: React.FC<PreloaderApertureProps> = ({
  onApertureStart,
  onComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const harmonicRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const [percent, setPercent] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState('INITIALIZING ANECHOIC CHAMBER');
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const state = { progress: 0, phase: 0 };
    let rafId = 0;
    let apertureTriggered = false;

    const width = 960;
    const height = 180;
    const midY = height / 2;
    const samples = 160;

    const renderWave = () => {
      const p = state.progress; // 0 -> 1
      // As loading approaches 100%, amplitude flattens smoothly into a razor-thin horizontal line
      const flatness = Math.pow(Math.max(0, 1 - p), 1.65);
      const amp = 62 * flatness;
      const freq = 0.018 + p * 0.022;

      let d = '';
      let dHarm = '';
      for (let i = 0; i <= samples; i++) {
        const x = (i / samples) * width;
        const normX = i / samples;
        // Raised cosine envelope so ends always anchor cleanly at zero
        const env = Math.sin(normX * Math.PI);
        const y =
          midY +
          (Math.sin(x * freq - state.phase) * 0.72 +
            Math.sin(x * freq * 2.4 + state.phase * 1.35) * 0.28) *
            amp *
            env;
        const yh =
          midY +
          Math.sin(x * freq * 1.5 - state.phase * 0.7 + 0.9) *
            amp *
            0.42 *
            env *
            env;
        d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(2)}` : ` L ${x.toFixed(1)} ${y.toFixed(2)}`;
        dHarm += i === 0 ? `M ${x.toFixed(1)} ${yh.toFixed(2)}` : ` L ${x.toFixed(1)} ${yh.toFixed(2)}`;
      }

      if (pathRef.current) pathRef.current.setAttribute('d', d);
      if (harmonicRef.current) harmonicRef.current.setAttribute('d', dHarm);
      if (dotRef.current) {
        const dotX = p * width;
        dotRef.current.setAttribute('cx', dotX.toFixed(1));
        dotRef.current.setAttribute('cy', midY.toFixed(1));
      }
    };

    const tick = () => {
      state.phase += 0.11;
      renderWave();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const tl = gsap.timeline();
    tl.to(state, {
      progress: 1,
      duration: 2.1,
      ease: 'power3.inOut',
      onUpdate: () => {
        const v = Math.round(state.progress * 100);
        setPercent(v);
        if (v >= 35 && v < 72) setPhaseLabel('DAMPING ROOM RESONANCE · -48 DB');
        else if (v >= 72 && v < 99) setPhaseLabel('ZERO-FLOOR REFERENCE LOCKED');
        else if (v >= 99) setPhaseLabel('OPENING APERTURE');
      },
      onComplete: () => {
        if (!apertureTriggered) {
          apertureTriggered = true;
          onApertureStart();
        }
      },
    })
      // Subtle brief pause on razor-flat silence line before iris opens
      .to(
        containerRef.current,
        {
          opacity: 0,
          duration: 1.05,
          ease: 'power4.inOut',
          delay: 0.12,
          onComplete: () => {
            cancelAnimationFrame(rafId);
            setHidden(true);
            onComplete();
          },
        }
      );

    return () => {
      cancelAnimationFrame(rafId);
      tl.kill();
    };
  }, [onApertureStart, onComplete]);

  if (hidden) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#121312] text-[#F4F3EF] px-6 py-8 md:px-12 md:py-10 pointer-events-auto"
      aria-label="Loading Sonora Atelier"
    >
      {/* Top Hairline Telemetry Bar */}
      <div className="flex items-center justify-between border-b border-[#F4F3EF]/14 pb-4">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-xl tracking-[0.06em] uppercase">Sonora</span>
          <span className="telemetry text-[10px] tracking-[0.24em] text-[#F4F3EF]/50 uppercase">
            Atelier
          </span>
        </div>
        <span className="telemetry text-[10px] tracking-[0.22em] text-[#F4F3EF]/55 uppercase hidden sm:inline">
          REF. SA—01 · GENEVA / KYOTO
        </span>
        <span className="telemetry text-[11px] tracking-[0.2em] text-[#C2593F]">
          {String(percent).padStart(3, '0')}%
        </span>
      </div>

      {/* Central Live SVG Oscilloscope Flattening into Razor Line */}
      <div className="relative flex flex-col items-center justify-center">
        <div className="w-full max-w-4xl">
          <svg
            viewBox="0 0 960 180"
            className="w-full h-32 md:h-44 overflow-visible"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            {/* Subtle center axis reference rule */}
            <line
              x1="0"
              y1="90"
              x2="960"
              y2="90"
              stroke="rgba(244,243,239,0.12)"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            {/* Secondary verdigris harmonic ghost */}
            <path
              ref={harmonicRef}
              fill="none"
              stroke="#3D5A4C"
              strokeWidth="1"
              opacity="0.75"
            />
            {/* Primary oscilloscope chalk trace */}
            <path
              ref={pathRef}
              fill="none"
              stroke="#F4F3EF"
              strokeWidth="1.25"
            />
            {/* Anodized terracotta progress stylus */}
            <circle ref={dotRef} cx="0" cy="90" r="3" fill="#C2593F" />
          </svg>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <span className="h-px w-8 bg-[#F4F3EF]/25" />
          <p className="telemetry text-[10px] tracking-[0.26em] text-[#F4F3EF]/65 uppercase text-center">
            {phaseLabel}
          </p>
          <span className="h-px w-8 bg-[#F4F3EF]/25" />
        </div>
      </div>

      {/* Bottom Reference Coordinate Footer */}
      <div className="flex items-center justify-between border-t border-[#F4F3EF]/14 pt-4">
        <span className="telemetry text-[10px] tracking-[0.18em] text-[#F4F3EF]/45 uppercase">
          20 Hz — 20 kHz
        </span>
        <span className="telemetry text-[10px] tracking-[0.18em] text-[#F4F3EF]/45 uppercase">
          RT60 · 0.00 s NOISE FLOOR
        </span>
        <span className="telemetry text-[10px] tracking-[0.18em] text-[#F4F3EF]/45 uppercase hidden sm:inline">
          CALIBRATING
        </span>
      </div>
    </div>
  );
};

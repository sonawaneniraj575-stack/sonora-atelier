import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import monolithHeroImg from '../assets/monolith-hero.webp';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HeroSoundstageProps {
  apertureOpen: boolean;
  onExploreChamber: () => void;
}

export const HeroSoundstage: React.FC<HeroSoundstageProps> = ({
  apertureOpen,
  onExploreChamber,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const wordLeftRef = useRef<HTMLSpanElement>(null);
  const wordRightRef = useRef<HTMLSpanElement>(null);
  const monolithRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const ringRefs = useRef<(SVGCircleElement | null)[]>([]);
  const metaLeftRef = useRef<HTMLDivElement>(null);
  const metaRightRef = useRef<HTMLDivElement>(null);

  // Opening camera-iris aperture reveal morphing seamlessly from #121312 preloader
  useGSAP(
    () => {
      if (!apertureRef.current) return;
      if (!apertureOpen) {
        gsap.set(apertureRef.current, { clipPath: 'circle(0% at 50% 50%)' });
        return;
      }
      gsap.to(apertureRef.current, {
        clipPath: 'circle(145% at 50% 50%)',
        duration: 1.35,
        ease: 'power4.inOut',
        clearProps: 'clipPath',
      });
    },
    { dependencies: [apertureOpen] }
  );

  // Pinned 180vh scroll-scrubbed concentric soundstage & 3D parting typography
  useGSAP(
    () => {
      if (!sectionRef.current || !stageRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=180%',
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
        },
      });

      // Concentric architectural rings expand outward monotonically from central monolith
      ringRefs.current.forEach((ring, i) => {
        if (!ring) return;
        const targetScale = 1.45 + i * 0.42;
        tl.to(
          ring,
          {
            scale: targetScale,
            opacity: i % 2 === 0 ? 0.52 : 0.24,
            svgOrigin: '0 0',
            ease: 'none',
          },
          0
        );
      });

      // Monolith rises subtly toward viewer in 3D space
      if (monolithRef.current) {
        tl.to(
          monolithRef.current,
          {
            scale: 1.14,
            y: -18,
            ease: 'none',
          },
          0
        );
      }

      // Staggered Instrument Serif display typography parts cleanly in 3D space
      if (wordLeftRef.current) {
        tl.to(
          wordLeftRef.current,
          {
            x: '-28vw',
            z: 180,
            rotateY: 16,
            opacity: 0.14,
            ease: 'power1.inOut',
          },
          0
        );
      }

      if (wordRightRef.current) {
        tl.to(
          wordRightRef.current,
          {
            x: '28vw',
            z: 180,
            rotateY: -16,
            opacity: 0.14,
            ease: 'power1.inOut',
          },
          0
        );
      }

      if (captionRef.current) {
        tl.to(
          captionRef.current,
          {
            y: 44,
            opacity: 0,
            ease: 'power1.in',
          },
          0
        );
      }

      if (metaLeftRef.current) {
        tl.to(
          metaLeftRef.current,
          { x: -36, opacity: 0.35, ease: 'none' },
          0
        );
      }

      if (metaRightRef.current) {
        tl.to(
          metaRightRef.current,
          { x: 36, opacity: 0.35, ease: 'none' },
          0
        );
      }
    },
    { scope: sectionRef }
  );

  const ringRadii = [118, 174, 236, 304, 378, 456];

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full bg-[#121312] overflow-x-clip"
    >
      <div
        ref={apertureRef}
        className="relative w-full min-h-[100svh] bg-[#EBE9E4] felt-grain overflow-hidden"
        style={{ clipPath: apertureOpen ? undefined : 'circle(0% at 50% 50%)' }}
      >
        <div
          ref={stageRef}
          className="relative flex min-h-[100svh] w-full flex-col justify-between px-6 pl-12 pt-20 pb-8 md:px-10 md:pl-16 lg:px-12 lg:pl-20"
        >
          {/* Expanding Concentric Architectural Soundstage Rings */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
            <svg
              viewBox="-500 -500 1000 1000"
              className="w-[140vmax] h-[140vmax] max-w-none overflow-visible"
              aria-hidden="true"
            >
              {/* Swiss Architectural Axis Crosshairs */}
              <line
                x1="-520"
                y1="0"
                x2="520"
                y2="0"
                stroke="#D6D3CB"
                strokeWidth="0.75"
              />
              <line
                x1="0"
                y1="-520"
                x2="0"
                y2="520"
                stroke="#D6D3CB"
                strokeWidth="0.75"
              />
              {/* Radial degree ticks */}
              {Array.from({ length: 24 }, (_, idx) => {
                const a = (idx / 24) * Math.PI * 2;
                const r1 = 232;
                const r2 = idx % 6 === 0 ? 248 : 240;
                return (
                  <line
                    key={idx}
                    x1={Math.cos(a) * r1}
                    y1={Math.sin(a) * r1}
                    x2={Math.cos(a) * r2}
                    y2={Math.sin(a) * r2}
                    stroke="#3D5A4C"
                    strokeWidth="0.8"
                    opacity="0.4"
                  />
                );
              })}

              {ringRadii.map((r, i) => (
                <circle
                  key={r}
                  ref={(el) => {
                    ringRefs.current[i] = el;
                  }}
                  cx="0"
                  cy="0"
                  r={r}
                  fill="none"
                  stroke={i === 2 ? '#3D5A4C' : i === 4 ? '#C2593F' : '#161716'}
                  strokeWidth={i === 0 ? '1' : '0.75'}
                  strokeDasharray={i === 3 ? '3 8' : undefined}
                  opacity={Math.max(0.12, 0.34 - i * 0.04)}
                />
              ))}
            </svg>
          </div>

          {/* Top Structural Editorial Header Strip */}
          <div className="relative z-10 flex items-start justify-between border-t border-[#D6D3CB] pt-4">
            <div ref={metaLeftRef} className="space-y-1">
              <p className="telemetry text-[10px] tracking-[0.22em] text-[#3D5A4C] uppercase">
                Edition SA—01
              </p>
              <p className="text-xs text-[#161716]/70 max-w-[220px] leading-relaxed">
                Hand-cast architectural monoliths and private listening rooms.
              </p>
            </div>
            <div ref={metaRightRef} className="hidden sm:block text-right space-y-1">
              <p className="telemetry text-[10px] tracking-[0.2em] text-[#161716]/60 uppercase">
                46.2044° N · 6.1432° E
              </p>
              <p className="telemetry text-[10px] tracking-[0.2em] text-[#161716]/55 uppercase">
                20 Hz — 20 kHz · ±0.4 dB
              </p>
            </div>
          </div>

          {/* Center 3D Perspective Soundstage + Monolith */}
          <div
            className="relative z-10 my-auto flex flex-col items-center justify-center"
            style={{ perspective: '1200px' }}
          >
            {/* Central Sculptural Acoustic Monolith */}
            <div
              ref={monolithRef}
              className="relative z-10 w-[56vw] max-w-[330px] sm:max-w-[360px] md:max-w-[390px] aspect-[11/15] border border-[#D6D3CB]/80 bg-[#EBE9E4]"
            >
              <img
                src={monolithHeroImg}
                alt="Sonora Atelier hand-cast Roman limestone and oxidized bronze acoustic monolith"
                className="h-full w-full object-cover select-none"
                draggable={false}
              />
              {/* Crisp Swiss hairline corner registration marks */}
              <span className="pointer-events-none absolute -top-2 -left-2 h-3 w-3 border-t border-l border-[#161716]/45" />
              <span className="pointer-events-none absolute -top-2 -right-2 h-3 w-3 border-t border-r border-[#161716]/45" />
              <span className="pointer-events-none absolute -bottom-2 -left-2 h-3 w-3 border-b border-l border-[#161716]/45" />
              <span className="pointer-events-none absolute -bottom-2 -right-2 h-3 w-3 border-b border-r border-[#161716]/45" />

              {/* Subtle axis callout */}
              <span className="telemetry pointer-events-none absolute top-3 right-3 text-[9px] tracking-[0.2em] text-[#161716]/55 uppercase">
                AXIS 00°
              </span>
            </div>

            {/* Parting 3D Instrument Serif Monumental Wordmark */}
            <div
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-4 sm:gap-10 md:gap-20 lg:gap-28 px-2"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <span
                ref={wordLeftRef}
                className="font-display text-[clamp(3.2rem,9.2vw,8.8rem)] leading-[0.88] text-[#161716] tracking-[-0.03em] select-none will-change-transform"
              >
                Sonora
              </span>
              <span
                ref={wordRightRef}
                className="font-display italic text-[clamp(3.2rem,9.2vw,8.8rem)] leading-[0.88] text-[#161716] tracking-[-0.03em] select-none will-change-transform"
              >
                Atelier
              </span>
            </div>

            {/* Centered Subtitle Anchor */}
            <div
              ref={captionRef}
              className="relative z-20 mt-6 flex flex-col items-center text-center"
            >
              <p className="telemetry text-[10px] tracking-[0.26em] text-[#3D5A4C] uppercase">
                Architecture Tuned to Silence
              </p>
            </div>
          </div>

          {/* Bottom Hairline Telemetry Bar */}
          <div className="relative z-10 flex items-end justify-between border-t border-[#D6D3CB] pt-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 telemetry text-[10px] tracking-[0.18em] text-[#161716]/60 uppercase">
              <span>RT60 · 0.28 s</span>
              <span className="hidden sm:inline">SPL · 94 dB REF</span>
              <span className="text-[#C2593F]">±0.4 dB LINEARITY</span>
            </div>

            <button
              onClick={onExploreChamber}
              className="group flex items-center gap-3 telemetry text-[10px] tracking-[0.22em] text-[#161716] uppercase cursor-pointer"
            >
              <span className="hidden sm:inline transition-colors group-hover:text-[#C2593F]">
                Scroll to Enter Chamber
              </span>
              <span className="flex h-6 w-px bg-[#161716]/40 transition-all duration-300 group-hover:h-8 group-hover:bg-[#C2593F]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

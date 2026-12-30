import React, { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FREQUENCY_BANDS } from '../data/atelierData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AnechoicChamberProps {
  onSurfaceChange: (isDark: boolean) => void;
}

function buildPolarPath(radii: number[], maxRadius = 178): string {
  const n = radii.length;
  const pts = radii.map((r, i) => {
    // Angle 0 points straight up (acoustic front axis)
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const rad = r * maxRadius;
    return [Math.cos(angle) * rad, Math.sin(angle) * rad];
  });
  let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    if (i === 0) d += `M ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
    // Catmull-Rom to cubic bezier for silky closed polar lobe contour
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d + ' Z';
}

function lerpRadii(a: number[], b: number[], t: number): number[] {
  return a.map((val, i) => val + (b[i] - val) * t);
}

export const AnechoicChamber: React.FC<AnechoicChamberProps> = ({ onSurfaceChange }) => {
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const polarMainRef = useRef<SVGPathElement>(null);
  const polarInnerRef = useRef<SVGPathElement>(null);
  const vectorLineRef = useRef<SVGLineElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrubPct, setScrubPct] = useState(0);

  const initialMainPath = useMemo(
    () => buildPolarPath(FREQUENCY_BANDS[0].polarRadii, 178),
    []
  );
  const initialInnerPath = useMemo(
    () => buildPolarPath(FREQUENCY_BANDS[0].polarRadii, 128),
    []
  );

  useGSAP(
    () => {
      if (!wrapperRef.current || !stageRef.current) return;

      // Smooth surface color bridge when entering & leaving Velvet Carbon Chamber
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: () => onSurfaceChange(true),
        onEnterBack: () => onSurfaceChange(true),
        onLeave: () => onSurfaceChange(false),
        onLeaveBack: () => onSurfaceChange(false),
      });

      // Subtle background dissolve transition band (#EBE9E4 -> #121312)
      gsap.fromTo(
        wrapperRef.current,
        { backgroundColor: '#EBE9E4' },
        {
          backgroundColor: '#121312',
          ease: 'none',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top 90%',
            end: 'top 15%',
            scrub: true,
          },
        }
      );

      // Pinned 250vh acoustic frequency band scrollytelling stage
      ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top top',
        end: '+=250%',
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          setScrubPct(Math.round(p * 100));

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }

          // Determine interpolation segment across 3 bands
          let radii: number[];
          let strokeColor: string;
          let idx = 0;

          if (p < 0.5) {
            const localT = gsap.parseEase('power2.inOut')(p / 0.5);
            radii = lerpRadii(
              FREQUENCY_BANDS[0].polarRadii,
              FREQUENCY_BANDS[1].polarRadii,
              localT
            );
            strokeColor = gsap.utils.interpolate(
              FREQUENCY_BANDS[0].accentHex,
              FREQUENCY_BANDS[1].accentHex,
              localT
            );
            idx = p < 0.30 ? 0 : 1;
          } else {
            const localT = gsap.parseEase('power2.inOut')((p - 0.5) / 0.5);
            radii = lerpRadii(
              FREQUENCY_BANDS[1].polarRadii,
              FREQUENCY_BANDS[2].polarRadii,
              localT
            );
            strokeColor = gsap.utils.interpolate(
              FREQUENCY_BANDS[1].accentHex,
              FREQUENCY_BANDS[2].accentHex,
              localT
            );
            idx = p < 0.68 ? 1 : 2;
          }

          setActiveIndex((prev) => (prev !== idx ? idx : prev));

          if (polarMainRef.current) {
            polarMainRef.current.setAttribute('d', buildPolarPath(radii, 178));
            polarMainRef.current.setAttribute('stroke', strokeColor);
          }
          if (polarInnerRef.current) {
            polarInnerRef.current.setAttribute('d', buildPolarPath(radii, 128));
            polarInnerRef.current.setAttribute('stroke', strokeColor);
          }
          if (vectorLineRef.current) {
            const angle = (p * Math.PI * 2) - Math.PI / 2;
            const rIdx = Math.floor(((p * 72) % 72 + 72) % 72);
            const rad = radii[rIdx] * 178;
            vectorLineRef.current.setAttribute('x2', (Math.cos(angle) * rad).toFixed(1));
            vectorLineRef.current.setAttribute('y2', (Math.sin(angle) * rad).toFixed(1));
          }
        },
      });
    },
    { scope: wrapperRef, dependencies: [onSurfaceChange] }
  );

  const activeBand = FREQUENCY_BANDS[activeIndex];

  return (
    <section
      id="chamber"
      ref={wrapperRef}
      className="relative w-full bg-[#121312] text-[#F4F3EF] transition-colors"
    >
      {/* Seamless architectural transition preface */}
      <div className="mx-auto max-w-[1680px] px-6 pl-12 pt-24 pb-12 md:px-10 md:pl-16 lg:px-12 lg:pl-20">
        <div className="flex flex-col justify-between gap-6 border-t border-[#F4F3EF]/14 pt-6 md:flex-row md:items-end">
          <div>
            <p className="telemetry text-[10px] tracking-[0.26em] text-[#C2593F] uppercase mb-3">
              Section 02 — Anechoic Chamber
            </p>
            <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.8rem)] leading-[0.95] text-[#F4F3EF]">
              Sculpted around <span className="italic text-[#F4F3EF]/75">dispersion</span>
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#F4F3EF]/60 leading-relaxed">
            Inside our velvet-carbon chamber in Geneva, every frequency octave is mapped across 360° before a single stone slab is milled.
          </p>
        </div>
      </div>

      {/* Pinned 250vh Interactive Dispersion Engineering Stage */}
      <div
        ref={stageRef}
        className="relative flex min-h-[100svh] w-full flex-col justify-between px-6 pl-12 pt-20 pb-8 md:px-10 md:pl-16 lg:px-12 lg:pl-20 bg-[#121312]"
      >
        {/* Top Band Index Strip */}
        <div className="relative z-10 border-b border-[#F4F3EF]/14 pb-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-6 md:gap-12 overflow-x-auto no-scrollbar">
              {FREQUENCY_BANDS.map((band, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={band.id}
                    className={`flex items-baseline gap-2.5 whitespace-nowrap transition-opacity duration-500 ${
                      isActive ? 'opacity-100' : 'opacity-30'
                    }`}
                  >
                    <span className="telemetry text-[10px] tracking-[0.18em] text-[#C2593F]">
                      {band.index}
                    </span>
                    <span className="font-display text-xl md:text-2xl text-[#F4F3EF]">
                      {band.freqLabel}
                    </span>
                    <span className="telemetry hidden text-[10px] tracking-[0.16em] uppercase text-[#F4F3EF]/60 lg:inline">
                      {band.title}
                    </span>
                  </div>
                );
              })}
            </div>
            <span className="telemetry text-[10px] tracking-[0.2em] text-[#F4F3EF]/55 uppercase shrink-0">
              SWEEP {String(scrubPct).padStart(3, '0')}%
            </span>
          </div>
          {/* Razor-thin continuous scrub progress bar */}
          <div className="mt-4 h-px w-full bg-[#F4F3EF]/10 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#C2593F]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>

        {/* Center Engineering Grid: Left Editorial Callout | Center Morphing SVG Polar Map | Right Specs */}
        <div className="relative z-10 my-auto grid grid-cols-1 items-center gap-8 py-6 lg:grid-cols-12">
          {/* Left Callout */}
          <div className="lg:col-span-4 space-y-5">
            <div className="space-y-1.5">
              <p
                className="telemetry text-[10px] tracking-[0.24em] uppercase transition-colors duration-500"
                style={{ color: activeBand.accentHex }}
              >
                {activeBand.accentLabel}
              </p>
              <h3 className="font-display text-[clamp(2.2rem,4vw,3.6rem)] leading-[0.94] text-[#F4F3EF]">
                {activeBand.title}
              </h3>
              <p className="text-sm text-[#F4F3EF]/65">{activeBand.subtitle}</p>
            </div>

            <p className="text-sm leading-relaxed text-[#F4F3EF]/72 max-w-sm">
              {activeBand.description}
            </p>

            <div className="border-t border-[#F4F3EF]/14 pt-4">
              <p className="telemetry text-[10px] tracking-[0.14em] text-[#F4F3EF]/50 uppercase mb-1.5">
                Acoustic Note
              </p>
              <p className="text-xs leading-relaxed text-[#F4F3EF]/65 max-w-sm">
                {activeBand.engineeringNote}
              </p>
            </div>
          </div>

          {/* Center Live Morphing Polar Acoustic Dispersion Map */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[380px] sm:max-w-[430px] aspect-square">
              <svg
                viewBox="-225 -225 450 450"
                className="h-full w-full overflow-visible"
                role="img"
                aria-label={`Polar acoustic dispersion diagram for ${activeBand.freqLabel}`}
              >
                {/* Reference dB attenuation rings */}
                {[
                  { r: 178, label: '0 dB' },
                  { r: 132, label: '-6 dB' },
                  { r: 86, label: '-12 dB' },
                  { r: 42, label: '-18 dB' },
                ].map((ring) => (
                  <g key={ring.r}>
                    <circle
                      cx="0"
                      cy="0"
                      r={ring.r}
                      fill="none"
                      stroke="rgba(244,243,239,0.12)"
                      strokeWidth="0.75"
                      strokeDasharray={ring.r === 178 ? undefined : '2 5'}
                    />
                    <text
                      x="6"
                      y={-ring.r + 10}
                      fill="rgba(244,243,239,0.34)"
                      fontSize="8.5"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {ring.label}
                    </text>
                  </g>
                ))}

                {/* Angular spokes & 30-degree degree ticks */}
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
                  const deg = i * 30;
                  return (
                    <g key={deg}>
                      <line
                        x1="0"
                        y1="0"
                        x2={Math.cos(a) * 184}
                        y2={Math.sin(a) * 184}
                        stroke="rgba(244,243,239,0.08)"
                        strokeWidth="0.75"
                      />
                      <text
                        x={Math.cos(a) * 204}
                        y={Math.sin(a) * 204 + 3}
                        textAnchor="middle"
                        fill="rgba(244,243,239,0.38)"
                        fontSize="8.5"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {deg}°
                      </text>
                    </g>
                  );
                })}

                {/* Secondary harmonic inner contour */}
                <path
                  ref={polarInnerRef}
                  d={initialInnerPath}
                  fill="none"
                  stroke={activeBand.accentHex}
                  strokeWidth="0.85"
                  strokeDasharray="3 5"
                  opacity="0.52"
                />

                {/* Primary morphing acoustic dispersion envelope */}
                <path
                  ref={polarMainRef}
                  d={initialMainPath}
                  fill="rgba(244,243,239,0.035)"
                  stroke={activeBand.accentHex}
                  strokeWidth="1.5"
                />

                {/* Live rotating phase vector needle */}
                <line
                  ref={vectorLineRef}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="-170"
                  stroke="#F4F3EF"
                  strokeWidth="0.9"
                  opacity="0.6"
                />

                {/* Central loudspeaker acoustic origin datum */}
                <rect x="-4" y="-4" width="8" height="8" fill="#121312" stroke="#F4F3EF" strokeWidth="1" />
              </svg>
            </div>
          </div>

          {/* Right Staggered Telemetry Readout Column */}
          <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-4 border-t border-[#F4F3EF]/14 pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
            {[
              { label: 'Wavelength λ', value: activeBand.wavelength },
              { label: 'Coverage Pattern', value: activeBand.dispersion },
              { label: 'Chamber Decay', value: activeBand.decay },
              { label: 'Physical Coupling', value: activeBand.massSpec },
            ].map((spec) => (
              <div key={spec.label} className="border-b border-[#F4F3EF]/10 pb-3">
                <p className="telemetry text-[9.5px] tracking-[0.2em] text-[#F4F3EF]/45 uppercase mb-1">
                  {spec.label}
                </p>
                <p className="telemetry text-sm md:text-base text-[#F4F3EF] tracking-[0.04em]">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Chamber Coordinate Line */}
        <div className="relative z-10 flex items-center justify-between border-t border-[#F4F3EF]/14 pt-4">
          <span className="telemetry text-[10px] tracking-[0.2em] text-[#F4F3EF]/45 uppercase">
            Iso-3745 Free-Field Reference
          </span>
          <span className="telemetry text-[10px] tracking-[0.2em] text-[#3D5A4C] uppercase">
            {activeBand.freqLabel} · Active Measurement
          </span>
        </div>
      </div>
    </section>
  );
};

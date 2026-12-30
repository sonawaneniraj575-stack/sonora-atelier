import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { MATERIALS, type MaterialSpecimen } from '../data/atelierData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface MaterialsReelProps {
  onSelectForCommission: (materialId: string) => void;
}

export const MaterialsReel: React.FC<MaterialsReelProps> = ({
  onSelectForCommission,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorMaterial, setCursorMaterial] = useState<string>('');
  const [inspected, setInspected] = useState<MaterialSpecimen | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      // Magnetic cursor follower (gsap.quickTo)
      const moveX = cursorRef.current
        ? gsap.quickTo(cursorRef.current, 'x', { duration: 0.28, ease: 'power3.out' })
        : null;
      const moveY = cursorRef.current
        ? gsap.quickTo(cursorRef.current, 'y', { duration: 0.28, ease: 'power3.out' })
        : null;

      const handlePointerMove = (e: PointerEvent) => {
        if (!moveX || !moveY) return;
        moveX(e.clientX);
        moveY(e.clientY);
      };
      window.addEventListener('pointermove', handlePointerMove, { passive: true });

      // Subtle scroll-velocity image tilt & skew via gsap.quickTo
      const skewSetters = cardRefs.current.map((card) =>
        card
          ? gsap.quickTo(card, 'skewX', { duration: 0.45, ease: 'power3.out' })
          : null
      );
      const tiltSetters = cardRefs.current.map((card) =>
        card
          ? gsap.quickTo(card, 'rotateY', { duration: 0.45, ease: 'power3.out' })
          : null
      );

      let resetTimer: number | undefined;

      const getScrollAmount = () => {
        const scrollWidth = track.scrollWidth;
        const viewWidth = window.innerWidth;
        return Math.max(0, scrollWidth - viewWidth + 96);
      };

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(1400, getScrollAmount() * 1.15)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const vel = gsap.utils.clamp(-1, 1, self.getVelocity() / 2400);
            skewSetters.forEach((fn) => fn && fn(vel * -3.8));
            tiltSetters.forEach((fn) => fn && fn(vel * 4.5));
            window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(() => {
              skewSetters.forEach((fn) => fn && fn(0));
              tiltSetters.forEach((fn) => fn && fn(0));
            }, 90);
          },
        },
      });

      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.clearTimeout(resetTimer);
        tween.kill();
      };
    },
    { scope: sectionRef }
  );

  return (
    <>
      <section
        id="materials"
        ref={sectionRef}
        className="relative w-full min-h-[100svh] bg-[#EBE9E4] felt-grain text-[#161716] overflow-hidden flex flex-col justify-between pt-20 pb-8"
      >
        {/* Top Architectural Header */}
        <div className="mx-auto w-full max-w-[1680px] px-6 pl-12 md:px-10 md:pl-16 lg:px-12 lg:pl-20">
          <div className="flex flex-col justify-between gap-4 border-t border-[#D6D3CB] pt-5 md:flex-row md:items-end">
            <div>
              <p className="telemetry text-[10px] tracking-[0.26em] text-[#3D5A4C] uppercase mb-2">
                Section 03 — Bespoke Material Archive
              </p>
              <h2 className="font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[0.94] text-[#161716]">
                Matter <span className="italic text-[#161716]/65">before</span> sound
              </h2>
            </div>
            <p className="telemetry text-[10px] tracking-[0.18em] text-[#161716]/55 uppercase">
              04 Hand-Finished Specimens · Click to Inspect Grain
            </p>
          </div>
        </div>

        {/* Horizontal Pinned Showcase Track */}
        <div
          className="relative my-auto py-8 w-full"
          style={{ perspective: '1400px' }}
        >
          <div
            ref={trackRef}
            className="flex items-stretch gap-8 md:gap-12 pl-12 pr-20 md:pl-16 lg:pl-24 w-max will-change-transform"
          >
            {MATERIALS.map((mat, idx) => (
              <article
                key={mat.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onMouseEnter={() => {
                  setCursorVisible(true);
                  setCursorMaterial(mat.name);
                }}
                onMouseLeave={() => setCursorVisible(false)}
                onClick={() => setInspected(mat)}
                className="group relative flex w-[78vw] max-w-[460px] shrink-0 flex-col border border-[#D6D3CB] bg-[#DFDCD4]/55 cursor-none will-change-transform"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setInspected(mat);
                  }
                }}
                aria-label={`Inspect ${mat.name} acoustic grain`}
              >
                {/* Top Card Telemetry Strip */}
                <div className="flex items-center justify-between border-b border-[#D6D3CB] px-5 py-3">
                  <span className="telemetry text-[10px] tracking-[0.22em] text-[#161716]/65">
                    {mat.index} / 04
                  </span>
                  <span className="telemetry text-[10px] tracking-[0.18em] text-[#3D5A4C] uppercase">
                    {mat.absorption}
                  </span>
                </div>

                {/* Macro Texture Image Frame */}
                <div className="relative aspect-[10/11] w-full overflow-hidden border-b border-[#D6D3CB] bg-[#DFDCD4]">
                  <img
                    src={mat.image}
                    alt={`${mat.name} — ${mat.finish}`}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 select-none"
                    draggable={false}
                  />
                  {/* Subtle hairline corner crosshair */}
                  <span className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-t border-l border-[#F4F3EF]/70" />
                  <span className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-[#F4F3EF]/70" />
                </div>

                {/* Card Copy & Specs */}
                <div className="flex flex-1 flex-col justify-between p-5 md:p-6">
                  <div>
                    <p className="telemetry text-[9.5px] tracking-[0.2em] text-[#161716]/50 uppercase mb-1.5">
                      {mat.origin}
                    </p>
                    <h3 className="font-display text-3xl md:text-[2.15rem] leading-[0.98] text-[#161716]">
                      {mat.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#161716]/68 line-clamp-2">
                      {mat.finish}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#D6D3CB] pt-3">
                    <span className="telemetry text-[10px] tracking-[0.16em] text-[#161716]/60 uppercase">
                      {mat.density}
                    </span>
                    <span className="telemetry flex items-center gap-1 text-[10px] tracking-[0.2em] text-[#C2593F] uppercase">
                      Inspect Grain
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </article>
            ))}

            {/* Quiet Architectural End Plate */}
            <div className="flex w-[60vw] max-w-[340px] shrink-0 flex-col justify-between border-l border-[#D6D3CB] pl-10 pr-6 py-4">
              <p className="telemetry text-[10px] tracking-[0.24em] text-[#3D5A4C] uppercase">
                Custom Sourcing
              </p>
              <div className="space-y-4">
                <p className="font-display text-3xl md:text-4xl leading-[0.98] text-[#161716]">
                  Every room demands its own mineral and timber cadence.
                </p>
                <p className="text-xs leading-relaxed text-[#161716]/65">
                  Quarried stone lots and foundry patina coupons are shipped in a linen dossier prior to fabrication.
                </p>
              </div>
              <p className="telemetry text-[10px] tracking-[0.18em] text-[#161716]/45 uppercase">
                Continue → Calibration Studio
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Footer */}
        <div className="mx-auto w-full max-w-[1680px] px-6 pl-12 md:px-10 md:pl-16 lg:px-12 lg:pl-20">
          <div className="flex items-center justify-between border-t border-[#D6D3CB] pt-4 telemetry text-[10px] tracking-[0.18em] text-[#161716]/55 uppercase">
            <span>Foundry · Mill · Quarry</span>
            <span className="hidden sm:inline">Scroll Horizontally via Vertical Dampening</span>
            <span>Tolerance ±0.02 mm</span>
          </div>
        </div>
      </section>

      {/* Magnetic Custom Cursor Badge ("INSPECT GRAIN") */}
      <div
        ref={cursorRef}
        className={`pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2 hidden md:flex flex-col items-center justify-center rounded-full border border-[#F4F3EF]/80 bg-[#121312]/90 text-[#F4F3EF] transition-all duration-300 ${
          cursorVisible ? 'h-24 w-24 opacity-100 scale-100' : 'h-8 w-8 opacity-0 scale-50'
        }`}
        aria-hidden="true"
      >
        <span className="telemetry text-[8.5px] leading-tight tracking-[0.18em] uppercase text-center px-2">
          Inspect
          <br />
          Grain
        </span>
        {cursorMaterial && (
          <span className="mt-1 h-1 w-1 rounded-full bg-[#C2593F]" />
        )}
      </div>

      {/* Zero-Shadow Flat Architectural Grain Inspector Modal */}
      <AnimatePresence>
        {inspected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#121312]/72 backdrop-blur-sm p-4 md:p-10"
            onClick={() => setInspected(null)}
            data-lenis-prevent
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-5xl max-h-[90vh] overflow-y-auto grid-cols-1 border border-[#D6D3CB] bg-[#EBE9E4] text-[#161716] md:grid-cols-12"
            >
              {/* Close button */}
              <button
                onClick={() => setInspected(null)}
                className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center border border-[#D6D3CB] bg-[#EBE9E4] text-[#161716] hover:bg-[#161716] hover:text-[#EBE9E4] transition-colors cursor-pointer"
                aria-label="Close grain inspector"
              >
                <X className="h-4 w-4" />
              </button>

              {/* High-Resolution Macro Plate */}
              <div className="relative md:col-span-6 aspect-square md:aspect-auto border-b md:border-b-0 md:border-r border-[#D6D3CB] overflow-hidden bg-[#DFDCD4]">
                <img
                  src={inspected.image}
                  alt={inspected.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-[#F4F3EF]/30 bg-[#121312]/55 px-4 py-2.5 text-[#F4F3EF] backdrop-blur-xs">
                  <span className="telemetry text-[9.5px] tracking-[0.2em] uppercase">
                    Specimen {inspected.index}
                  </span>
                  <span className="telemetry text-[9.5px] tracking-[0.18em] uppercase">
                    1 : 1 Macro
                  </span>
                </div>
              </div>

              {/* Technical Specimen Sheet */}
              <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-10">
                <div>
                  <p className="telemetry text-[10px] tracking-[0.24em] text-[#3D5A4C] uppercase mb-2">
                    {inspected.origin}
                  </p>
                  <h3 className="font-display text-4xl md:text-5xl leading-[0.94] text-[#161716]">
                    {inspected.name}
                  </h3>
                  <p className="mt-2 telemetry text-[10px] tracking-[0.16em] text-[#161716]/55 uppercase">
                    {inspected.finish}
                  </p>

                  <p className="mt-6 text-sm leading-relaxed text-[#161716]/80">
                    {inspected.summary}
                  </p>
                  <p className="mt-3 text-xs italic leading-relaxed text-[#161716]/60 border-l border-[#C2593F] pl-4">
                    {inspected.curatorNote}
                  </p>

                  {/* Absorption Curve SVG */}
                  <div className="mt-7 border-t border-[#D6D3CB] pt-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="telemetry text-[9.5px] tracking-[0.2em] text-[#161716]/55 uppercase">
                        Octave Absorption Curve (α)
                      </span>
                      <span className="telemetry text-[9.5px] tracking-[0.18em] text-[#3D5A4C] uppercase">
                        {inspected.absorption}
                      </span>
                    </div>
                    <svg viewBox="0 0 360 96" className="w-full h-24 overflow-visible">
                      {[0, 32, 64, 96].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="360"
                          y2={y}
                          stroke="#D6D3CB"
                          strokeWidth="0.75"
                          strokeDasharray={y === 96 ? undefined : '2 4'}
                        />
                      ))}
                      {(() => {
                        const freqs = ['125', '250', '500', '1k', '2k', '4k'];
                        const pts = inspected.absorptionCurve.map((v, i) => [
                          (i / 5) * 320 + 20,
                          88 - v * 78,
                        ]);
                        const d = pts
                          .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`)
                          .join(' ');
                        return (
                          <>
                            <path
                              d={d}
                              fill="none"
                              stroke={inspected.accent}
                              strokeWidth="1.6"
                            />
                            {pts.map(([x, y], i) => (
                              <g key={freqs[i]}>
                                <rect
                                  x={x - 3}
                                  y={y - 3}
                                  width="6"
                                  height="6"
                                  fill="#EBE9E4"
                                  stroke={inspected.accent}
                                  strokeWidth="1.2"
                                />
                                <text
                                  x={x}
                                  y="108"
                                  textAnchor="middle"
                                  fill="rgba(22,23,22,0.5)"
                                  fontSize="8.5"
                                  fontFamily="IBM Plex Mono, monospace"
                                >
                                  {freqs[i]}
                                </text>
                              </g>
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  </div>

                  {/* Flat 1px specs grid */}
                  <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#D6D3CB] pt-5">
                    <div>
                      <p className="telemetry text-[9px] tracking-[0.18em] text-[#161716]/45 uppercase">
                        Density
                      </p>
                      <p className="telemetry text-xs text-[#161716] mt-0.5">
                        {inspected.density}
                      </p>
                    </div>
                    <div>
                      <p className="telemetry text-[9px] tracking-[0.18em] text-[#161716]/45 uppercase">
                        Machining Tolerance
                      </p>
                      <p className="telemetry text-xs text-[#161716] mt-0.5">
                        {inspected.tolerance}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onSelectForCommission(inspected.id);
                    setInspected(null);
                  }}
                  className="mt-8 flex w-full items-center justify-between border border-[#161716] bg-[#161716] px-5 py-3.5 text-[#EBE9E4] transition-colors hover:bg-[#3D5A4C] hover:border-[#3D5A4C] cursor-pointer"
                >
                  <span className="telemetry text-[10px] tracking-[0.22em] uppercase">
                    Specify in Room Calibration
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

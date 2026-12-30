import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AcousticWaveSpineProps {
  isDarkSurface: boolean;
}

export const AcousticWaveSpine: React.FC<AcousticWaveSpineProps> = ({ isDarkSurface }) => {
  const pathRef = useRef<SVGPathElement>(null);
  const progressLineRef = useRef<SVGLineElement>(null);
  const markerRef = useRef<SVGCircleElement>(null);
  const [pct, setPct] = useState(0);
  const [activeFreq, setActiveFreq] = useState('440 Hz');

  useGSAP(() => {
    const samples = 140;
    const vh = 1000;
    const cx = 22;

    const buildWave = (progress: number) => {
      // Smoothly modulate harmonic amplitude & frequency based on active scroll region
      let amp = 4.2;
      let cycles = 3.2;
      let freqReadout = '64 Hz';

      if (progress < 0.22) {
        // Hero: serene limestone harmonic breathing
        const t = progress / 0.22;
        amp = 3.2 + t * 5.2;
        cycles = 2.4 + t * 1.4;
        freqReadout = `${Math.round(48 + t * 32)} Hz`;
      } else if (progress < 0.37) {
        // Anechoic 20Hz Sub-Bass: deep slow wide swell
        const t = (progress - 0.22) / 0.15;
        amp = 11.5 - t * 1.0;
        cycles = 2.0 + t * 1.2;
        freqReadout = `${Math.round(20 + t * 65)} Hz`;
      } else if (progress < 0.50) {
        // Anechoic 1kHz Vocal Presence: rhythmic cardioid wave
        const t = (progress - 0.37) / 0.13;
        amp = 9.5 - t * 1.8;
        cycles = 5.5 + t * 4.5;
        freqReadout = `${(0.4 + t * 1.2).toFixed(1)} kHz`;
      } else if (progress < 0.62) {
        // Anechoic 20kHz Harmonic Air: crystalline high-frequency ripple
        const t = (progress - 0.50) / 0.12;
        amp = 6.2 - t * 1.2;
        cycles = 14.0 + t * 6.0;
        freqReadout = `${Math.round(6 + t * 14)} kHz`;
      } else if (progress < 0.84) {
        // Materials horizontal reel: balanced architectural cadence
        const t = (progress - 0.62) / 0.22;
        amp = 4.8 + Math.sin(t * Math.PI * 3) * 2.2;
        cycles = 6.5;
        freqReadout = '432 Hz';
      } else {
        // Calibration & Curtain Reveal: settling gracefully toward pure silence
        const t = (progress - 0.84) / 0.16;
        amp = Math.max(0.4, 5.2 * (1 - t * 0.92));
        cycles = 4.0 * (1 - t * 0.5);
        freqReadout = t > 0.85 ? '0.0 Hz' : `${Math.round(220 * (1 - t * 0.8))} Hz`;
      }

      const phaseShift = progress * Math.PI * 10;
      let d = '';
      for (let i = 0; i <= samples; i++) {
        const ratio = i / samples;
        const y = ratio * vh;
        // Emphasize amplitude near the live scroll focal band
        const distFromHead = Math.abs(ratio - progress);
        const focusBoost = 1 + Math.exp(-(distFromHead * distFromHead) / 0.018) * 0.95;
        const x =
          cx +
          Math.sin(ratio * Math.PI * 2 * cycles - phaseShift) *
            amp *
            focusBoost *
            Math.sin(ratio * Math.PI);
        d += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(1)}` : ` L ${x.toFixed(2)} ${y.toFixed(1)}`;
      }

      if (pathRef.current) pathRef.current.setAttribute('d', d);
      if (progressLineRef.current) {
        progressLineRef.current.setAttribute('y2', (progress * vh).toFixed(1));
      }
      if (markerRef.current) {
        const my = progress * vh;
        const dist = 0;
        const focusBoost = 1 + Math.exp(-dist) * 0.95;
        const mx =
          cx +
          Math.sin(progress * Math.PI * 2 * cycles - phaseShift) *
            amp *
            focusBoost *
            Math.sin(progress * Math.PI);
        markerRef.current.setAttribute('cx', mx.toFixed(2));
        markerRef.current.setAttribute('cy', my.toFixed(1));
      }

      setPct(Math.round(progress * 100));
      setActiveFreq(freqReadout);
    };

    buildWave(0);

    ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.25,
      onUpdate: (self) => {
        buildWave(self.progress);
      },
    });
  }, []);

  const strokeMain = isDarkSurface ? 'rgba(244, 243, 239, 0.34)' : 'rgba(22, 23, 22, 0.28)';
  const strokeTrack = isDarkSurface ? 'rgba(244, 243, 239, 0.12)' : 'rgba(22, 23, 22, 0.10)';
  const borderCol = isDarkSurface ? 'border-[#F4F3EF]/14' : 'border-[#D6D3CB]';
  const textCol = isDarkSurface ? 'text-[#F4F3EF]/60' : 'text-[#161716]/55';

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 z-30 w-9 md:w-12 border-r pointer-events-none transition-colors duration-500 flex flex-col items-center justify-between py-20 ${borderCol}`}
      aria-hidden="true"
    >
      {/* Top Scroll Index */}
      <span className={`telemetry text-[9px] tracking-[0.14em] uppercase -rotate-90 origin-center whitespace-nowrap transition-colors duration-500 ${textCol}`}>
        {String(pct).padStart(2, '0')}%
      </span>

      {/* Continuous Scroll-Modulated Vertical Harmonic Sine Wave SVG */}
      <svg
        viewBox="0 0 44 1000"
        className="w-full flex-1 my-6 overflow-visible"
        preserveAspectRatio="none"
      >
        <line
          x1="22"
          y1="0"
          x2="22"
          y2="1000"
          stroke={strokeTrack}
          strokeWidth="1"
        />
        <line
          ref={progressLineRef}
          x1="22"
          y1="0"
          x2="22"
          y2="0"
          stroke="#3D5A4C"
          strokeWidth="1"
          opacity="0.7"
        />
        {/* Section Elevation Ticks */}
        {[0, 220, 440, 660, 860, 1000].map((y) => (
          <line
            key={y}
            x1="15"
            y1={y}
            x2="29"
            y2={y}
            stroke={strokeTrack}
            strokeWidth="1"
          />
        ))}
        {/* Live Modulated Harmonic Wave Thread */}
        <path
          ref={pathRef}
          fill="none"
          stroke={strokeMain}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          ref={markerRef}
          cx="22"
          cy="0"
          r="2.8"
          fill="#C2593F"
        />
      </svg>

      {/* Bottom Live Frequency Readout */}
      <span className={`telemetry text-[9px] tracking-[0.12em] uppercase -rotate-90 origin-center whitespace-nowrap transition-colors duration-500 ${textCol}`}>
        {activeFreq}
      </span>
    </aside>
  );
};

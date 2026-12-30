import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { MATERIALS, ROOM_PRESETS } from '../data/atelierData';

export interface CalibrationState {
  freqHz: number;
  attenuationDb: number;
  roomPresetId: string;
  materialId: string;
  estimatedRt60: number;
}

interface CalibrationSectionProps {
  selectedMaterialId: string;
  onSelectMaterial: (id: string) => void;
  onOpenDossier: (snapshot: CalibrationState) => void;
}

const DIAL_STOPS = [20, 45, 80, 140, 250, 500, 1000, 2000, 4000, 8000, 14000, 20000];

function formatHz(hz: number): string {
  if (hz >= 1000) {
    const k = hz / 1000;
    return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)} kHz`;
  }
  return `${Math.round(hz)} Hz`;
}

export const CalibrationSection: React.FC<CalibrationSectionProps> = ({
  selectedMaterialId,
  onSelectMaterial,
  onOpenDossier,
}) => {
  const [dialIndex, setDialIndex] = useState(6); // Default 1 kHz
  const [attenuationDb, setAttenuationDb] = useState(-6);
  const [roomPresetId, setRoomPresetId] = useState('sanctuary');
  const [audioActive, setAudioActive] = useState(false);

  const dialRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const freqHz = DIAL_STOPS[dialIndex];
  const roomPreset = ROOM_PRESETS.find((r) => r.id === roomPresetId) ?? ROOM_PRESETS[1];
  const material = MATERIALS.find((m) => m.id === selectedMaterialId) ?? MATERIALS[1];

  // Angle from -135deg to +135deg across 12 machined detent positions
  const dialAngle = -135 + (dialIndex / (DIAL_STOPS.length - 1)) * 270;

  // Deterministic physical RT60 estimate combining room volume, material absorption & frequency
  const estimatedRt60 = useMemo(() => {
    const avgAlpha =
      material.absorptionCurve.reduce((a, b) => a + b, 0) / material.absorptionCurve.length;
    const freqFactor = 1.18 - (dialIndex / (DIAL_STOPS.length - 1)) * 0.48;
    const val = roomPreset.baseRt60 * (1.28 - avgAlpha * 0.72) * freqFactor;
    return Math.max(0.11, Math.min(0.68, Number(val.toFixed(2))));
  }, [material, roomPreset, dialIndex]);

  // Subtle pure sine acoustic audition (opt-in only, museum-quiet gain)
  useEffect(() => {
    if (!audioActive) {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0.0001, audioCtxRef.current.currentTime, 0.08);
      }
      return;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    if (!audioCtxRef.current) {
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = Math.max(55, Math.min(6000, freqHz));
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      oscRef.current = osc;
      gainRef.current = gain;
    }

    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    if (oscRef.current) {
      oscRef.current.frequency.setTargetAtTime(
        Math.max(55, Math.min(6000, freqHz)),
        ctx.currentTime,
        0.09
      );
    }
    if (gainRef.current) {
      // Audible yet ultra-delicate ceiling (max ~0.045 amplitude)
      const linearGain = Math.pow(10, attenuationDb / 20) * 0.05;
      gainRef.current.gain.setTargetAtTime(Math.max(0.002, linearGain), ctx.currentTime, 0.08);
    }
  }, [audioActive, freqHz, attenuationDb]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const updateDialFromPointer = (clientX: number, clientY: number) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
    let normalized = deg;
    if (normalized > 180) normalized -= 360;
    const clamped = Math.max(-135, Math.min(135, normalized));
    const idx = Math.round(((clamped + 135) / 270) * (DIAL_STOPS.length - 1));
    setDialIndex(idx);
  };

  // Compute SVG exponential RT60 decay envelope curve (0 -> 1.0 s)
  const decayPath = useMemo(() => {
    const samples = 80;
    let d = '';
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * 0.9; // 0 to 0.9 seconds
      const amp = Math.exp((-6.9 * t) / estimatedRt60);
      const x = (i / samples) * 420;
      const y = 128 - amp * 108;
      d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(2)}` : ` L ${x.toFixed(1)} ${y.toFixed(2)}`;
    }
    return d;
  }, [estimatedRt60]);

  const rt60X = Math.min(416, (estimatedRt60 / 0.9) * 420);

  return (
    <section
      id="calibration"
      className="relative w-full bg-[#DFDCD4] text-[#161716] border-t border-[#D6D3CB] felt-grain py-20 md:py-28 px-6 pl-12 md:px-10 md:pl-16 lg:px-12 lg:pl-20"
    >
      <div className="mx-auto max-w-[1680px]">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 border-t border-[#161716]/20 pt-6 pb-14 md:flex-row md:items-end">
          <div>
            <p className="telemetry text-[10px] tracking-[0.26em] text-[#C2593F] uppercase mb-3">
              Section 04 — Room Calibration Studio
            </p>
            <h2 className="font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.94] text-[#161716]">
              Tune the <span className="italic text-[#161716]/65">vessel</span> before casting
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setAudioActive((v) => !v)}
              className={`flex items-center gap-2.5 border px-4 py-2.5 telemetry text-[10px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                audioActive
                  ? 'border-[#3D5A4C] bg-[#3D5A4C] text-[#F4F3EF]'
                  : 'border-[#161716]/35 text-[#161716] hover:border-[#161716]'
              }`}
              aria-pressed={audioActive}
            >
              {audioActive ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{audioActive ? 'Tone Live' : 'Audition Tone'}</span>
            </button>

            <button
              onClick={() =>
                onOpenDossier({
                  freqHz,
                  attenuationDb,
                  roomPresetId,
                  materialId: selectedMaterialId,
                  estimatedRt60,
                })
              }
              className="group flex items-center gap-3 border border-[#161716] bg-[#161716] px-5 py-2.5 text-[#EBE9E4] transition-colors hover:bg-[#C2593F] hover:border-[#C2593F] cursor-pointer"
            >
              <span className="telemetry text-[10px] tracking-[0.22em] uppercase">
                Open Commission Dossier
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Main Swiss Architectural Hairline Grid */}
        <div className="grid grid-cols-1 border border-[#161716]/18 lg:grid-cols-12">
          {/* Column A: Tactile Oil-Damped Rotary Frequency Selector */}
          <div className="flex flex-col items-center justify-between border-b border-[#161716]/18 p-8 md:p-12 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="w-full flex items-center justify-between telemetry text-[10px] tracking-[0.2em] text-[#161716]/55 uppercase">
              <span>Rotary Reference Dial</span>
              <span className="text-[#3D5A4C]">12 Detents</span>
            </div>

            {/* Interactive Solid-Brass-Feel Rotary Knob */}
            <div className="relative my-10 flex items-center justify-center">
              <div
                ref={dialRef}
                role="slider"
                tabIndex={0}
                aria-label="Reference frequency selector"
                aria-valuemin={20}
                aria-valuemax={20000}
                aria-valuenow={freqHz}
                aria-valuetext={formatHz(freqHz)}
                onPointerDown={(e) => {
                  isDraggingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateDialFromPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (!isDraggingRef.current) return;
                  updateDialFromPointer(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  isDraggingRef.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    setDialIndex((i) => Math.min(DIAL_STOPS.length - 1, i + 1));
                  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    setDialIndex((i) => Math.max(0, i - 1));
                  }
                }}
                className="relative flex h-56 w-56 sm:h-64 sm:w-64 items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
              >
                {/* Engraved Scale Detent Ring */}
                <svg viewBox="-140 -140 280 280" className="absolute inset-0 h-full w-full pointer-events-none">
                  <circle
                    cx="0"
                    cy="0"
                    r="118"
                    fill="none"
                    stroke="rgba(22,23,22,0.16)"
                    strokeWidth="0.75"
                  />
                  {DIAL_STOPS.map((stop, idx) => {
                    const deg = -135 + (idx / (DIAL_STOPS.length - 1)) * 270 - 90;
                    const rad = (deg * Math.PI) / 180;
                    const isCurrent = idx === dialIndex;
                    return (
                      <line
                        key={stop}
                        x1={Math.cos(rad) * (isCurrent ? 104 : 110)}
                        y1={Math.sin(rad) * (isCurrent ? 104 : 110)}
                        x2={Math.cos(rad) * 124}
                        y2={Math.sin(rad) * 124}
                        stroke={isCurrent ? '#C2593F' : 'rgba(22,23,22,0.38)'}
                        strokeWidth={isCurrent ? '2' : '1'}
                      />
                    );
                  })}
                  <text
                    x="-92"
                    y="92"
                    textAnchor="middle"
                    fill="rgba(22,23,22,0.5)"
                    fontSize="8.5"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    20 Hz
                  </text>
                  <text
                    x="92"
                    y="92"
                    textAnchor="middle"
                    fill="rgba(22,23,22,0.5)"
                    fontSize="8.5"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    20 kHz
                  </text>
                </svg>

                {/* Central Turned Carbon/Aluminum Potentiometer Cylinder */}
                <div
                  className="relative h-36 w-36 sm:h-40 sm:w-40 rounded-full border border-[#161716] bg-[#161716] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center"
                  style={{ transform: `rotate(${dialAngle}deg)` }}
                >
                  {/* Radial milled pointer slot */}
                  <span className="absolute top-3.5 h-6 w-[2px] bg-[#C2593F]" />
                  {/* Inner concentric datum groove */}
                  <span className="h-24 w-24 rounded-full border border-[#F4F3EF]/14" />
                </div>

                {/* Live Fixed Center Frequency Readout */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="telemetry text-base sm:text-lg font-medium text-[#F4F3EF] tracking-[0.04em]">
                    {formatHz(freqHz)}
                  </span>
                  <span className="telemetry text-[8.5px] tracking-[0.2em] text-[#F4F3EF]/45 uppercase mt-0.5">
                    Drag Dial
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Detent Step Buttons */}
            <div className="w-full grid grid-cols-4 border-t border-[#161716]/16 pt-4 gap-2">
              {[
                { label: '20 Hz', idx: 0 },
                { label: '250 Hz', idx: 4 },
                { label: '1 kHz', idx: 6 },
                { label: '20 kHz', idx: 11 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => setDialIndex(preset.idx)}
                  className={`telemetry border py-1.5 text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    dialIndex === preset.idx
                      ? 'border-[#161716] bg-[#161716] text-[#EBE9E4]'
                      : 'border-[#161716]/20 text-[#161716]/70 hover:border-[#161716]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Column B: Room Volume, Attenuation, Finish & Live RT60 Graph */}
          <div className="flex flex-col justify-between lg:col-span-7">
            {/* Room Volume Presets */}
            <div className="border-b border-[#161716]/18 p-6 md:p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="telemetry text-[10px] tracking-[0.2em] text-[#161716]/55 uppercase">
                  01 · Architectural Room Volume
                </span>
                <span className="telemetry text-[11px] text-[#3D5A4C]">
                  {roomPreset.volumeM3} m³ · {roomPreset.floorArea}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ROOM_PRESETS.map((r) => {
                  const active = r.id === roomPresetId;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setRoomPresetId(r.id)}
                      className={`border p-4 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#161716] bg-[#161716] text-[#EBE9E4]'
                          : 'border-[#161716]/20 bg-transparent text-[#161716] hover:border-[#161716]/55'
                      }`}
                    >
                      <p className="font-display text-xl leading-none">{r.label}</p>
                      <p
                        className={`telemetry mt-2 text-[9.5px] tracking-[0.14em] uppercase ${
                          active ? 'text-[#EBE9E4]/65' : 'text-[#161716]/50'
                        }`}
                      >
                        {r.volumeM3} m³ · H {r.ceilingHeight}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Decibel Attenuation & Material Finish */}
            <div className="grid grid-cols-1 border-b border-[#161716]/18 md:grid-cols-2">
              <div className="border-b md:border-b-0 md:border-r border-[#161716]/18 p-6 md:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-6">
                  <span className="telemetry text-[10px] tracking-[0.2em] text-[#161716]/55 uppercase">
                    02 · Reference Level
                  </span>
                  <span className="telemetry text-sm text-[#C2593F]">
                    {attenuationDb === 0 ? '0.0 dB' : `${attenuationDb.toFixed(1)} dB`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-24}
                  max={0}
                  step={0.5}
                  value={attenuationDb}
                  onChange={(e) => setAttenuationDb(parseFloat(e.target.value))}
                  className="sonora-slider"
                  aria-label="Decibel reference attenuation"
                />
                <div className="mt-3 flex justify-between telemetry text-[9px] text-[#161716]/45 uppercase">
                  <span>-24 dB Whisper</span>
                  <span>-12 dB</span>
                  <span>0 dB Ref</span>
                </div>
              </div>

              <div className="p-6 md:p-8">
                <div className="flex items-center justify-between mb-4">
                  <span className="telemetry text-[10px] tracking-[0.2em] text-[#161716]/55 uppercase">
                    03 · Primary Acoustic Surface
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {MATERIALS.map((mat) => {
                    const active = mat.id === selectedMaterialId;
                    return (
                      <button
                        key={mat.id}
                        onClick={() => onSelectMaterial(mat.id)}
                        className={`border px-3 py-2 text-left telemetry text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                          active
                            ? 'border-[#3D5A4C] bg-[#3D5A4C] text-[#F4F3EF]'
                            : 'border-[#161716]/20 text-[#161716]/75 hover:border-[#161716]'
                        }`}
                      >
                        {mat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live RT60 Reverberation Decay Telemetry Graph */}
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                <div>
                  <p className="telemetry text-[10px] tracking-[0.2em] text-[#161716]/55 uppercase">
                    Estimated Reverberation Decay (RT60)
                  </p>
                  <p className="font-display text-4xl md:text-5xl text-[#161716] mt-1 leading-none">
                    {estimatedRt60.toFixed(2)}{' '}
                    <span className="telemetry text-base text-[#161716]/50">sec</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="telemetry text-[9.5px] tracking-[0.18em] text-[#161716]/50 uppercase">
                    Recommended System
                  </p>
                  <p className="telemetry text-xs text-[#3D5A4C] mt-0.5">
                    {roomPreset.recommendedMonoliths}
                  </p>
                </div>
              </div>

              <svg viewBox="0 0 420 144" className="w-full h-32 overflow-visible">
                {/* Gridlines */}
                {[20, 56, 92, 128].map((y, idx) => (
                  <g key={y}>
                    <line
                      x1="0"
                      y1={y}
                      x2="420"
                      y2={y}
                      stroke="rgba(22,23,22,0.12)"
                      strokeWidth="0.75"
                      strokeDasharray={idx === 3 ? undefined : '2 5'}
                    />
                    <text
                      x="0"
                      y={y - 4}
                      fill="rgba(22,23,22,0.38)"
                      fontSize="8"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {idx * -20} dB
                    </text>
                  </g>
                ))}

                {/* RT60 vertical datum line */}
                <line
                  x1={rt60X}
                  y1="14"
                  x2={rt60X}
                  y2="128"
                  stroke="#C2593F"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={Math.min(365, rt60X + 6)}
                  y="24"
                  fill="#C2593F"
                  fontSize="8.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  RT60 · {estimatedRt60.toFixed(2)}s
                </text>

                {/* Live Decay Envelope Curve */}
                <path
                  d={decayPath}
                  fill="none"
                  stroke="#161716"
                  strokeWidth="1.75"
                />
                <circle cx={rt60X} cy="127" r="3" fill="#C2593F" />

                {/* X-axis labels */}
                {['0.0s', '0.3s', '0.6s', '0.9s'].map((lbl, i) => (
                  <text
                    key={lbl}
                    x={(i / 3) * 412}
                    y="142"
                    fill="rgba(22,23,22,0.45)"
                    fontSize="8"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {lbl}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

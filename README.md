# SONORA ATELIER

Flagship architectural website for **Sonora Atelier** — bespoke acoustic sound rooms and hand-cast acoustic monoliths.

## Highlights

- **Opening Oscilloscope Preloader & Aperture Reveal** — Full-screen `#121312` anechoic chamber preloader featuring a live SVG waveform that flattens to a hairline at `100%` before opening via a circular camera-iris `clip-path`.
- **Oil-Damped Smooth Scroll** — `Lenis` (`lerp: 0.06`) synchronized with GSAP's ticker and `ScrollTrigger`.
- **Continuous Vertical Acoustic Wave Spine** — Scroll-modulated `1px` harmonic sine wave spanning the entire page.
- **Pinned 180vh Concentric Soundstage Hero** — Expanding concentric acoustic rings and 3D `perspective` parting `Instrument Serif` typography.
- **Pinned 250vh Anechoic Chamber** — Smooth `#EBE9E4` → `#121312` transition with a morphing SVG polar dispersion map scrubbing through `20 Hz`, `1 kHz`, and `20 kHz`.
- **Horizontal Bespoke Materials Reel** — Cast Bronze, Fluted American Walnut, Raw Travertine, and Honed Aluminum with scroll-velocity tilt (`gsap.quickTo`), magnetic cursor reticle (`INSPECT GRAIN`), and specimen absorption curve modal.
- **Room Calibration Studio & Commission Dossier** — Interactive rotary frequency potentiometer, room volume presets, live RT60 decay envelope graph, opt-in quiet Web Audio reference tone, and slide-over commission dossier drawer (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Footer Curtain Reveal** — Fixed `#121312` private consultation chamber uncovered beneath the lifting main canvas.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- GSAP (`@gsap/react` + `ScrollTrigger`)
- Lenis
- Framer Motion
- Lucide React

## Local Development

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run lint
npm run build
```

import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { PreloaderAperture } from './components/PreloaderAperture';
import { TopNav } from './components/TopNav';
import { AcousticWaveSpine } from './components/AcousticWaveSpine';
import { HeroSoundstage } from './components/HeroSoundstage';
import { AnechoicChamber } from './components/AnechoicChamber';
import { MaterialsReel } from './components/MaterialsReel';
import {
  CalibrationSection,
  type CalibrationState,
} from './components/CalibrationSection';
import { CommissionDrawer } from './components/CommissionDrawer';
import { ConsultationCurtain } from './components/ConsultationCurtain';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const curtainSpacerRef = useRef<HTMLDivElement>(null);

  const [apertureOpen, setApertureOpen] = useState(false);
  const [chamberDark, setChamberDark] = useState(false);
  const [curtainDark, setCurtainDark] = useState(false);
  const [selectedMaterialId, setSelectedMaterialId] = useState('walnut');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [calibrationSnapshot, setCalibrationSnapshot] = useState<CalibrationState>({
    freqHz: 1000,
    attenuationDb: -6,
    roomPresetId: 'sanctuary',
    materialId: 'walnut',
    estimatedRt60: 0.28,
  });

  // Sync weighted Lenis smooth scrolling with GSAP ticker & ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.06,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    // Lock scroll initially while aperture preloader is calibrating
    lenis.stop();

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      window.removeEventListener('load', onLoad);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Unlock Lenis cleanly once the aperture begins opening
  useEffect(() => {
    if (apertureOpen && lenisRef.current) {
      lenisRef.current.start();
    }
  }, [apertureOpen]);

  // Freeze Lenis smoothly while the slide-over dossier drawer is open
  useEffect(() => {
    if (!lenisRef.current || !apertureOpen) return;
    if (drawerOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [drawerOpen, apertureOpen]);

  // Refresh ScrollTrigger & toggle dark chrome when the footer acoustic baffle lifts
  useGSAP(() => {
    if (!curtainSpacerRef.current) return;
    ScrollTrigger.create({
      trigger: curtainSpacerRef.current,
      start: 'top 52%',
      end: 'bottom bottom',
      onEnter: () => setCurtainDark(true),
      onLeaveBack: () => setCurtainDark(false),
    });
  }, []);

  const handleApertureStart = useCallback(() => {
    setApertureOpen(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const handleNavigate = useCallback((selector: string) => {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el as HTMLElement, { duration: 1.4 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectMaterialForCommission = useCallback((materialId: string) => {
    setSelectedMaterialId(materialId);
    setCalibrationSnapshot((prev) => ({ ...prev, materialId }));
    const el = document.querySelector('#calibration');
    if (el && lenisRef.current) {
      lenisRef.current.scrollTo(el as HTMLElement, { duration: 1.3 });
    }
  }, []);

  const handleOpenDossier = useCallback(
    (snapshot?: CalibrationState) => {
      if (snapshot) setCalibrationSnapshot(snapshot);
      else setCalibrationSnapshot((prev) => ({ ...prev, materialId: selectedMaterialId }));
      setDrawerOpen(true);
    },
    [selectedMaterialId]
  );

  const isDarkSurface = chamberDark || curtainDark;

  return (
    <div className="relative w-full min-h-screen bg-[#121312] overflow-x-clip">
      {/* 1. Opening Anechoic Oscilloscope Preloader & Aperture Handshake */}
      <PreloaderAperture
        onApertureStart={handleApertureStart}
        onComplete={handlePreloaderComplete}
      />

      {/* Persistent Swiss Top Navigation */}
      <TopNav
        onOpenDossier={() => handleOpenDossier()}
        onNavigate={handleNavigate}
        isDarkSurface={isDarkSurface}
      />

      {/* 3. Continuous Start-to-End Scroll-Driven Vertical Harmonic Wave Spine */}
      <AcousticWaveSpine isDarkSurface={isDarkSurface} />

      {/* Main Lifting Architectural Baffle Canvas (z-10 covers fixed z-0 footer chamber until lifted) */}
      <main className="relative z-10 w-full bg-[#EBE9E4] border-b border-[#262826]">
        {/* 4. Hero — Pinned 180vh Concentric Soundstage */}
        <HeroSoundstage
          apertureOpen={apertureOpen}
          onExploreChamber={() => handleNavigate('#chamber')}
        />

        {/* 5. Section 2 — Pinned 250vh Anechoic Chamber Frequency Scrollytelling */}
        <AnechoicChamber onSurfaceChange={setChamberDark} />

        {/* 6. Section 3 — Horizontal Bespoke Materials & Finishes Reel */}
        <MaterialsReel
          onSelectForCommission={handleSelectMaterialForCommission}
        />

        {/* 7. Section 4 — Interactive Decibel & Room Calibration Studio */}
        <CalibrationSection
          selectedMaterialId={selectedMaterialId}
          onSelectMaterial={(id) => {
            setSelectedMaterialId(id);
            setCalibrationSnapshot((prev) => ({ ...prev, materialId: id }));
          }}
          onOpenDossier={handleOpenDossier}
        />
      </main>

      {/* Scroll reveal window uncovering the fixed #121312 Private Consultation Chamber */}
      <div
        ref={curtainSpacerRef}
        className="relative z-0 h-[100svh] w-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Dramatic Fixed Curtain Reveal Footer */}
      <ConsultationCurtain
        onOpenDossier={() => handleOpenDossier()}
        onReturnTop={() => {
          if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.6 });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Slide-Over Private Commission Dossier Drawer */}
      <CommissionDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        calibration={calibrationSnapshot}
      />
    </div>
  );
}

export default App;

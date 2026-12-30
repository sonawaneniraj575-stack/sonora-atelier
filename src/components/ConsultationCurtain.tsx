import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import chamberBafflesImg from '../assets/chamber-baffles.webp';
import { ATELIER_SALONS } from '../data/atelierData';

interface ConsultationCurtainProps {
  onOpenDossier: () => void;
  onReturnTop: () => void;
}

export const ConsultationCurtain: React.FC<ConsultationCurtainProps> = ({
  onOpenDossier,
  onReturnTop,
}) => {
  const [times, setTimes] = useState<string[]>(['--', '--', '--']);
  const tzLabels = ['CET', 'JST', 'CET'];

  useEffect(() => {
    const updateTimes = () => {
      const next = ATELIER_SALONS.map((s) => {
        try {
          return new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: s.tz,
          }).format(new Date());
        } catch {
          return '--:--';
        }
      });
      setTimes(next);
    };
    updateTimes();
    const id = window.setInterval(updateTimes, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer
      id="consultation"
      className="fixed bottom-0 left-0 right-0 z-0 min-h-[100svh] w-full bg-[#121312] text-[#F4F3EF] flex flex-col justify-between overflow-hidden"
    >
      {/* Velvet Carbon Acoustic Baffle Photography Backdrop */}
      <img
        src={chamberBafflesImg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 select-none"
        draggable={false}
      />
      {/* Subtle architectural vertical darkening vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#121312]/70 via-[#121312]/40 to-[#121312]/90"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-1 flex-col justify-between px-6 pl-12 pt-24 pb-10 md:px-10 md:pl-16 lg:px-12 lg:pl-20">
        {/* Top Invitation Strip */}
        <div className="flex items-center justify-between border-t border-[#F4F3EF]/16 pt-5">
          <span className="telemetry text-[10px] tracking-[0.26em] text-[#C2593F] uppercase">
            Private Consultation Chamber
          </span>
          <span className="telemetry text-[10px] tracking-[0.22em] text-[#F4F3EF]/50 uppercase hidden sm:inline">
            By Appointment Only · 12 Commissions / Year
          </span>
        </div>

        {/* Monumental Centerpiece Invitation */}
        <div className="my-auto py-10 flex flex-col items-start gap-8">
          <h2 className="font-display text-[clamp(3.1rem,8.4vw,8rem)] leading-[0.88] tracking-[-0.03em] text-[#F4F3EF] max-w-5xl">
            Enter the room where <span className="italic text-[#F4F3EF]/72">silence</span> has weight.
          </h2>

          <div className="flex flex-wrap items-center gap-5">
            <button
              onClick={onOpenDossier}
              className="group flex items-center gap-4 border border-[#F4F3EF] bg-[#F4F3EF] px-7 py-4 text-[#121312] transition-colors duration-300 hover:border-[#C2593F] hover:bg-[#C2593F] hover:text-[#F4F3EF] cursor-pointer"
            >
              <span className="telemetry text-[11px] font-medium tracking-[0.22em] uppercase">
                Schedule Private Listening
              </span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <a
              href="mailto:concierge@sonora-atelier.ch"
              className="telemetry border-b border-[#F4F3EF]/35 pb-1.5 text-[11px] tracking-[0.18em] text-[#F4F3EF]/80 uppercase transition-colors hover:border-[#C2593F] hover:text-[#C2593F]"
            >
              concierge@sonora-atelier.ch
            </a>
          </div>
        </div>

        {/* Bottom 3-Salon Directory & Colophon */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 border-t border-[#F4F3EF]/16 pt-6 sm:grid-cols-3">
            {ATELIER_SALONS.map((salon, i) => (
              <div key={salon.city} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-2xl text-[#F4F3EF]">{salon.city}</p>
                  <span className="telemetry text-[10px] tracking-[0.16em] text-[#3D5A4C]">
                    {times[i]} {tzLabels[i]}
                  </span>
                </div>
                <p className="text-xs text-[#F4F3EF]/65">{salon.role}</p>
                <p className="telemetry text-[9.5px] tracking-[0.14em] text-[#F4F3EF]/42 uppercase">
                  {salon.address}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F4F3EF]/14 pt-4 telemetry text-[9.5px] tracking-[0.2em] text-[#F4F3EF]/45 uppercase">
            <span>© 2026 Sonora Atelier SA</span>
            <span>Geneva · Kyoto · Milan</span>
            <button
              onClick={onReturnTop}
              className="hover:text-[#F4F3EF] transition-colors cursor-pointer uppercase"
            >
              ↑ Return to Axis 00°
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

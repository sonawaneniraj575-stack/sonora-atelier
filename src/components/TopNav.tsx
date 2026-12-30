import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface TopNavProps {
  onOpenDossier: () => void;
  onNavigate: (selector: string) => void;
  isDarkSurface: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({
  onOpenDossier,
  onNavigate,
  isDarkSurface,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const textClass = isDarkSurface ? 'text-[#F4F3EF]' : 'text-[#161716]';
  const mutedClass = isDarkSurface ? 'text-[#F4F3EF]/60' : 'text-[#161716]/55';
  const borderClass = isDarkSurface
    ? 'border-[#F4F3EF]/14 bg-[#121312]/80'
    : 'border-[#D6D3CB] bg-[#EBE9E4]/85';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-500 ${
        scrolled ? `border-b backdrop-blur-md ${borderClass}` : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between px-6 pl-12 md:px-10 md:pl-16 lg:px-12 lg:pl-20">
        {/* Wordmark */}
        <button
          onClick={() => onNavigate('#hero')}
          className={`flex items-baseline gap-3 text-left transition-colors duration-500 cursor-pointer ${textClass}`}
          aria-label="Sonora Atelier Home"
        >
          <span className="font-display text-xl tracking-[0.06em] uppercase leading-none">
            Sonora
          </span>
          <span className={`telemetry hidden text-[10px] tracking-[0.24em] uppercase sm:inline ${mutedClass}`}>
            Atelier
          </span>
        </button>

        {/* Minimal Swiss Nav Links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary Navigation">
          {[
            { label: '01 Soundstage', target: '#hero' },
            { label: '02 Chamber', target: '#chamber' },
            { label: '03 Materials', target: '#materials' },
            { label: '04 Calibration', target: '#calibration' },
          ].map((item) => (
            <button
              key={item.target}
              onClick={() => onNavigate(item.target)}
              className={`telemetry text-[11px] tracking-[0.16em] uppercase transition-colors duration-300 hover:text-[#C2593F] cursor-pointer ${mutedClass}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Sharp 0px Architectural Commission Action */}
        <button
          onClick={onOpenDossier}
          className={`group flex items-center gap-2 border px-4 py-2 text-[10px] font-medium tracking-[0.2em] uppercase transition-colors duration-300 cursor-pointer telemetry ${
            isDarkSurface
              ? 'border-[#F4F3EF]/30 text-[#F4F3EF] hover:border-[#C2593F] hover:bg-[#C2593F] hover:text-[#F4F3EF]'
              : 'border-[#161716] text-[#161716] hover:bg-[#161716] hover:text-[#EBE9E4]'
          }`}
        >
          <span>Dossier</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </header>
  );
};

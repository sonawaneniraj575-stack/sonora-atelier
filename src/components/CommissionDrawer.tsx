import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check, ArrowRight } from 'lucide-react';
import { MATERIALS, ROOM_PRESETS } from '../data/atelierData';
import type { CalibrationState } from './CalibrationSection';

interface CommissionDrawerProps {
  open: boolean;
  onClose: () => void;
  calibration: CalibrationState;
}

export const CommissionDrawer: React.FC<CommissionDrawerProps> = ({
  open,
  onClose,
  calibration,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const room = ROOM_PRESETS.find((r) => r.id === calibration.roomPresetId) ?? ROOM_PRESETS[1];
  const material = MATERIALS.find((m) => m.id === calibration.materialId) ?? MATERIALS[1];

  const freqLabel =
    calibration.freqHz >= 1000
      ? `${(calibration.freqHz / 1000).toFixed(calibration.freqHz % 1000 === 0 ? 0 : 1)} kHz`
      : `${calibration.freqHz} Hz`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Private Commission Dossier"
          data-lenis-prevent
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={resetAndClose}
            className="absolute inset-0 bg-[#121312]/68 backdrop-blur-xs"
          />

          {/* Slide-Over Architectural Dossier Panel (cubic-bezier(0.16, 1, 0.3, 1)) */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#D6D3CB] bg-[#EBE9E4] text-[#161716] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D6D3CB] px-6 py-5 md:px-10">
              <div>
                <p className="telemetry text-[9.5px] tracking-[0.24em] text-[#C2593F] uppercase">
                  Ref. SA—Dossier 2026
                </p>
                <h2 className="font-display text-2xl md:text-3xl leading-none mt-1">
                  Private Commission Dossier
                </h2>
              </div>
              <button
                onClick={resetAndClose}
                className="flex h-10 w-10 items-center justify-center border border-[#D6D3CB] text-[#161716] transition-colors hover:bg-[#161716] hover:text-[#EBE9E4] cursor-pointer"
                aria-label="Close commission dossier"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Attached Acoustic Telemetry Summary */}
            <div className="border-b border-[#D6D3CB] bg-[#DFDCD4]/55 px-6 py-5 md:px-10">
              <p className="telemetry text-[9.5px] tracking-[0.2em] text-[#161716]/55 uppercase mb-3">
                Attached Calibration Specification
              </p>
              <div className="grid grid-cols-2 gap-y-3 gap-x-6">
                <div>
                  <span className="telemetry text-[9px] uppercase text-[#161716]/45 block">
                    Room Volume
                  </span>
                  <span className="telemetry text-xs text-[#161716]">
                    {room.label} ({room.volumeM3} m³)
                  </span>
                </div>
                <div>
                  <span className="telemetry text-[9px] uppercase text-[#161716]/45 block">
                    Surface Finish
                  </span>
                  <span className="telemetry text-xs text-[#3D5A4C]">
                    {material.name}
                  </span>
                </div>
                <div>
                  <span className="telemetry text-[9px] uppercase text-[#161716]/45 block">
                    Reference Band
                  </span>
                  <span className="telemetry text-xs text-[#161716]">
                    {freqLabel} @ {calibration.attenuationDb.toFixed(1)} dB
                  </span>
                </div>
                <div>
                  <span className="telemetry text-[9px] uppercase text-[#161716]/45 block">
                    Target RT60 Decay
                  </span>
                  <span className="telemetry text-xs text-[#C2593F]">
                    {calibration.estimatedRt60.toFixed(2)} sec
                  </span>
                </div>
              </div>
            </div>

            {/* Inquiry Form / Confirmation */}
            <div className="flex flex-1 flex-col justify-between px-6 py-8 md:px-10">
              {submitted ? (
                <div className="my-auto space-y-6 py-10">
                  <div className="flex h-12 w-12 items-center justify-center border border-[#3D5A4C] bg-[#3D5A4C] text-[#F4F3EF]">
                    <Check className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <p className="telemetry text-[10px] tracking-[0.22em] text-[#3D5A4C] uppercase">
                      Dossier Registered
                    </p>
                    <h3 className="font-display text-4xl leading-[0.96]">
                      Our senior acoustic architect will respond within 48 hours.
                    </h3>
                    <p className="text-sm text-[#161716]/68 leading-relaxed pt-2">
                      A numbered linen sample folio featuring {material.name} and architectural plinth drawings for {city || 'your residence'} is queued for dispatch from Geneva.
                    </p>
                  </div>
                  <button
                    onClick={resetAndClose}
                    className="border border-[#161716] px-6 py-3 telemetry text-[10px] tracking-[0.22em] uppercase hover:bg-[#161716] hover:text-[#EBE9E4] transition-colors cursor-pointer"
                  >
                    Return to Atelier
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between gap-8">
                  <div className="space-y-6">
                    <p className="text-xs leading-relaxed text-[#161716]/65">
                      Each commission begins with an on-site laser reverberation survey and physical mineral sample delivery. Only twelve rooms are cast per year.
                    </p>

                    <div className="space-y-5">
                      <label className="block">
                        <span className="telemetry text-[9.5px] tracking-[0.2em] text-[#161716]/55 uppercase">
                          Client / Architect Name
                        </span>
                        <input
                          required
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Henrik Lindqvist"
                          className="mt-2 w-full border-b border-[#161716]/30 bg-transparent pb-2.5 text-sm text-[#161716] placeholder:text-[#161716]/30 focus:border-[#C2593F] focus:outline-none transition-colors"
                        />
                      </label>

                      <label className="block">
                        <span className="telemetry text-[9.5px] tracking-[0.2em] text-[#161716]/55 uppercase">
                          Private Correspondence Email
                        </span>
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="studio@residence.ch"
                          className="mt-2 w-full border-b border-[#161716]/30 bg-transparent pb-2.5 text-sm text-[#161716] placeholder:text-[#161716]/30 focus:border-[#C2593F] focus:outline-none transition-colors"
                        />
                      </label>

                      <label className="block">
                        <span className="telemetry text-[9.5px] tracking-[0.2em] text-[#161716]/55 uppercase">
                          Project City / Country
                        </span>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Zurich, Switzerland"
                          className="mt-2 w-full border-b border-[#161716]/30 bg-transparent pb-2.5 text-sm text-[#161716] placeholder:text-[#161716]/30 focus:border-[#C2593F] focus:outline-none transition-colors"
                        />
                      </label>

                      <label className="block">
                        <span className="telemetry text-[9.5px] tracking-[0.2em] text-[#161716]/55 uppercase">
                          Architectural Context
                        </span>
                        <textarea
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Ceiling structure, floor substrate, target completion season..."
                          className="mt-2 w-full resize-none border-b border-[#161716]/30 bg-transparent pb-2.5 text-sm text-[#161716] placeholder:text-[#161716]/30 focus:border-[#C2593F] focus:outline-none transition-colors"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#D6D3CB]">
                    <button
                      type="submit"
                      className="group flex w-full items-center justify-between border border-[#161716] bg-[#161716] px-5 py-4 text-[#EBE9E4] transition-colors hover:bg-[#3D5A4C] hover:border-[#3D5A4C] cursor-pointer"
                    >
                      <span className="telemetry text-[10px] tracking-[0.24em] uppercase">
                        Request Private Consultation
                      </span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                    <p className="telemetry text-[9px] tracking-[0.14em] text-[#161716]/45 uppercase text-center">
                      Strictly confidential · Zero automated mailing lists
                    </p>
                  </div>
                </form>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

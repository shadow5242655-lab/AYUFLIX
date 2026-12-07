'use client';

import { ShieldCheck, Lock, X } from 'lucide-react';

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 flex-shrink-0 items-center rounded-full transition-colors duration-200 ${
        checked ? 'bg-emerald-500' : 'bg-gray-700'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function PlayerSettingsOverlay({
  isOpen,
  onClose,
  adShield,
  setAdShield,
  strictMode,
  setStrictMode,
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Player settings"
      className="absolute inset-x-1.5 bottom-1.5 z-30 mx-auto max-h-[calc(100%-0.75rem)] max-w-sm sm:inset-x-4 sm:bottom-4"
    >
      <div className="max-h-full overflow-y-auto rounded-2xl border border-gray-700 bg-gray-900/95 p-2.5 shadow-2xl backdrop-blur-md sm:p-3">
        {/* Header */}
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 sm:text-xs">
            Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="-m-1 rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-800 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          {/* Ad Shield */}
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-2">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white">
              <ShieldCheck size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-tight text-white">Ad Shield</p>
              <p className="text-[10px] leading-tight text-gray-400">
                {adShield ? 'Active · blocking popups' : 'Off · popups are allowed'}
              </p>
            </div>
            <Toggle checked={adShield} onChange={setAdShield} label="Ad Shield" />
          </div>

          {/* Strict mode */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-800 bg-gray-800/40 p-2">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-800 text-gray-300">
              <Lock size={15} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-tight text-white">Strict mode</p>
              <p className="text-[10px] leading-tight text-gray-400">
                On by default — sandboxes the frame to block popups. Turn off only if a server
                won&apos;t play.
              </p>
            </div>
            <Toggle checked={strictMode} onChange={setStrictMode} label="Strict mode" />
          </div>
        </div>
      </div>
    </div>
  );
}

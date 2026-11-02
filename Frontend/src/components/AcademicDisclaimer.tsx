import React from 'react';
import { Info } from 'lucide-react';

export const AcademicDisclaimer: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-100/80 px-3 py-1.5 rounded border border-slate-200">
        <Info className="w-3.5 h-3.5 text-teal-700 shrink-0" />
        <span>
          <strong>Prototipo académico:</strong> Todos los datos son ficticios y se utilizan exclusivamente para demostración (UNAD Yarumal).
        </span>
      </div>
    );
  }

  return (
    <aside
      aria-label="Aviso académico"
      className="bg-slate-100/90 border border-slate-200 px-4 py-2.5 rounded-md text-xs text-slate-600 flex items-start sm:items-center justify-between gap-3 shadow-xs"
    >
      <div className="flex items-center gap-2.5">
        <div className="p-1 rounded bg-teal-50 text-teal-800 shrink-0">
          <Info className="w-4 h-4" />
        </div>
        <div>
          <span className="font-semibold text-slate-800">Prototipo académico.</span>{' '}
          <span>
            Todos los datos son ficticios y se utilizan exclusivamente para demostración. Proyecto de Grado - Ingeniería de Sistemas UNAD (Contexto Pymes, Yarumal, Antioquia).
          </span>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-500 font-mono shrink-0">
        <span>Fase: Prototipo preliminar</span>
        <span>·</span>
        <span>Sin persistencia remota</span>
      </div>
    </aside>
  );
};

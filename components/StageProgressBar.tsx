import React from 'react';
import { Etapa } from '@/lib/types';

interface StageProgressBarProps {
  etapas: Etapa[];
}

export const StageProgressBar: React.FC<StageProgressBarProps> = ({ etapas }) => {
  const total = etapas.length;
  const pagadas = etapas.filter((e) => e.estado === 'pagada').length;

  return (
    <div className="flex flex-col gap-gutter-xs w-full">
      <div 
        className="grid gap-gutter-xs" 
        style={{ gridTemplateColumns: `repeat(${total || 1}, minmax(0, 1fr))` }}
        aria-label={`Progreso: ${pagadas} de ${total} ${total === 1 ? 'etapa pagada' : 'etapas pagadas'}`}
      >
        {etapas.map((e, idx) => {
          let bgClass = 'bg-surface-container-high';
          if (e.estado === 'pagada') bgClass = 'bg-success';
          else if (e.estado === 'en_revision') bgClass = 'bg-warning';
          else if (e.estado === 'en_chamba') bgClass = 'bg-secondary';
          else if (e.estado === 'cambios_solicitados') bgClass = 'bg-error';

          return (
            <span 
              key={e.id || idx} 
              className={`h-2 rounded-full ${bgClass} transition-colors duration-300`} 
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
        <span className="font-label text-label-md text-on-surface-variant tabular-nums">
          {pagadas} de {total} {total === 1 ? 'pagada' : 'pagadas'}
        </span>
      </div>
    </div>
  );
};

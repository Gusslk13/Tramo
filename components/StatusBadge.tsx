import React from 'react';
import { EstadoEtapa } from '@/lib/types';

interface StatusBadgeProps {
  status: EstadoEtapa | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  switch (status) {
    case 'en_revision':
      return (
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container">
          <span className="material-symbols-outlined text-[15px]">visibility</span>
          <span className="font-label text-label-sm">Entregada – en revisión</span>
        </span>
      );
    case 'en_chamba':
      return (
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container">
          <span className="material-symbols-outlined text-[15px]">construction</span>
          <span className="font-label text-label-sm">En chamba</span>
        </span>
      );
    case 'pagada':
      return (
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container">
          <span className="material-symbols-outlined text-[15px]">check_circle</span>
          <span className="font-label text-label-sm">Pagada CoDi</span>
        </span>
      );
    case 'cambios_solicitados':
      return (
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container">
          <span className="material-symbols-outlined text-[15px]">build_circle</span>
          <span className="font-label text-label-sm">Ajustes solicitados</span>
        </span>
      );
    case 'pendiente':
    default:
      return (
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-surface-container-high text-on-surface-variant">
          <span className="material-symbols-outlined text-[15px]">schedule</span>
          <span className="font-label text-label-sm">Por iniciar</span>
        </span>
      );
  }
};

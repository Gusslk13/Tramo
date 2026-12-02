'use client';

import { forwardRef, useId } from 'react';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from './cn';

interface CampoBase {
  etiqueta: string;
  ayuda?: string;
  error?: string;
  /** Texto fijo antes del valor, p. ej. "$". */
  prefijo?: ReactNode;
}

const cajaBase =
  'w-full rounded-lg border bg-paper px-4 text-body-md text-ink placeholder:text-ink-faint ' +
  'transition-[border-color,box-shadow] duration-state-change ease-state-change ' +
  'hover:border-line-strong focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15 ' +
  'disabled:bg-canvas disabled:text-ink-faint disabled:cursor-not-allowed';

function Envoltura({
  id,
  etiqueta,
  ayuda,
  error,
  children,
}: CampoBase & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label-lg text-ink">
        {etiqueta}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-body-sm text-estado-cancelado">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-none" strokeWidth={1.75} aria-hidden />
          {error}
        </p>
      ) : ayuda ? (
        <p id={`${id}-ayuda`} className="text-body-sm text-ink-soft">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}

export const TextField = forwardRef<
  HTMLInputElement,
  CampoBase & Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'>
>(function TextField({ etiqueta, ayuda, error, prefijo, className, id: idProp, ...resto }, ref) {
  const auto = useId();
  const id = idProp ?? auto;
  const descrito = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
  return (
    <Envoltura id={id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
      <div className="relative">
        {prefijo ? (
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-body-md text-ink-soft">
            {prefijo}
          </span>
        ) : null}
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={descrito}
          className={cn(
            cajaBase,
            'min-h-[48px]',
            prefijo ? 'pl-9' : '',
            error ? 'border-estado-cancelado' : 'border-line',
            className,
          )}
          {...resto}
        />
      </div>
    </Envoltura>
  );
});

export const TextArea = forwardRef<
  HTMLTextAreaElement,
  CampoBase & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextArea({ etiqueta, ayuda, error, prefijo: _p, className, id: idProp, rows = 4, ...resto }, ref) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Envoltura id={id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined}
        className={cn(cajaBase, 'py-3', error ? 'border-estado-cancelado' : 'border-line', className)}
        {...resto}
      />
    </Envoltura>
  );
});

export const SelectField = forwardRef<
  HTMLSelectElement,
  CampoBase & SelectHTMLAttributes<HTMLSelectElement>
>(function SelectField({ etiqueta, ayuda, error, prefijo: _p, className, id: idProp, children, ...resto }, ref) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Envoltura id={id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
      <select
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined}
        className={cn(cajaBase, 'min-h-[48px] bg-paper', error ? 'border-estado-cancelado' : 'border-line', className)}
        {...resto}
      >
        {children}
      </select>
    </Envoltura>
  );
});

import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** Eleva la tarjeta al pasar el cursor; úsalo solo si es clicable. */
  interactiva?: boolean;
  children: ReactNode;
}

/** Contenedor base: borde fino, sombra suave, esquinas amplias. */
export function Card({ as: Tag = 'div', interactiva, className, children, ...resto }: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-2xl border border-line bg-paper shadow-suave',
        interactiva &&
          'transition-[transform,box-shadow] duration-state-change ease-state-change hover:-translate-y-0.5 hover:shadow-elevada',
        className,
      )}
      {...resto}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('px-5 pt-5 sm:px-6 sm:pt-6', className)}>{children}</div>;
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('px-5 py-4 sm:px-6', className)}>{children}</div>;
}

export function CardFooter({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('flex items-center gap-3 border-t border-line px-5 py-4 sm:px-6', className)}>
      {children}
    </div>
  );
}

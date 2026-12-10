import { Skeleton } from '@/components/ui';

export default function Cargando() {
  return (
    <div className="mx-auto grid w-full max-w-lg gap-4 px-4 py-5" role="status" aria-label="Cargando">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-36 w-full" />
    </div>
  );
}

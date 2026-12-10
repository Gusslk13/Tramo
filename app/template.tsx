/** Se vuelve a montar en cada navegación: en modo app da la transición entre pantallas. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="pantalla flex min-w-0 flex-1 flex-col">{children}</div>;
}

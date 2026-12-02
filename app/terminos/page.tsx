import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalLayout } from '@/components/legal/LegalLayout';

export const metadata: Metadata = { title: 'Términos y condiciones · Tramo' };

export default function TerminosPage() {
  return (
    <LegalLayout titulo="Términos y condiciones" actualizado="2 de diciembre de 2026">
      <section className="grid gap-3">
        <h2>Qué es Tramo</h2>
        <p>
          Tramo es una plataforma que conecta a personas que necesitan un trabajo con especialistas de oficios. Tramo no
          hace los trabajos ni emplea a los especialistas: el trato es entre quien contrata y quien hace el trabajo.
        </p>
      </section>

      <section className="grid gap-3">
        <h2>Cómo se paga</h2>
        <ul>
          <li>Los trabajos grandes se dividen en etapas. Cada etapa se paga por CoDi cuando quien contrata aprueba el avance.</li>
          <li>El pago llega directo a la cuenta del especialista. Tramo no guarda el dinero.</li>
          <li>Tramo no cobra comisión por los pagos hechos con CoDi.</li>
          <li>Un pago se considera hecho cuando Pey lo confirma, no antes.</li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2>Qué hace cada quien</h2>
        <ul>
          <li>
            <strong>El especialista</strong> da cotizaciones claras, hace el trabajo acordado, sube fotos de cada avance y
            los tickets de los materiales.
          </li>
          <li>
            <strong>Quien contrata</strong> revisa cada avance y paga la etapa cuando está conforme. Si algo no quedó bien,
            lo dice por el chat antes de pagar.
          </li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2>Garantía y reseñas</h2>
        <ul>
          <li>La garantía la ofrece cada especialista por escrito en su perfil. Tramo no da garantía sobre los trabajos.</li>
          <li>Solo pueden dejar reseña quienes pagaron su pedido con CoDi.</li>
          <li>Los perfiles, precios y reseñas marcados con “Datos de demostración” son de ejemplo y no corresponden a personas reales.</li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2>Lo que no puedes hacer</h2>
        <ul>
          <li>Dar datos falsos o hacerte pasar por otra persona.</li>
          <li>Publicar reseñas de trabajos que no se hicieron.</li>
          <li>Usar la plataforma para cobros que no corresponden a un trabajo real.</li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2>Cambios y dudas</h2>
        <p>
          Podemos actualizar estos términos y te avisaremos en la plataforma. Para saber cómo tratamos tus datos, lee el{' '}
          <Link href="/privacidad" className="text-cobalt underline underline-offset-2">aviso de privacidad</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}

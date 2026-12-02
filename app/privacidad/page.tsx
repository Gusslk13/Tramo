import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalLayout } from '@/components/legal/LegalLayout';

export const metadata: Metadata = { title: 'Aviso de privacidad · Tramo' };

export default function PrivacidadPage() {
  return (
    <LegalLayout titulo="Aviso de privacidad" actualizado="2 de diciembre de 2026">
      <section className="grid gap-3">
        <h2>Quién usa tus datos</h2>
        <p>
          El equipo de Tramo es responsable de los datos personales que das en esta plataforma. La razón social y el
          domicilio del responsable se definirán antes del lanzamiento.
        </p>
      </section>

      <section className="grid gap-3">
        <h2>Qué datos pedimos</h2>
        <ul>
          <li>
            <strong>Si contratas:</strong> tu nombre, tu teléfono y la colonia donde necesitas el trabajo.
          </li>
          <li>
            <strong>Si ofreces servicios:</strong> el nombre de tu negocio, tu oficio, tu zona, tu preparación, y los
            datos de la cuenta donde recibes pagos (nombre del titular y CLABE).
          </li>
          <li>
            <strong>Durante un pedido:</strong> los mensajes del chat, las fotos de los avances, los tickets de
            materiales y los pagos que se hacen por CoDi.
          </li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2>Para qué los usamos</h2>
        <ul>
          <li>Conectarte con especialistas y mostrar su perfil.</li>
          <li>Registrar cotizaciones, avances y pagos de cada pedido.</li>
          <li>Pedir el cobro por CoDi y confirmar que llegó.</li>
          <li>Avisarte de cambios en tu pedido.</li>
        </ul>
        <p>No usamos tus datos para publicidad de terceros ni los vendemos.</p>
      </section>

      <section className="grid gap-3">
        <h2>Con quién los compartimos</h2>
        <ul>
          <li>
            <strong>Pey</strong>, el proveedor que procesa los cobros CoDi, recibe lo necesario para generar y confirmar
            cada pago.
          </li>
          <li>
            <strong>El especialista o el cliente</strong> de tu pedido ve tu nombre, y el teléfono solo cuando es
            necesario para coordinar el trabajo.
          </li>
          <li>Autoridades, cuando una ley lo exija.</li>
        </ul>
        <p>Tu CLABE y tu teléfono no se muestran en las páginas públicas de cotizaciones y pedidos.</p>
      </section>

      <section className="grid gap-3">
        <h2>Tu dinero</h2>
        <p>
          Tramo no guarda ni administra tu dinero. Los pagos por CoDi llegan directo a la cuenta de quien hace el
          trabajo, y Tramo no cobra comisión por ellos.
        </p>
      </section>

      <section className="grid gap-3">
        <h2>Tus derechos</h2>
        <p>
          Puedes acceder a tus datos, corregirlos, cancelarlos u oponerte a que los usemos (derechos ARCO). También puedes
          retirar tu consentimiento. El medio de contacto para pedirlo se publicará aquí antes del lanzamiento.
        </p>
      </section>

      <section className="grid gap-3">
        <h2>Cambios a este aviso</h2>
        <p>
          Si cambiamos este aviso, te lo diremos en la plataforma con la nueva fecha de actualización. Mientras tanto
          puedes leer los <Link href="/terminos" className="text-cobalt underline underline-offset-2">términos y condiciones</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}

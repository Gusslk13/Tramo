'use client';

import React, { useState } from 'react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Tramo guarda mi dinero?',
    answer: 'No. El pago va directo de la cuenta del cliente a la del especialista por CoDi.',
  },
  {
    question: '¿Cuánto cuesta cobrar?',
    answer: 'CoDi no cobra comisión por el pago.',
  },
  {
    question: '¿El cliente necesita descargar algo?',
    answer: 'No, solo abre el link desde su celular y paga desde la app de su banco.',
  },
  {
    question: '¿Qué pasa si el cliente no está de acuerdo con un avance?',
    answer:
      'Puede pedir cambios con un comentario y una foto; el especialista corrige y vuelve a enviar.',
  },
  {
    question: '¿Tramo garantiza que me paguen?',
    answer:
      'No. Tramo deja registro de lo acordado y facilita el cobro, pero no obliga a ninguna de las partes a pagar.',
  },
];

export const FaqAccordion: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="flex flex-col gap-3">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className={`bg-surface-container border rounded-lg transition-colors ${
              isOpen ? 'border-secondary' : 'border-outline-variant'
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
            >
              <span className="font-title text-title-md text-secondary font-bold">
                {item.question}
              </span>
              <span
                className={`material-symbols-outlined text-primary transition-transform duration-200 shrink-0 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-4 font-body text-body-md text-on-surface-variant leading-relaxed border-t border-outline-variant/50 pt-3">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

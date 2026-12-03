'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: '¿Cómo encuentro a un especialista?',
    answer: 'En “Busco un especialista” filtras por oficio y zona, ves sus trabajos y precios aproximados, y le pides cotización.',
  },
  {
    question: '¿Tramo guarda mi dinero?',
    answer: 'No. El pago va directo de la cuenta del cliente a la del especialista por CoDi.',
  },
  { question: '¿Cuánto cuesta pagar o cobrar?', answer: 'CoDi no cobra comisión por el pago.' },
  {
    question: '¿El cliente necesita descargar algo?',
    answer: 'No. Abre Tramo o el enlace del especialista en su celular y paga desde la app de su banco.',
  },
  {
    question: '¿Qué pasa si no estoy de acuerdo con un avance?',
    answer: 'Puedes pedir cambios antes de pagarlo; el especialista corrige y vuelve a mandar fotos.',
  },
  {
    question: '¿Tramo garantiza el trabajo o el pago?',
    answer: 'No. Tramo deja registro de lo acordado y facilita el cobro, pero no obliga a ninguna de las partes.',
  },
];

export const FaqAccordion: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="border-t border-ink">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="border-b border-line">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex min-h-[64px] w-full items-center justify-between gap-4 py-4 text-left text-[18px] font-semibold text-ink hover:text-cobalt"
              >
                {item.question}
                <Plus
                  className={`h-5 w-5 flex-none text-cobalt transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}
                  aria-hidden
                />
              </button>
            </h3>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="max-w-[60ch] pb-5 text-body-lg text-ink-soft">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

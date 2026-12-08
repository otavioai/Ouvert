import type { Locale } from "@/content/i18n";
import type { CaseStudy } from "@/content/types";

/**
 * Um caso, anonimizado. Sem nome de cliente.
 * Situação limitada ao que foi confirmado: sell-side de uma vinícola.
 * Número, prazo, resultado e o que foi feito no detalhe seguem [PENDENTE].
 */
const pt: readonly CaseStudy[] = [
  {
    id: "vinicola-sell-side",
    title: "Preparação sell-side de uma vinícola",
    classification: "Sell-side · vinícola · anonimizado",
    fields: [
      {
        label: "Cliente",
        value: "Não publicado. O caso sai sem nome.",
      },
      {
        label: "Situação",
        value:
          "Preparação do lado vendedor de uma vinícola para um processo de venda.",
      },
      {
        label: "O que foi feito",
        value: "[PENDENTE]",
        pending: true,
      },
      {
        label: "Resultado",
        value: "[PENDENTE]",
        pending: true,
      },
      {
        label: "Prazo",
        value: "[PENDENTE]",
        pending: true,
      },
      {
        label: "Depoimento",
        value: "Não há.",
      },
      {
        label: "PDF",
        value: "Não há arquivo para baixar.",
      },
    ],
  },
];

export const cases: Record<Locale, readonly CaseStudy[]> = { pt };

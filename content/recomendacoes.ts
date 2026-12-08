import type { Locale } from "@/content/i18n";

export type Recommendation = {
  name: string;
  url: string;
  quote: string;
};

/** Textos publicados no perfil, copiados sem corte de sentido. */
const pt: readonly Recommendation[] = [
  {
    name: "Maria Alessandra de Oliveira Sakihara",
    url: "https://www.linkedin.com/in/alessandra-sakihara",
    quote:
      "Tive a oportunidade de trabalhar com o Otavio em duas fases: inicialmente como sua gestora e, posteriormente, como colega de equipe. Em ambas as experiências, ele se destacou como um profissional altamente comprometido, analítico e colaborativo. Sempre com foco em resultados e na geração de valor para o negócio, sua visão estratégica é acompanhada de uma postura ética, senso crítico e excelente relacionamento interpessoal, o que o torna um ponto de equilíbrio em qualquer equipe. É alguém em quem confio profissionalmente e que contribui de forma consistente para a evolução dos projetos e das pessoas ao seu redor.",
  },
  {
    name: "Fábio Maierá",
    url: "https://www.linkedin.com/in/fábio-maierá-a7a828b",
    quote:
      "I had the privilege of working with Luis Otavio, a highly committed and skilled professional. It was a great experience for me work with him.",
  },
];

export const recommendations: Record<Locale, readonly Recommendation[]> = { pt };

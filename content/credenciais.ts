import type { Locale } from "@/content/i18n";
import type { Credential } from "@/content/types";

const pt: readonly Credential[] = [
  {
    id: "dd",
    value: "17",
    label: "due diligences",
    detail:
      "Due diligences externas, acompanhadas como diretor de Risco e Compliance.",
  },
  {
    id: "panamby",
    value: "Panamby",
    label: "transformação regulatória",
    detail:
      "Diretor de Risco e Compliance na Panamby Capital, gestora sob CVM e Anbima, com contábil, fiscal, jurídico e TI sob a gestão. O instrumento de controle foi montado onde ainda não havia estrutura para quem ia conferir.",
  },
  {
    id: "votorantim",
    value: "Votorantim",
    label: "planejamento estratégico",
    detail: "Criação da unidade de planejamento estratégico.",
  },
  {
    id: "safra",
    value: "R$ 1,5 bi",
    label: "exposição trabalhista",
    detail: "Controles no Safra sobre essa exposição.",
  },
];

export const credentials: Record<Locale, readonly Credential[]> = { pt };

export const credentialNotes: Record<
  Locale,
  {
    vertical: string;
    units: string;
    formation: string;
    languages: string;
    profile: string;
    automation: string;
  }
> = {
  pt: {
    vertical:
      "Experiência em alimentos e bebidas, com ligação à Serra Gaúcha.",
    units:
      "Cerca de cinco unidades de negócio no histórico de construção de finanças, risco e governança.",
    formation: "Formação: UFRGS.",
    languages:
      "Português nativo. Inglês em nível profissional pleno. Espanhol em nível profissional.",
    profile:
      "A linha pública do LinkedIn: CFO fracionado. Ex-CFO, COO e CRO de gestora.",
    automation:
      "Automação de processos: mais de 20 anos antes da IA.",
  },
};

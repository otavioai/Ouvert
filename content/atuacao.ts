import type { Locale } from "@/content/i18n";
import type { Offer } from "@/content/types";

/**
 * Preços só onde a copy de setembro já os publicou.
 * AI Driven Strategies não tem faixa confirmada: price e term ficam null.
 */
const pt: readonly Offer[] = [
  {
    id: "ai-driven-strategies",
    lead: true,
    eyebrow: "Oferta que conduz",
    title: "AI Driven Strategies",
    summary:
      "Entrada na IA com baixo investimento. Antes de gastar, a empresa sabe como, quanto e onde a IA gera resultado — e onde ainda não vale a pena. O desenho conversa com o planejamento comercial e de resultados: consolidação, rastreamento, controle, dashboards e decisão, num fluxo contínuo.",
    forWho:
      "Para quem quer entrar na IA sem investir antes de saber o retorno.",
    price: null,
    term: null,
    includes: [
      "Onde a IA gera resultado",
      "Como, quanto e onde investir",
      "Consolidação, rastreamento e controle",
      "Dashboards e tomada de decisão",
      "Fluxo contínuo para otimizar o resultado",
    ],
  },
  {
    id: "sala-de-exame",
    lead: false,
    eyebrow: "Preparação para M&A",
    title: "Sala de exame",
    summary:
      "Para quem vai a Fusão ou Aquisição, entrada de sócio ou investidor, sucessão ou primeira auditoria.",
    forWho:
      "Comprador, sócio, investidor, sucessão ou auditoria à vista.",
    price: "R$ 35.000 a 60.000",
    term: "4 a 8 semanas",
    includes: [
      "Levantamento do que reprova",
      "Reconstrução auditável dos números",
      "Data room organizado",
      "Ensaio das perguntas do comprador",
    ],
  },
  {
    id: "diagnostico",
    lead: false,
    eyebrow: "Diagnóstico",
    title: "Diagnóstico financeiro",
    summary:
      "Orçamento e raio-X: receita, custo, caixa e cenário em condição de serem lidos por um terceiro.",
    forWho: "Quem precisa fechar um orçamento ou de um diagnóstico antes de decidir.",
    price: "R$ 12.000 a 18.000",
    term: "15 dias",
    note: "Raio-X para vinícolas: R$ 4.500 a 6.000, na mesma lógica e no mesmo prazo.",
    includes: [
      "Receita por linha",
      "Custos por driver",
      "Caixa mês a mês",
      "Três cenários",
      "Painel e apresentação aos sócios",
    ],
  },
  {
    id: "dossie-banco",
    lead: false,
    eyebrow: "Finanças",
    title: "Dossiê para o banco",
    summary:
      "Para quem precisa alavancar o negócio, renovar limite, buscar capital de giro ou responder a covenant.",
    forWho: "Quem senta com o banco e precisa do material no formato do comitê.",
    price: "R$ 12.000 a 18.000",
    term: "15 dias",
    includes: [
      "Projeções no formato de comitê",
      "Análise de endividamento",
      "Roteiro de negociação",
    ],
  },
  {
    id: "cfo-vinicola",
    lead: false,
    eyebrow: "Finanças · vinícolas",
    title: "Acompanhamento mensal",
    summary:
      "Finanças de vinícola em condição de exame, mês a mês.",
    forWho: "Vinícolas que precisam de acompanhamento contínuo, não de um projeto único.",
    price: "R$ 4.500 a 6.500 / mês",
    term: "Mensal",
    includes: ["Finanças em condição de exame, mês a mês"],
  },
];

export const offers: Record<Locale, readonly Offer[]> = { pt };

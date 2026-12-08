import type { Locale } from "@/content/i18n";

export type Practice = {
  id: string;
  index: string;
  title: string;
  text: string;
};

export type Sector = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  text: string;
  points: readonly string[];
};

const practicesPt: readonly Practice[] = [
  {
    id: "antes",
    index: "01",
    title: "Antes do gasto",
    text: "Mostrar como, quanto e onde a IA gera resultado. O investimento fica baixo até essa conta existir.",
  },
  {
    id: "comercial",
    index: "02",
    title: "Comercial e resultado",
    text: "O plano conversa com receita, margem e caixa. A ferramenta não entra solta da decisão.",
  },
  {
    id: "fluxo",
    index: "03",
    title: "Fluxo contínuo",
    text: "Consolidação, rastreamento, controle, dashboards e decisão. O ciclo se repete para otimizar o resultado.",
  },
];

const sectorsPt: readonly Sector[] = [
  {
    id: "agro",
    title: "Agro",
    image: "/visuals/sector-agro.jpg",
    imageAlt: "Campo ao amanhecer, em luz baixa.",
    text: "Safra, custo e caixa. A IA entra onde muda o número, não onde só ilustra o campo.",
    points: ["Cenário de safra", "Custo por driver", "Caixa antes de automatizar"],
  },
  {
    id: "tech",
    title: "Tech",
    image: "/visuals/sector-tech.jpg",
    imageAlt: "Sala de dados em luz fria.",
    text: "Onde um modelo muda prazo, custo ou decisão — e onde ainda é só gasto.",
    points: ["Consolidação", "Rastreamento", "Dashboard antes de escalar"],
  },
  {
    id: "financas",
    title: "Finanças",
    image: "/visuals/sector-finance.jpg",
    imageAlt: "Sala de mercado vazia, à noite.",
    text: "Consolidação, controle e a decisão que um terceiro ainda vai examinar.",
    points: ["O que entra no exame", "Controle contínuo", "Decisão com lastro"],
  },
  {
    id: "auto",
    title: "Auto",
    image: "/visuals/sector-auto.jpg",
    imageAlt: "Linha de montagem sem marca, à noite.",
    text: "Ciclo, custo e a promessa do produto. A IA entra na operação, não no discurso.",
    points: ["Custo do ciclo", "O que o número sustenta", "Onde ainda não investir"],
  },
  {
    id: "alimentos",
    title: "Alimentos e bebidas",
    image: "/photos/vineyard.jpg",
    imageAlt: "Vinhedo, luz de fim de tarde.",
    text: "Vertical com experiência real e ligação à Serra Gaúcha. O caso publicado segue sem nome.",
    points: ["Margem por linha", "Exame de venda", "Sem nome de cliente"],
  },
];

export const practices: Record<Locale, readonly Practice[]> = { pt: practicesPt };
export const sectors: Record<Locale, readonly Sector[]> = { pt: sectorsPt };

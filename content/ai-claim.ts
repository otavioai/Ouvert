/**
 * PENDENTE DE CONFIRMAÇÃO — Otávio Berti.
 *
 * A palavra abaixo ainda não foi confirmada. A copy pública não a usa:
 * a oferta descreve conhecimentos, modelos e técnicas, sem alegar modelo proprietário.
 * Se a frase voltar, `aiModelsLabel()` monta o texto e esta constante continua sendo o único lugar da palavra.
 */
export const AI_MODELS_PROPRIETARY_WORD = "proprietários";

export function aiModelsLabel(word: string = AI_MODELS_PROPRIETARY_WORD) {
  const qualifier = word.trim();
  if (!qualifier) return "modelos avançados de IA";
  return `modelos avançados e ${qualifier} de IA`;
}

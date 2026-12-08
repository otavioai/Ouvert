/**
 * RSS do Substack.
 * String vazia = feed desligado. Estudos continua só com a lista curada.
 * Quando houver URL, o build busca o XML e acrescenta os itens à página.
 */
export const SUBSTACK_FEED_URL = "";

export function substackFeedEnabled(url: string = SUBSTACK_FEED_URL) {
  return url.trim().length > 0;
}

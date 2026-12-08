const pending = /\[(PENDENTE|PENDING|PENDIENTE|EN ATTENTE)\]/i;

export function isShown(value: string | null | undefined) {
  const text = (value ?? "").trim();
  return text.length > 0 && !pending.test(text);
}

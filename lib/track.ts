export function track(name: string, detail: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ouvert:event", { detail: { name, ...detail } }));
}

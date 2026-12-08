const SESSION_KEY = "ouvert-admin-session";
const TOKEN_KEY = "ouvert-admin-gh-token";
const SHA256_HEX = /^[a-f0-9]{64}$/;

export async function hashPassword(password: string) {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function isAdminPasswordConfigured(expectedHash: string) {
  return SHA256_HEX.test(expectedHash.trim().toLowerCase());
}

function hashesMatch(actual: string, expected: string) {
  let diff = 0;
  for (let index = 0; index < actual.length; index += 1) {
    diff |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return diff === 0;
}

export async function verifyAdminPassword(password: string, expectedHash: string) {
  const configured = expectedHash.trim().toLowerCase();
  if (!SHA256_HEX.test(configured)) return false;
  const hash = await hashPassword(password);
  return hashesMatch(hash, configured);
}

export function setAdminSession() {
  sessionStorage.setItem(SESSION_KEY, "1");
}

export function clearAdminSession() {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function isAdminLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === "1";
}

export function getGithubToken() {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}

export function setGithubToken(token: string) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

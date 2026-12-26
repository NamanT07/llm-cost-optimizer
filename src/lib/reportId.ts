const ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** Random, unguessable report id like "aZ3k9QpL2x" (62^10 possibilities). */
export function newReportId(length = 10): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function isValidReportId(id: string): boolean {
  return /^[0-9A-Za-z]{10}$/.test(id);
}

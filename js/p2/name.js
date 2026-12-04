/** Required clerk name. No built-in default. Tokens: {PLAYER} and {playerName}. */

export function requirePlayerName(name) {
  if (typeof name !== "string" || !name.trim()) {
    throw new Error("playerName is required (no default). The player must enter a name at New Game.");
  }
  return name.trim();
}

export function fillPlayerTokens(text, name) {
  const n = requirePlayerName(name);
  if (text == null) return text;
  if (typeof text === "string") return text.replaceAll("{PLAYER}", n).replaceAll("{playerName}", n);
  if (Array.isArray(text)) return text.map((x) => fillPlayerTokens(x, n));
  if (typeof text === "object") {
    const out = {};
    for (const [k, v] of Object.entries(text)) out[k] = fillPlayerTokens(v, n);
    return out;
  }
  return text;
}

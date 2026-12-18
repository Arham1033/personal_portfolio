// Escape user text so it can be matched literally in a RegExp.
export function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

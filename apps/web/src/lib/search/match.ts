function isAlphaNumeric(ch: string): boolean {
  return (
    (ch >= "a" && ch <= "z") ||
    (ch >= "A" && ch <= "Z") ||
    (ch >= "0" && ch <= "9")
  );
}

function isUpper(ch: string): boolean {
  return ch >= "A" && ch <= "Z";
}

function isLower(ch: string): boolean {
  return ch >= "a" && ch <= "z";
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

function isWordStart(text: string, index: number): boolean {
  const ch = text[index];
  if (!ch || !isAlphaNumeric(ch)) return false;
  if (index === 0) return true;

  const prev = text[index - 1];
  if (!prev || !isAlphaNumeric(prev)) return true;
  if (isLower(prev) && isUpper(ch)) return true;
  if (isUpper(prev) && isUpper(ch) && isLower(text[index + 1] ?? "")) {
    return true;
  }
  if (isDigit(prev) !== isDigit(ch)) return true;
  return false;
}

/**
 * True when `query` matches the start of any word in `text` (case-insensitive).
 * Word starts include non-alphanumeric separators, camelCase humps and
 * letter/digit transitions, so "arke" does not match inside "marketing".
 */
export function matchesWordPrefix(text: string, query: string): boolean {
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.length === 0 || text.length === 0) return false;
  const lowerText = text.toLowerCase();
  for (let i = 0; i < text.length; i++) {
    if (isWordStart(text, i) && lowerText.startsWith(lowerQuery, i)) {
      return true;
    }
  }
  return false;
}

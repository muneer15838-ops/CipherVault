/**
 * caesarCipher.js
 * ---------------
 * Core Caesar cipher logic shared by the text-encryption, file-encryption,
 * and brute-force-attack features. Kept dependency-free and pure so it is
 * trivial to unit test.
 */

const A_UPPER = 65; // 'A'
const A_LOWER = 97; // 'a'

/** Shift a single character by `shift` positions, wrapping within its case. */
function shiftChar(char, shift) {
  const code = char.charCodeAt(0);

  if (code >= A_UPPER && code <= A_UPPER + 25) {
    return String.fromCharCode(((code - A_UPPER + shift) % 26 + 26) % 26 + A_UPPER);
  }
  if (code >= A_LOWER && code <= A_LOWER + 25) {
    return String.fromCharCode(((code - A_LOWER + shift) % 26 + 26) % 26 + A_LOWER);
  }
  // Non-alphabetic characters (numbers, punctuation, whitespace) pass through.
  return char;
}

/** Encrypt plaintext with a Caesar shift (1-25). */
function encrypt(text, shift) {
  return String(text)
    .split('')
    .map((c) => shiftChar(c, shift))
    .join('');
}

/** Decrypt ciphertext with a Caesar shift (1-25). */
function decrypt(text, shift) {
  return String(text)
    .split('')
    .map((c) => shiftChar(c, -shift))
    .join('');
}

/**
 * A small, dependency-free dictionary of very common English words used to
 * heuristically score how "readable" a brute-force candidate is. This is
 * intentionally simple (a real cryptanalysis tool would use letter-frequency
 * analysis or n-gram models) but works well for demo-length messages.
 */
const COMMON_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for',
  'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his',
  'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my',
  'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if',
  'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like',
  'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year',
  'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then',
  'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back',
  'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
  'is', 'are', 'was', 'were', 'been', 'has', 'had', 'hello', 'world',
  'secret', 'message', 'attack', 'security', 'password', 'meet', 'plan',
]);

/** Score a decoded string by fraction of recognizable English words. */
function scoreEnglishLikelihood(text) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 0;

  const hits = words.filter((w) => COMMON_WORDS.has(w)).length;
  return hits / words.length;
}

/** Try all 25 possible shifts and return them ranked by English likelihood. */
function bruteForce(ciphertext) {
  const results = [];
  for (let shift = 1; shift <= 25; shift += 1) {
    const candidate = decrypt(ciphertext, shift);
    results.push({
      shift,
      text: candidate,
      score: scoreEnglishLikelihood(candidate),
    });
  }

  // Determine the single best guess (highest score, lowest shift as tiebreak).
  let bestShift = results[0].shift;
  let bestScore = -1;
  results.forEach((r) => {
    if (r.score > bestScore) {
      bestScore = r.score;
      bestShift = r.shift;
    }
  });

  return { results, bestShift };
}

/** Validate a shift value is an integer between 1 and 25 inclusive. */
function isValidShift(shift) {
  const n = Number(shift);
  return Number.isInteger(n) && n >= 1 && n <= 25;
}

module.exports = {
  encrypt,
  decrypt,
  bruteForce,
  isValidShift,
  scoreEnglishLikelihood,
};

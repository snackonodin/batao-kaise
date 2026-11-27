// Speech script: Hinglish (Latin) -> Devanagari, used only for what the Hindi voice reads aloud.
// The screen keeps showing Hinglish. A hi-IN voice reads Latin letters with English rules
// ("Pehle dabbe mein" -> "peel dab mine"); given Devanagari it pronounces the words properly.
// Port of app/src/main/java/com/bataokaise/app/voice/HindiScript.kt (same lexicon file, same tests).
import LEXICON from "./hi_lexicon.json";

const LEX = LEXICON as Record<string, string>;

const CONS: [string, string][] = [
  ["chh", "छ"], ["kh", "ख"], ["gh", "घ"], ["ch", "च"], ["jh", "झ"], ["th", "थ"], ["dh", "ध"], ["ph", "फ"], ["bh", "भ"], ["sh", "श"],
  ["k", "क"], ["g", "ग"], ["j", "ज"], ["t", "त"], ["d", "द"], ["n", "न"], ["p", "प"], ["b", "ब"], ["m", "म"], ["y", "य"], ["r", "र"],
  ["l", "ल"], ["v", "व"], ["w", "व"], ["s", "स"], ["h", "ह"], ["f", "फ़"], ["z", "ज़"], ["q", "क़"], ["x", "क्स"], ["c", "क"],
];
// [latin, independent letter, matra]
const VOW: [string, string, string][] = [
  ["aa", "आ", "ा"], ["ai", "ऐ", "ै"], ["au", "औ", "ौ"], ["ee", "ई", "ी"], ["oo", "ऊ", "ू"],
  ["a", "अ", ""], ["i", "इ", "ि"], ["u", "उ", "ु"], ["e", "ए", "े"], ["o", "ओ", "ो"],
];
const LETTERS: Record<string, string> = {
  A: "ए", B: "बी", C: "सी", D: "डी", E: "ई", F: "एफ़", G: "जी", H: "एच", I: "आई", J: "जे", K: "के", L: "एल", M: "एम",
  N: "एन", O: "ओ", P: "पी", Q: "क्यू", R: "आर", S: "एस", T: "टी", U: "यू", V: "वी", W: "डब्ल्यू", X: "एक्स", Y: "वाई", Z: "ज़ेड",
};
const HALANT = "्", ANUSVARA = "ं";
// A word-final short a/i/u is written for a long one in Hinglish: kitna -> कितना, bijli -> बिजली, bablu -> बबलू.
const LONG_FINAL: Record<string, [string, string]> = { a: ["आ", "ा"], i: ["ई", "ी"], u: ["ऊ", "ू"] };
const LABIALS = new Set(["प", "फ", "ब", "भ"]);
const NO_NASAL_AFTER_N = new Set(["न", "ह", "य", "र", "ल", "व"]);

type Tok = { c?: string; v?: [string, string, string] };

function tokens(w: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  outer: while (i < w.length) {
    for (const v of VOW) if (w.startsWith(v[0], i)) { out.push({ v }); i += v[0].length; continue outer; }
    for (const [l, d] of CONS) if (w.startsWith(l, i)) { out.push({ c: d }); i += l.length; continue outer; }
    i++; // anything else (apostrophes etc.) is dropped
  }
  return out;
}

/** Rule-based fallback for a lower-case Latin word the lexicon does not know (mostly names). */
export function translitWord(w: string): string {
  const t = tokens(w);
  let out = "";
  for (let k = 0; k < t.length; k++) {
    const cur = t[k], next = t[k + 1], prev = t[k - 1];
    const last = k === t.length - 1;
    if (cur.v) {
      // Final "a" and "i" are long in Hinglish spelling: kitna -> कितना, bijli -> बिजली.
      const isFinal = last && t.length > 1;
      const long = isFinal ? LONG_FINAL[cur.v[0]] : undefined;
      if (prev?.c) out += long ? long[1] : cur.v[2];
      else out += long ? long[0] : cur.v[1];
      continue;
    }
    if (next?.c) {
      // n between a vowel and a consonant is a nasal (band -> बंद, sandesh -> संदेश); m only before p/b (kumbh).
      const nasal = (cur.c === "न" && !NO_NASAL_AFTER_N.has(next.c!)) || (cur.c === "म" && LABIALS.has(next.c!));
      if (nasal && prev?.v) { out += ANUSVARA; continue; }
      out += cur.c + HALANT;
    } else out += cur.c;
  }
  return out;
}

function word(w: string): string {
  const hit = LEX[w.toLowerCase()];
  if (hit) return hit;
  if (w.length <= 5 && /^[A-Z]+$/.test(w) && w.length > 1) return [...w].map((c) => LETTERS[c]).join("");
  return translitWord(w.toLowerCase());
}

/** The line exactly as the Hindi voice should read it. Devanagari input passes through unchanged. */
export function toSpeechScript(line: string): string {
  return line
    .replace(/(\d)-(?=\d)/g, "$1 ")
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/₹\s*(\d+)/g, "$1 रुपये")
    .replace(/₹/g, "रुपये")
    .replace(/\baccount no\.?/gi, "अकाउंट नंबर")
    .replace(/[A-Za-z]+/g, word)
    .replace(/[‘’']/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Words of a line that only the fallback rules handled (used by tests to keep the lexicon complete). */
export function unknownWords(line: string): string[] {
  return (line.match(/[A-Za-z]+/g) ?? []).filter((w) => !LEX[w.toLowerCase()] && !(w.length > 1 && w.length <= 5 && /^[A-Z]+$/.test(w)));
}

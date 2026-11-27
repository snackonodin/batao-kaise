import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { toSpeechScript, translitWord, unknownWords } from "../speech";
import { SCHEMES } from "../schemes";
import { TOPICS } from "../phonehelp";

describe("speech script (what the Hindi voice reads)", () => {
  it("lexicon copy matches the app's", () => {
    const here = fs.readFileSync(path.resolve(__dirname, "../hi_lexicon.json"), "utf8");
    const app = fs.readFileSync(path.resolve(__dirname, "../../../../app/src/main/assets/speech/hi_lexicon.json"), "utf8");
    expect(here).toBe(app);
  });
  it("converts real lines", () => {
    const cases: [string, string][] = [
      ["Pehle dabbe mein apna poora naam likhiye.", "पहले डब्बे में अपना पूरा नाम लिखिए."],
      ["Upar daayein aapka account number hai: 4-5-1-2, 7-7-8-8.", "ऊपर दाएँ आपका अकाउंट नंबर है: 4 5 1 2, 7 7 8 8."],
      ["Rakam ₹1,240 hai. Sahi ho to 'Pay' dabaiye.", "रकम 1240 रुपये है. सही हो तो पे दबाइए."],
      ["Account no.: Saaf nahi", "अकाउंट नंबर: साफ़ नहीं"],
      ["OTP khud daaliye. Kisi ko mat bataiye.", "ओटीपी ख़ुद डालिए. किसी को मत बताइए."],
      ["Theek hai. Jab chahein, mic dabaiye.", "ठीक है. जब चाहें, माइक दबाइए."],
      ["Aakhri tareekh hai: 15 December 2026.", "आख़िरी तारीख़ है: 15 दिसंबर 2026."],
      ["रमेश को दो सौ", "रमेश को दो सौ"],
    ];
    for (const [i, o] of cases) expect(toSpeechScript(i), i).toBe(o);
  });
  it("fallback rules for unknown names", () => {
    const cases: [string, string][] = [["priya", "प्रिया"], ["anil", "अनिल"], ["manoj", "मनोज"], ["pakka", "पक्का"], ["kamla", "कम्ला"], ["bablu", "बब्लू"], ["sandesh", "संदेश"]];
    for (const [i, o] of cases) expect(translitWord(i), i).toBe(o);
    expect(toSpeechScript("ABC ko do")).toBe("एबीसी को दो");
  });
  it("every scheme and phone-help line is in the lexicon", () => {
    const lines = [...Object.values(SCHEMES).flatMap((x) => [x.spoken, x.get, ...x.steps, `${x.spoken} ke liye:`]), ...TOPICS.flatMap((t) => [t.ask, ...t.steps])];
    const missing = [...new Set(lines.flatMap(unknownWords).map((w) => w.toLowerCase()))].sort();
    expect(missing).toEqual([]);
  });
});

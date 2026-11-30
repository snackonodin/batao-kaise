// ElevenLabs text-to-speech with an on-disk cache (out/audio/<hash>.mp3) and measured durations.
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { loadEnv } from "./env.mjs";

export const VOICES = {
  app: { id: "hpp4J3VqNfWAUOO0d1Us", name: "Bella", stability: 0.6, similarity: 0.75 },      // the app: calm, warm, clear
  user: { id: "pqHfZKP75CvOlQylNhV4", name: "Bill", stability: 0.45, similarity: 0.75 },      // older shopkeeper
  narrator: { id: "JBFqnCBsd6RMkjVDRZzb", name: "George", stability: 0.55, similarity: 0.75 }, // narrator for judges
  // demo film: native Hindi voices from the ElevenLabs voice library (free-tier allowed)
  // Microsoft neural voices (free, no key) via the edge-tts CLI: native Hindi, so numbers and words are said right
  guide: { engine: "edge", id: "hi-IN-SwaraNeural", rate: "+0%" },     // the app
  voiceover: { engine: "edge", id: "hi-IN-MadhurNeural", rate: "+0%" }, // narrator
  // ElevenLabs Hindi library voices, for a later render when there is quota (swap them into guide/voiceover)
  guideEleven: { id: "1qEiC6qsybMkmnNdVMbK", name: "Monika Sogam (calm, natural)", stability: 0.6, similarity: 0.8 },
  maa: { id: "wSMP2ehaozb5I36yi8vg", name: "Dulari Didi (gentle, older)", stability: 0.5, similarity: 0.8 },
  dadaji: { id: "iBRcUZbbi4hxPMzDCm71", name: "Grandpa Danish (rasped, warm)", stability: 0.5, similarity: 0.8 },
  mausi: { id: "NU0iY2ULYR4TzJYPOm31", name: "Manoj Kumari (mature)", stability: 0.5, similarity: 0.8 },
  voiceoverEleven: { id: "zT03pEAEi0VHKciJODfn", name: "Raju (clear, natural, warm)", stability: 0.55, similarity: 0.8 },
};

/** Sound effects, generated with ffmpeg (no external assets). */
const SFX = {
  // Indian-style double ring: 400 Hz, on .4 / off .2 / on .4
  ring: "aevalsrc='0.35*sin(2*PI*400*t)*sin(2*PI*25*t)*(lt(t,0.4)+between(t,0.6,1.0))':s=44100:d=1.15",
  ding: "aevalsrc='0.4*sin(2*PI*880*t)*exp(-6*t)+0.25*sin(2*PI*1320*t)*exp(-8*t)':s=44100:d=0.6",
};
const MODEL = "eleven_v4";
const OUT = new URL("./out/audio/", import.meta.url).pathname;

let client;
const c = () => { if (!client) { loadEnv(); client = new ElevenLabsClient(); } return client; };

export const keyOf = (role, text) => createHash("sha1").update(`${MODEL}|${role}|${VOICES[role].id}|${text}`).digest("hex").slice(0, 16);
export const fileOf = (role, text) => `${OUT}${role}-${keyOf(role, text)}.mp3`;

export function durationMs(file) {
  const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim();
  return Math.round(parseFloat(s) * 1000);
}

/** Hinglish for the screen, but spoken text can differ (e.g. digits). */
export async function synth(role, text, { lang = "hi" } = {}) {
  mkdirSync(OUT, { recursive: true });
  if (role === "sfx") {
    const file = `${OUT}sfx-${text}.wav`;
    if (!existsSync(file)) execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", SFX[text], file]);
    return { file, ms: durationMs(file) };
  }
  // Digit groups like "4-5-1-2" pause at every hyphen; spaces read the same digits at a natural pace.
  const say = spoken(text);
  if (VOICES[role].engine === "edge") return edgeSynth(role, say);
  const file = fileOf(role, say);
  const local = file.replace(/\.mp3$/, ".say.m4a");
  if (!existsSync(file) && process.env.TTS === "say") return localSynth(role, say, local); // drafts only
  if (!existsSync(file)) {
    try {
    const v = VOICES[role];
    const stream = await c().textToSpeech.convert(v.id, {
      text: say, modelId: MODEL, languageCode: lang, outputFormat: "mp3_44100_128",
      voiceSettings: { stability: v.stability, similarityBoost: v.similarity },
    });
    const chunks = [];
    for await (const ch of stream) chunks.push(Buffer.from(ch));
    writeFileSync(file, Buffer.concat(chunks));
    } catch (e) {
      const why = String(e?.message ?? e) + JSON.stringify(e?.body ?? "");
      if (/quota/i.test(why)) throw new Error(`ElevenLabs is out of characters; can't voice ${role}: "${text}". Raise the quota (or TTS=say for a robotic draft).`);
      throw e;
    }
  }
  return { file, ms: durationMs(file) };
}

// macOS fallback: Lekha (hi_IN) and Rishi (en_IN), pitch-shifted so each person sounds different.
const LOCAL = {
  app: ["Lekha", 1.0, 175], user: ["Rishi", 0.92, 170], narrator: ["Rishi", 0.95, 165],
  maa: ["Lekha", 0.93, 160], mausi: ["Lekha", 1.07, 175], dadaji: ["Lekha", 0.78, 150], guide: ["Lekha", 1.0, 175], voiceover: ["Rishi", 0.95, 165],
};
function localSynth(role, text, file) {
  if (!existsSync(file)) {
    const [voice, pitch, rate] = LOCAL[role];
    const aiff = file.replace(/\.m4a$/, ".aiff");
    execFileSync("say", ["-v", voice, "-r", String(rate), "-o", aiff, text]);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", aiff, "-af", `asetrate=22050*${pitch},aresample=44100,atempo=${(1 / pitch).toFixed(4)}`, "-c:a", "aac", "-b:a", "128k", file]);
    rmSync(aiff);
  }
  return { file, ms: durationMs(file) };
}

// ---------- pronunciation ----------
// Screen text stays as the app shows it; the voice gets a spoken form. Numbers are said the way a Hindi speaker
// would say them (Devanagari, so a Hindi voice never reads them in English). Exact lines can be overridden in
// pronounce.json ({ "<screen text>": "<spoken text>" }).
import { readFileSync } from "node:fs";
const OVERRIDES = (() => { try { return JSON.parse(readFileSync(new URL("./pronounce.json", import.meta.url), "utf8")); } catch { return {}; } })();
const D = ["शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ"];
const UNDER100 = "शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे".split(" ");
export function hindiNumber(n) {
  if (n < 100) return UNDER100[n];
  if (n < 10000 && n % 100 === 0 && n < 2000 && n >= 1000) return `${UNDER100[n / 100]} सौ`;   // 1200 -> बारह सौ
  if (n >= 1100 && n < 2000) return `${UNDER100[Math.floor(n / 100)]} सौ ${UNDER100[n % 100]}`; // 1240 -> बारह सौ चालीस
  if (n < 1000) return `${UNDER100[Math.floor(n / 100)]} सौ${n % 100 ? " " + UNDER100[n % 100] : ""}`;
  if (n < 100000) return `${hindiNumber(Math.floor(n / 1000))} हज़ार${n % 1000 ? " " + hindiNumber(n % 1000) : ""}`;
  return String(n).split("").map((d) => D[d]).join(" ");
}
export function spoken(text) {
  if (OVERRIDES[text]) return OVERRIDES[text];
  return text
    .replace(/\d(?:-\d)+/g, (g) => g.split("-").map((d) => D[d]).join(" "))        // 4-5-1-2: digit by digit
    .replace(/\b(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})\b/g,
      (_, d, m, y) => `${hindiNumber(+d)} ${m}, ${hindiNumber(+y)}`)
    .replace(/\d+/g, (n) => hindiNumber(+n))
    .replace(/\s*\(([^)]+)\)/g, " $1")                                              // "Beta (Rahul)" -> "Beta Rahul"
    .replace(/'/g, "");
}

// ---------- Microsoft neural voices (edge-tts) ----------
// `pip install edge-tts`; set EDGE_TTS to its path if it isn't on PATH.
function edgeSynth(role, text) {
  mkdirSync(OUT, { recursive: true });
  const v = VOICES[role];
  const file = `${OUT}${role}-${createHash("sha1").update(`edge2|${v.id}|${v.rate}|${text}`).digest("hex").slice(0, 16)}.edge.mp3`;
  if (!existsSync(file)) {
    const raw = file.replace(/\.mp3$/, ".raw.mp3");
    execFileSync(process.env.EDGE_TTS ?? "edge-tts", ["--voice", v.id, `--rate=${v.rate}`, "--text", text, "--write-media", raw], { stdio: ["ignore", "ignore", "inherit"] });
    // trim the padding the service adds before and after the speech
    const trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04";
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", raw, "-af", `${trim},areverse,${trim},areverse`, "-c:a", "libmp3lame", "-b:a", "128k", file]);
    rmSync(raw);
  }
  return { file, ms: durationMs(file) };
}

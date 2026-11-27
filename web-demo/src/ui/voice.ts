// Browser I/O for the engine: speak state.say, listen when state.listen, load the bill OCR when state.needBill.
// The engine never touches the speaker or mic; this file is the only place that does.
import type { Assistant, State } from "../engine";
import { spokenForm, toSpeechScript } from "../engine";

const params = new URLSearchParams(location.search);
/** ?tts=0 turns speech off (lines still advance on a timer). Used for screen recording, where voices are dubbed later. */
export const TTS_ON = params.get("tts") !== "0" && typeof window !== "undefined" && "speechSynthesis" in window;

type Rec = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null;
  start(): void; abort(): void;
};
const RecCtor: (new () => Rec) | undefined = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
/** ?rec=1: screen recording; the scripted "user" speaks through the engine, so the type box stays closed. */
export const RECORDING = params.get("rec") === "1";
export const MIC_SUPPORTED = !!RecCtor && params.get("mic") !== "0";

let hindiVoice: SpeechSynthesisVoice | null | undefined;
function pickVoice(): SpeechSynthesisVoice | null {
  if (hindiVoice !== undefined && hindiVoice !== null) return hindiVoice;
  const vs = speechSynthesis.getVoices();
  // Prefer the network voices (Google हिन्दी, Microsoft online) over the robotic offline ones (macOS Lekha).
  const hi = vs.filter((v) => v.lang.replace("_", "-").startsWith("hi"));
  hindiVoice = hi.find((v) => /google/i.test(v.name)) ?? hi.find((v) => /online|natural/i.test(v.name)) ?? hi.find((v) => !v.localService)
    ?? hi[0] ?? vs.find((v) => v.lang === "en-IN") ?? null;
  return hindiVoice;
}

/** Lines pre-rendered with the app's neural Hindi voice (scripts/video/demo_voice.mjs): line -> mp3 in /voice/. */
let clips: Record<string, string> = {};
if (TTS_ON) fetch("/voice/index.json").then((r) => (r.ok ? r.json() : {})).then((j) => { clips = j; }).catch(() => { /* browser voice only */ });
let playing: HTMLAudioElement | null = null;
// Phones (iOS Safari above all) only let a page make sound after a tap, and a clip started later, after the
// engine has thought about the answer, no longer counts as "from a tap". So the first tap plays a silent clip and a
// silent utterance on the one audio element and speech engine we reuse; after that both may play freely.
const player: HTMLAudioElement | null = TTS_ON ? new Audio() : null;
const SILENT = "/voice/silence.mp3";
if (player) {
  const unlock = () => {
    player.src = SILENT; player.play().catch(() => { /* still locked; the browser voice remains */ });
    try { speechSynthesis.speak(new SpeechSynthesisUtterance(" ")); } catch { /* no speech engine */ }
    window.removeEventListener("pointerdown", unlock, true); window.removeEventListener("keydown", unlock, true);
  };
  window.addEventListener("pointerdown", unlock, true); window.addEventListener("keydown", unlock, true);
}
const stopClip = () => { if (playing) { playing.onended = playing.onerror = null; playing.pause(); playing = null; } };
const stopAll = () => { stopClip(); speechSynthesis.cancel(); };

/** Rough speaking time, used when TTS is off or never reports the end (some browsers drop onend). */
const estimateMs = (text: string, slow: boolean) => Math.min(9000, 700 + text.length * (slow ? 75 : 58));

export interface VoiceHooks { onMicError(msg: string): void }

export function connectVoice(a: Assistant, hooks: VoiceHooks): () => void {
  let lastSay = 0;
  let wasListening = false;
  let billLoading = false;
  let rec: Rec | null = null;
  let fallback: number | undefined;

  const stopRec = () => { if (rec) { rec.onend = null; rec.onresult = null; rec.onerror = null; try { rec.abort(); } catch { /* already stopped */ } rec = null; } };

  const speak = (s: NonNullable<State["say"]>) => {
    clearTimeout(fallback);
    let timer: number | undefined, finished = false;
    const finish = () => { if (finished) return; finished = true; clearTimeout(timer); a.spoken(s.id); };
    if (!TTS_ON) {
      // Recording hooks (scripts/video): hold each line exactly as long as its dubbed audio, and log when it starts.
      const w = window as any;
      w.__onSay?.(s.text);
      const ms = w.__sayMs?.(s.text) ?? estimateMs(s.text, s.slow);
      fallback = timer = window.setTimeout(finish, ms);
      return;
    }
    stopAll();
    // Safety net: if neither the clip nor the browser voice reports the end, move on anyway.
    fallback = timer = window.setTimeout(finish, estimateMs(s.text, s.slow) * 2 + 4000);
    const clip = clips[s.text];
    if (!clip) { browserSpeak(s, finish); return; }
    const audio = player ?? new Audio();
    audio.src = `/voice/${clip}`;
    audio.playbackRate = s.slow ? 0.8 : 1; // "phir se": slower, same pitch
    const fallBack = () => { if (playing === audio) { stopClip(); browserSpeak(s, finish); } };
    audio.onended = finish;
    audio.onerror = fallBack;
    playing = audio;
    // Autoplay can be refused (e.g. Safari before a tap): use the browser voice instead.
    audio.play().catch(fallBack);
  };

  const browserSpeak = (s: NonNullable<State["say"]>, finish: () => void) => {
    const v = pickVoice();
    // A Hindi voice gets Devanagari so it pronounces Hinglish properly; the English-India fallback keeps the Latin line.
    const hindi = !v || v.lang.replace("_", "-").startsWith("hi");
    const u = new SpeechSynthesisUtterance(hindi ? toSpeechScript(s.text) : spokenForm(s.text));
    u.lang = hindi ? "hi-IN" : "en-IN"; u.rate = s.slow ? 0.7 : 0.9;
    if (v) u.voice = v;
    u.onend = finish;
    u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") finish(); };
    speechSynthesis.speak(u);
  };

  const listen = () => {
    if (TTS_ON) stopAll();
    clearTimeout(fallback);
    stopRec();
    if (!MIC_SUPPORTED) return; // the "type instead" box stays available; state.listen stays true until heard()
    const r = new RecCtor!();
    r.lang = "hi-IN"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    let gotFinal = false, gotAny = false, errored = false;
    r.onresult = (e: any) => {
      let text = "", final = false;
      for (let i = e.resultIndex; i < e.results.length; i++) { text += e.results[i][0].transcript; if (e.results[i].isFinal) final = true; }
      gotAny = true;
      if (final) { gotFinal = true; stopRec(); a.heard(text.trim()); } else a.partial(text);
    };
    r.onerror = (e: any) => {
      errored = true; stopRec();
      if (e.error === "no-speech") a.silence();
      else if (e.error === "no-match") a.noMatch();
      else if (e.error === "aborted") return;
      else { hooks.onMicError(e.error === "not-allowed" || e.error === "service-not-allowed" ? "Mic ki ijaazat nahi mili. Neeche likhkar boliye." : "Mic nahi chala. Neeche likhkar boliye."); a.micTapped(); }
    };
    r.onend = () => {
      rec = null;
      if (gotFinal || errored) return;
      const live = a.state.live.trim();
      if (gotAny && live) a.heard(live); else a.silence();
    };
    rec = r;
    try { r.start(); } catch { hooks.onMicError("Mic nahi chala. Neeche likhkar boliye."); }
  };

  const loadBill = async () => {
    billLoading = true;
    try {
      const lines = await (await fetch("/sample_bill.ocr.json")).json();
      // Let "Bill dekh raha hoon" finish before the fields are read out.
      await new Promise<void>((done) => { const off = a.subscribe((s) => { if (!s.say) { queueMicrotask(() => off()); done(); } }); });
      a.billOcr(lines, 1080, 1440);
    } finally { billLoading = false; }
  };

  const unsub = a.subscribe((s) => {
    if (s.listen && !wasListening) listen();
    if (!s.listen && wasListening) stopRec();
    wasListening = s.listen;
    if (s.say && s.say.id !== lastSay) { lastSay = s.say.id; speak(s.say); }
    if (s.needBill && !billLoading) void loadBill();
  });
  if (TTS_ON) speechSynthesis.onvoiceschanged = () => { hindiVoice = undefined; };

  return () => { unsub(); stopRec(); clearTimeout(fallback); if (TTS_ON) stopAll(); };
}

/** Stop any speech right now (reset button). */
export function hush() { if (TTS_ON) stopAll(); }

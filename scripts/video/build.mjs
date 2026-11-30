// Builds docs/video/batao-kaise-demo.mp4 from out/frames.ffconcat + out/timeline.json + the cached ElevenLabs clips.
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { synth } from "./tts.mjs";

const OUT = new URL(`./${process.env.OUT_DIR ?? "out"}/`, import.meta.url).pathname;
const NAME = process.env.NAME ?? "batao-kaise-demo.mp4";
const DEST = new URL("../../docs/video/", import.meta.url).pathname;
mkdirSync(DEST, { recursive: true });
const { total, events } = JSON.parse(readFileSync(`${OUT}timeline.json`, "utf8"));

// Film cuts marked by the recorder ({ role: "cut", t, ms }): dropped from picture and sound, with every voice inside.
const hard = events.filter((e) => e.role === "cut").map((e) => [e.t, e.t + e.ms]);
const inHard = (t) => hard.some(([a, b]) => t >= a && t < b);
const clips = [];
for (const e of events) {
  if (e.role === "cut" || inHard(e.t)) continue;
  // "hold": a deliberate silent beat (a card on screen); it counts as sound so the dead-air trim leaves it alone
  clips.push(e.role === "hold" ? { ...e } : { ...e, ...(await synth(e.role, e.text)) });
}

// Sanity: voices must not talk over each other.
const sorted = [...clips].sort((a, b) => a.t - b.t);
const voiced = sorted.filter((c) => c.role !== "sfx" && c.role !== "hold");
const problems = [];
for (let i = 1; i < voiced.length; i++) {
  const p = voiced[i - 1], c = voiced[i];
  if (p.t + p.ms > c.t + 80) problems.push(`overlap ${((p.t + p.ms - c.t) / 1000).toFixed(2)}s: "${p.text}" -> "${c.text}"`);
}
// A film cut must fall in silence: a voice that starts before a cut and runs into it would play over the next scene.
for (const c of voiced) for (const [a, b] of hard) if (c.t < a && c.t + c.ms > a + 40) problems.push(`voice runs into a film cut at ${(a / 1000).toFixed(1)}s: "${c.text}"`);
if (problems.length && !process.env.ALLOW_OVERLAP) { console.error(problems.join("\n")); console.error("refusing to build: two voices at once"); process.exit(1); }

// Dead air (a slow machine, waiting for the page) is cut: any silence between voices longer than MAX_GAP is
// shortened to MAX_GAP, from its middle. Video and every later voice clip move earlier by the same amount.
const MAX_GAP = Number(process.env.MAX_GAP ?? 1800);
const cuts = [];
for (let i = 1; i < sorted.length; i++) {
  const end = Math.max(...sorted.slice(0, i).map((c) => c.t + c.ms)), gap = sorted[i].t - end;
  if (gap > MAX_GAP) { const mid = end + gap / 2, drop = gap - MAX_GAP; cuts.push([mid - drop / 2, mid + drop / 2]); }
}
cuts.push(...hard);
cuts.sort((a, b) => a[0] - b[0]);
for (let i = 1; i < cuts.length; i++) if (cuts[i][0] <= cuts[i - 1][1]) { cuts[i - 1][1] = Math.max(cuts[i - 1][1], cuts[i][1]); cuts.splice(i--, 1); }
const shift = (t) => cuts.reduce((d, [a, b]) => d + (t >= b ? b - a : t > a ? t - a : 0), 0);
for (const c of clips) c.t = Math.round(c.t - shift(c.t));
const kept = total - shift(total);
if (cuts.length) console.log(`cut ${cuts.length} gaps and film cuts, ${(shift(total) / 1000).toFixed(1)}s of dead air`);

clips.splice(0, clips.length, ...clips.filter((c) => c.file));
const GAIN = { app: 1.0, user: 0.95, narrator: 1.0, guide: 1.0, voiceover: 1.0, maa: 0.95, dadaji: 0.95, mausi: 0.95, sfx: 0.4 };
const args = ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", `${OUT}frames.ffconcat`];
for (const c of clips) args.push("-i", c.file);
const parts = clips.map((c, i) => `[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${GAIN[c.role]},adelay=${c.t}|${c.t}[a${i}]`);
const mix = `${clips.map((_, i) => `[a${i}]`).join("")}amix=inputs=${clips.length}:normalize=0:dropout_transition=0,apad,atrim=0:${(kept / 1000).toFixed(2)},loudnorm=I=-16:TP=-1.5:LRA=11[aout]`;
const sel = cuts.length ? `select='not(${cuts.map(([a, b]) => `between(t,${(a / 1000).toFixed(3)},${(b / 1000).toFixed(3)})`).join("+")})',setpts=N/30/TB,` : "";
const video = `[0:v]fps=30,trim=0:${(total / 1000).toFixed(2)},setpts=PTS-STARTPTS,${sel}scale=1920:1080:flags=lanczos,format=yuv420p[vout]`; // concat list already starts at t0
args.push("-filter_complex", [...parts, mix, video].join(";"),
  "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-c:a", "aac", "-b:a", "160k",
  "-movflags", "+faststart", `${DEST}${NAME}`);
execFileSync("ffmpeg", args, { stdio: "inherit" });
const dur = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${DEST}${NAME}`]).toString().trim();
console.log(`wrote docs/video/${NAME} (${parseFloat(dur).toFixed(1)}s, ${clips.length} voice clips)`);

// Pre-renders every line the web demo speaks with the app's neural Hindi voice (ElevenLabs "app" role,
// same voice as the demo video), so the live demo does not depend on the browser's robotic Hindi voice.
//
//   cd web-demo && DUMP_SAID=/tmp/said.json npx vitest run      # lines from the engine's workflow tests
//   cd scripts/video && node demo_voice.mjs /tmp/said.json [more.json...]
//
// Writes web-demo/public/voice/<key>.mp3 (mono 64 kbps) and web-demo/public/voice/index.json
// ({ "<line as the engine says it>": "<key>.mp3" }). Lines not in the index fall back to speechSynthesis.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { keyOf, synth } from "./tts.mjs";

const OUT = new URL("../../web-demo/public/voice/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const lines = [...new Set(process.argv.slice(2).flatMap((f) => JSON.parse(readFileSync(f, "utf8"))))].filter((l) => l.trim()).sort();
const indexFile = `${OUT}index.json`;
const index = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")) : {};

let made = 0;
for (const line of lines) {
  if (index[line] && existsSync(OUT + index[line])) continue;
  const { file } = await synth("app", line);
  const name = `${keyOf("app", line)}.mp3`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-ac", "1", "-b:a", "64k", OUT + name]);
  index[line] = name;
  made++;
  console.log(`${made}. ${line}`);
}
writeFileSync(indexFile, JSON.stringify(Object.fromEntries(Object.entries(index).sort()), null, 1) + "\n");
console.log(`${Object.keys(index).length} lines in index (${made} new).`);

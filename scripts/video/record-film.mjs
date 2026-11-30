// Records the demo film "Beta, Ek Minute" (~2:50; docs/video/ad-scripts.md, "Demo film") from the real web demo.
// The product is the accessibility (one button, read-back, pictures, repeat, it points / you press, PIN step-back,
// Rescue Circle); the four tiles are doors into it. Output: out-film/. Build:
//   OUT_DIR=out-film NAME=batao-kaise-film.mp4 MAX_GAP=900 node build.mjs
//   node record.mjs collect   -> runs the flow once and saves every line the app speaks (out/app_lines.json)
//   node record.mjs           -> records out/raw.webm with each app line held exactly as long as its ElevenLabs audio,
//                                and writes out/timeline.json (when each voice clip starts) for build.mjs
// The page is the production build (vite preview), opened with ?tts=0&mic=0&rec=1.
import puppeteer from "puppeteer-core";
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { synth } from "./tts.mjs";

const COLLECT = process.argv[2] === "collect";
const BASE = process.env.DEMO_URL ?? "http://localhost:5180";
const OUT = new URL("./out-film/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const GAP = 100; // breath after each app line

// ---------- voice clips ----------
const appLines = !COLLECT && existsSync(`${OUT}app_lines.json`) ? JSON.parse(readFileSync(`${OUT}app_lines.json`, "utf8")) : [];
const sayMs = {};
if (!COLLECT) for (const t of appLines) sayMs[t] = (await synth("guide", t)).ms + GAP;

// ---------- browser ----------
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true, args: ["--hide-scrollbars"],
  defaultViewport: { width: 1600, height: 900, deviceScaleFactor: 1.2 },
});
const page = await browser.newPage();
const timeline = [];  // { t, role, text }
const spoken = new Set();
let t0 = Date.now();
await page.exposeFunction("__log", (role, text) => { if (role === "app") { spoken.add(text); role = "guide"; } timeline.push({ t: Date.now() - t0, role, text }); });
await page.evaluateOnNewDocument((ms, gap) => {
  window.__onSay = (t) => window.__log("app", t);
  window.__sayMs = (t) => ms[t] ?? Math.min(9000, 700 + t.length * 58) + gap;
}, sayMs, GAP);
page.on("pageerror", (e) => console.error("pageerror", e.message));
await page.goto(`${BASE}/?tts=0&mic=0&rec=1`, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);

// ---------- recording stage: captions, lower-third, title cards, touch cursor ----------
await page.addStyleTag({ content: `
  .banner, .side { display: none !important; }
  .page { padding: 0; height: 100vh; justify-content: center; }
  .stage { justify-content: flex-start; padding-left: 210px; max-width: none; }
  #rec-cap { position: fixed; left: 700px; right: 120px; top: 300px; font: 800 46px/1.18 Mukta, sans-serif; color: #1B1B18; text-wrap: balance; transition: opacity .35s; }
  #rec-cap small { display: block; margin-top: 18px; font: 600 26px/1.3 Mukta, sans-serif; color: #5B5A55; }
  #rec-lower { position: fixed; left: 700px; bottom: 56px; padding: 10px 18px; border: 2px solid #E4DED3; border-radius: 14px; background: #FBF7F0; font: 600 21px/1.3 Mukta, sans-serif; color: #5B5A55; }
  #rec-lower b { color: #1F5E3B; }
  #rec-card { position: fixed; inset: 0; z-index: 100; background: #1F5E3B; color: #fff; display: flex; flex-direction: column; justify-content: center; padding: 0 160px; transition: opacity .6s; }
  #rec-card h1 { font: 800 120px/1 Mukta, sans-serif; margin: 0 0 24px; }
  #rec-card p { font: 600 40px/1.3 Mukta, sans-serif; margin: 0; color: #E3EFE7; max-width: 1100px; }
  #rec-card small { display: block; margin-top: 48px; font: 600 26px/1.3 Mukta, sans-serif; color: #E3EFE7; opacity: .85; }
  #rec-cursor { position: fixed; z-index: 40; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; background: rgba(27,27,24,.22); border: 3px solid rgba(255,255,255,.9); box-shadow: 0 2px 6px rgba(0,0,0,.3); left: 380px; top: 860px; opacity: 0; transition: left .6s cubic-bezier(.3,.7,.2,1), top .6s cubic-bezier(.3,.7,.2,1), opacity .3s, transform .15s; pointer-events: none; }
  #rec-card.dark { background: #121411; }
  #rec-card .calls { display: flex; flex-direction: column; gap: 22px; width: 620px; }
  #rec-card .call { display: flex; align-items: center; gap: 28px; padding: 26px 34px; border-radius: 28px; background: #23262199; border: 2px solid #3A3D37; animation: rec-in .35s cubic-bezier(.3,.7,.2,1); }
  #rec-card .call .av { width: 92px; height: 92px; border-radius: 50%; background: #1F5E3B; display: grid; place-items: center; font: 800 44px Mukta, sans-serif; color: #fff; flex: none; }
  #rec-card .call b { display: block; font: 800 54px/1.05 Mukta, sans-serif; color: #fff; }
  #rec-card .call span { font: 600 26px Mukta, sans-serif; color: #9DA39A; }
  #rec-card .call i { margin-left: auto; width: 74px; height: 74px; border-radius: 50%; background: #2E9E5B; flex: none; animation: rec-pulse .9s infinite; }
  #rec-card .beta { position: absolute; left: 900px; right: 100px; top: 50%; transform: translateY(-50%); font: 800 60px/1.15 Mukta, sans-serif; color: #fff; }
  #rec-card .beta small { margin-top: 20px; font-size: 30px; color: #9DA39A; }
  @keyframes rec-in { from { opacity: 0; transform: translateY(30px) scale(.96); } }
  @keyframes rec-pulse { 50% { transform: scale(1.12); background: #39B86C; } }
  #rec-card .sms { width: 620px; box-sizing: border-box; padding: 30px 34px 34px; border-radius: 44px; background: #F4F1EA; color: #1B1B18; border: 10px solid #2A2C28; }
  #rec-card .sms header { font: 800 30px Mukta, sans-serif; padding-bottom: 14px; border-bottom: 2px solid #E4DED3; margin-bottom: 18px; }
  #rec-card .msg { font: 500 25px/1.35 Mukta, sans-serif; background: #fff; border-radius: 20px 20px 20px 6px; padding: 16px 20px; white-space: pre-line; animation: rec-in .4s; }
  #rec-card .msg.me { background: #D7EEDD; border-radius: 20px 20px 6px 20px; margin: 16px 0 0 120px; font-weight: 700; }
  #rec-card .msg mark { background: #E4DED3; border-radius: 6px; padding: 0 6px; }
  #rec-cursor.down { transform: scale(.78); background: rgba(27,27,24,.38); }
`});
await page.evaluate(() => {
  const add = (id, html = "") => { const d = document.createElement("div"); d.id = id; d.innerHTML = html; document.body.appendChild(d); return d; };
  add("rec-cap");
  add("rec-lower", "<b>Web demo</b> simulating the Android app. The real app is in the GitHub repo.");
  add("rec-cursor");
  const card = add("rec-card"); card.style.opacity = "0"; card.style.pointerEvents = "none";
});

const caption = (text, sub = "") => page.evaluate((t, s) => {
  const el = document.getElementById("rec-cap");
  el.style.opacity = "0";
  setTimeout(() => { el.innerHTML = t ? `${t}${s ? `<small>${s}</small>` : ""}` : ""; el.style.opacity = "1"; }, 350);
}, text, sub);
const card = (html) => page.evaluate((h) => {
  const c = document.getElementById("rec-card");
  if (h) c.innerHTML = h;
  c.style.opacity = h ? "1" : "0";
  document.getElementById("rec-lower").style.visibility = h ? "hidden" : "visible";
  document.getElementById("rec-cursor").style.visibility = h ? "hidden" : "visible";
}, html);

// ---------- helpers ----------
const S = () => page.evaluate(() => { const s = window.__batao.state; return { ...s, view: { ...s.view } }; });
async function until(pred, label, timeout = 40000) {
  const start = Date.now();
  for (;;) {
    const s = await S();
    if (pred(s)) return s;
    if (Date.now() - start > timeout) throw new Error(`timeout: ${label} (bubble="${s.bubble}", view=${s.view.kind})`);
    await sleep(60);
  }
}
const quiet = (label) => until((s) => !s.say, label);
const listening = (label) => until((s) => s.listen, label);

async function tap(selector, { hold = 300 } = {}) {
  await page.waitForSelector(selector, { visible: true });
  const box = await (await page.$(selector)).boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.evaluate((x, y) => { const c = document.getElementById("rec-cursor"); c.style.opacity = "1"; c.style.left = x + "px"; c.style.top = y + "px"; }, x, y);
  await sleep(hold);
  await page.evaluate(() => document.getElementById("rec-cursor").classList.add("down"));
  await sleep(140);
  await page.click(selector);
  await page.evaluate(() => document.getElementById("rec-cursor").classList.remove("down"));
  await sleep(250);
}
const hideCursor = () => page.evaluate(() => { document.getElementById("rec-cursor").style.opacity = "0"; });
const tapTarget = (id) => tap(`[data-target="${id}"] > button, [data-target="${id}"] > input`);

/** The shopkeeper speaks: live transcript fills word by word over the clip's length, then the final transcript. */
let who = "user"; // which family member is holding the phone
async function user(text, { heard = text } = {}) {
  await listening(`listening for "${text}"`);
  await sleep(150);
  const { ms } = await synth(who, text);
  await page.evaluate((r, t) => window.__log(r, t), who, text);
  const words = text.replace(/[.?!]$/, "").split(" ");
  for (let i = 1; i <= words.length; i++) {
    await page.evaluate((p) => window.__batao.partial(p), words.slice(0, i).join(" "));
    await sleep(ms / words.length);
  }
  await sleep(120);
  await page.evaluate((h) => window.__batao.heard(h), heard);
}
async function narrator(text) { await voice("narrator", text); }
/** Any voice outside the app (narrator, a relative on a call). Waits for the clip to finish. */
async function voice(role, text, { wait = true, lang = "hi" } = {}) {
  const { ms } = await synth(role, text, { lang });
  await page.evaluate((r, t) => window.__log(r, t), role, text);
  if (wait) await sleep(ms);
  return ms;
}
async function sfx(name) { const { ms } = await synth("sfx", name); await page.evaluate((n) => window.__log("sfx", n), name); return ms; }
const yes = async () => { await until((s) => s.showYesNo && s.listen, "yes/no"); await user("Haan."); };
const no = async () => { await until((s) => s.showYesNo && s.listen, "yes/no"); await user("Nahi."); };

// ---------- the film ----------
// Frames come from CDP with their real timestamps (Puppeteer's screencast drops idle time, which breaks audio sync).
let rec = null;
const frames = [];
if (!COLLECT) {
  rmSync(`${OUT}frames`, { recursive: true, force: true });
  mkdirSync(`${OUT}frames`, { recursive: true });
  const cdp = await page.createCDPSession();
  cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
    const n = frames.length;
    frames.push({ file: `frames/${String(n).padStart(6, "0")}.jpg`, ts: Date.now(), chrome: metadata.timestamp * 1000 });
    writeFileSync(`${OUT}${frames[n].file}`, Buffer.from(data, "base64"));
    try { await cdp.send("Page.screencastFrameAck", { sessionId }); } catch { /* closing */ }
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  rec = { stop: () => cdp.send("Page.stopScreencast") };
  await sleep(500);
}
t0 = Date.now();
timeline.length = 0;

try {
  // ---------- film helpers ----------
  /** End a scene the moment the app starts its next line: reset, and leave that line out of the soundtrack. */
  const cutAt = async (re, label) => {
    await until((s) => s.say && re.test(s.say.text), label);
    await page.evaluate(() => window.__batao.reset());
    for (let i = timeline.length - 1; i >= 0; i--) if (timeline[i].role === "guide" && re.test(timeline[i].text)) { timeline.splice(i, 1); break; }
    await hideCursor(); await sleep(250);
  };
  /** A deliberate silent beat that build.mjs's dead-air trim must keep. */
  const hold = async (ms) => { timeline.push({ t: Date.now() - t0, role: "hold", text: "", ms }); await sleep(ms); };
  const setCard = (html, dark = false) => page.evaluate((h, d) => {
    const c = document.getElementById("rec-card");
    c.classList.toggle("dark", d);
    if (h) c.innerHTML = h;
    c.style.opacity = h ? "1" : "0";
    document.getElementById("rec-lower").style.visibility = h ? "hidden" : "visible";
    document.getElementById("rec-cursor").style.visibility = h ? "hidden" : "visible";
  }, html, dark);
  const addCall = (name) => page.evaluate((n) => {
    document.querySelector("#rec-card .calls").insertAdjacentHTML("beforeend",
      `<div class="call"><span class="av">${n[0]}</span><div><b>${n}</b><span>Incoming call…</span></div><i></i></div>`);
  }, name);
  /** Jump the WhatsApp-photo guide to a step (a film cut back to Maa); `speak` lets the app say that step. */
  const helpAt = (step, speak = false) => page.evaluate((k, sp) => {
    const a = window.__batao; a.reset(); a.guiding = true;
    a.set({ phase: "guiding", view: { kind: "help", topic: "wa_photo", step: k, finished: false } });
    if (sp) a.helpSay(); else { a.lastStep = ["WhatsApp kholiye. Jisko bhejna hai, unki chat kholiye.", "Neeche likhne ki jagah ke paas pin ya camera ka nishaan dabaiye.", "Gallery dabaiye aur photo chuniye.", "Hare teer wala button dabaiye. Photo chali jayegi."][k]; a.set({ bubble: a.lastStep }); }
  }, step, speak);
  /** Film cut, placed exactly at the start of a voice line (so no voice can run across it). */
  const lineStart = async (re, label) => {
    for (const start = Date.now(); ; await sleep(30)) {
      const e = [...timeline].reverse().find((x) => x.role === "guide" && re.test(x.text));
      if (e) return e.t - 10;
      if (Date.now() - start > 40000) throw new Error(`timeout: ${label}`);
    }
  };
  const filmCut = (from, to) => timeline.push({ t: from, role: "cut", text: "", ms: to - from });
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const chapter = (n, title) => setCard(`<p style="font:800 30px Mukta,sans-serif;letter-spacing:4px;color:#F3C77E;margin:0 0 18px">${n}</p><h1 style="font-size:96px">${title}</h1>`);

  // ---------- 0:00 hook: Papa calls three times (his questions on screen; ringtone only) ----------
  const ask = (q) => page.evaluate((t) => { document.querySelector("#rec-card .beta").innerHTML = t; }, q);
  await setCard(`<div class="calls"></div><div class="beta"></div>`, true);
  await sleep(600);
  await addCall("Papa"); await sfx("ring"); await sleep(700);
  await ask("“Beta, ek minute... WhatsApp pe photo kaise bhejte hain?”"); await hold(2600);
  await addCall("Papa"); await sfx("ring"); await sleep(700);
  await ask("“Beta, ye bill ka button kahan hai?”"); await hold(2200);
  await addCall("Papa"); await sfx("ring"); await sleep(700);
  await ask("“Beta, phone phir atak gaya. Ab kya karun?”"); await hold(2400);

  // ---------- 0:18 the problem, the product ----------
  await setCard(`<p style="font-size:58px;font-weight:800;color:#fff;max-width:1250px">Every family has a tech support person.</p><p style="font-size:58px;font-weight:800;color:#9DA39A;max-width:1250px;margin-top:20px">Most families don't have one nearby.</p>`, true);
  await voice("voiceover", "Every family has someone who gets these calls. Most families don't have that someone nearby.", { lang: "en" });
  await hold(600);
  await setCard(`<h1>Batao Kaise</h1><p>Speak, and your phone shows you how.</p><small>The product is the way in: speak, check, press.</small>`);
  await caption("");
  await voice("voiceover", "So we put one inside the phone. It listens in Hindi, shows exactly where to press, and never gets tired of the question.", { lang: "en" });
  await hold(500);

  // ---------- 0:35 Maa: how it listens ----------
  await chapter("1 · IT LISTENS", "Papa’s first question");
  await hold(1400);
  who = "user";
  await caption("One big button. No menus, no typing.", "Speak in Hindi or Hinglish.");
  await setCard(null); await sleep(700);
  await tap(".mic"); await hideCursor();
  await user("umm");
  await caption("Not sure what to say? Too noisy?", "It never guesses. It asks again, then shows pictures.");
  await listening("noisy retry");
  await user("umm");
  await until((s) => s.showPictures, "pictures"); await quiet("tasveer"); await sleep(400);
  await tap(".pic:nth-child(4)"); await hideCursor(); // Phone madad
  await until((s) => s.listen && s.view.kind === "help", "picker");
  await caption("Then he just says it.", "It repeats what it heard. Nothing happens before “Haan”.");
  await user("WhatsApp par photo kaise bhejun?");
  await yes();
  await until((s) => s.view.kind === "help" && s.view.topic, "help");
  await caption("One step at a time.", "He does each step himself, then taps “Ho gaya”.");
  await quiet("step 1"); await sleep(300);
  await tap(".choices .btn-yes"); await hideCursor();
  await cutAt(/^Neeche likhne/, "step 2"); // we come back to Papa at step 2

  // ---------- 1:05 Dadaji: it points, you press ----------
  await chapter("2 · IT POINTS. YOU PRESS.", "Papa’s bill");
  await hold(1400);
  await caption("It reads the bill aloud,", "number by number, in Hindi.");
  await setCard(null); await sleep(600);
  await tap(".mic"); await hideCursor();
  await user("Bijli ka bill bharna hai.");
  await yes();
  await until((s) => s.view.kind === "bill" && !s.view.loading, "bill");
  const dateFrom = await lineStart(/aakhri tareekh/, "date line");   // film cut: the due date
  filmCut(dateFrom, await lineStart(/^Bharne ka tarika/, "bharne"));
  await yes(); // Bharne ka tarika bataun?
  await until((s) => s.view.kind === "pay", "pay");
  await caption("It points. You press.", "A highlight on the exact button. It never taps for you. (Demo Pay: a dummy app, no real money.)");
  await quiet("bills line"); await tapTarget("bills_tile");
  await until((s) => s.view.highlight === "electricity_tile", "electricity"); await quiet("electricity line"); await tapTarget("electricity_tile");
  // film cut: typing the account number and "Continue" (from the account line to the Pay line)
  const typingFrom = await lineStart(/^Is dabbe mein account/, "account line");
  await until((s) => s.view.highlight === "account_field", "account"); await quiet("account line");
  await tapTarget("account_field");
  await page.type("#account_field", "451277883301", { delay: 40 });
  await until((s) => s.view.highlight === "continue_btn", "continue"); await quiet("continue line"); await tapTarget("continue_btn");
  await until((s) => s.view.highlight === "pay_btn", "pay btn");
  filmCut(typingFrom, await lineStart(/^Rakam .*Pay/, "pay line"));
  await quiet("pay line"); await tapTarget("pay_btn"); await hideCursor();
  await until((s) => s.view.screen === "pin", "pin");
  await caption("On the PIN screen, it steps back.", "Your PIN stays yours.");
  await quiet("pin line");
  await tap("#pin_field"); await page.type("#pin_field", "1234", { delay: 260 });
  await tap(".pin .pay-primary"); await hideCursor();
  await until((s) => s.view.screen === "success", "success");
  await caption("Paid by Papa, on his own phone.");
  await quiet("shabaash"); await sleep(600);
  await page.evaluate(() => window.__batao.reset()); await sleep(200);

  // ---------- 2:15 Maa again: stuck -> Rescue Circle (guided inside WhatsApp) ----------
  await chapter("3 · IT GETS HELP", "Papa’s phone, stuck again");
  await hold(1300);
  await setCard(null);
  await helpAt(1, true);
  await caption("Stuck? “Nahi ho raha.”", "It doesn’t guess. It writes to someone he trusts.");
  await quiet("step 2"); await sleep(300);
  await tap(".choices .btn-no"); await hideCursor();
  await caption("Built from the task, not a screenshot:", "the exact step, with OTPs, PINs and numbers removed.");
  await yes(); // Bhej doon?
  await caption("Even inside WhatsApp, it shows the button.", "Mock share sheet in the web demo.");
  await until((s) => s.view.highlight === "share_whatsapp", "share");
  const summary = (await S()).view.summary;
  await quiet("whatsapp line"); await tapTarget("share_whatsapp");
  await until((s) => s.view.highlight === "send", "send"); await quiet("send line");
  await tapTarget("send"); await hideCursor();
  await until((s) => s.view.stage === "sent", "sent"); await quiet("sent line"); await sleep(300);

  // the beta's phone (a mock: the app has no reply feature)
  await setCard(`<div class="sms"><header>Papa</header><div class="msg">${esc(summary)}</div></div><div class="beta">One clear message,<br>not ten calls.<small>The beta’s phone (mock)</small></div>`, true);
  await sfx("ding"); await sleep(700);
  await voice("voiceover", "One clear message instead of ten calls. Exactly where he is stuck, with his numbers removed.", { lang: "en" });
  await page.evaluate(() => document.querySelector("#rec-card .sms").insertAdjacentHTML("beforeend", `<div class="msg me">Papa, likhne ki jagah ke paas 📎 wala nishaan. Wahi dabao.</div>`));
  await sfx("ding"); await hold(1800);

  // Papa finishes it himself
  await helpAt(3);
  await caption("Papa finishes it himself.");
  await setCard(null); await sleep(1000);
  await tap(".choices .btn-yes"); await hideCursor();
  await until((s) => s.view.finished, "finished"); await quiet("shabaash");
  await caption("“Ho gaya. Khud kar liya.”", "Papa, step 4 of 4.");
  await hold(2200);

  // ---------- 2:40 the point, proof, try it ----------
  await page.evaluate(() => window.__batao.reset());
  await caption("Bills. Schemes. Phone help. Udhaar.", "These are just the first doors. The way in is the product.");
  await sleep(500);
  await voice("voiceover", "Bills, schemes, phone help, udhaar: these are just the first doors. The product is the way in.", { lang: "en" });
  await setCard(`<h1 style="font-size:92px">Real build, recorded live.</h1><p>27 test phrases in Hindi + Hinglish pass: accents, code-mixing, noise words, wrong names.</p><small>Understanding is rule-based and runs offline. Voices in this film are dubbed.</small>`);
  await hold(3000);
  await setCard(`<h1>Batao Kaise</h1><p>Try it in Chrome. No login.</p><small>demo-batao-kaise.vercel.app</small>`);
  await voice("voiceover", "बताओ कैसे। अपने फ़ोन पर, ख़ुद से।");
  await hold(1800);
} catch (e) {
  console.error("FAILED:", e.message);
  await page.screenshot({ path: `${OUT}record-failure.png` });
  process.exitCode = 1;
}

const total = Date.now() - t0;
if (rec) await rec.stop();
await browser.close();

if (COLLECT) {
  writeFileSync(`${OUT}app_lines.json`, JSON.stringify([...spoken], null, 1));
  console.log(`collected ${spoken.size} app lines`);
} else {
  const missing = [...spoken].filter((t) => !(t in sayMs));
  writeFileSync(`${OUT}timeline.json`, JSON.stringify({ total, events: timeline }, null, 1));
  // ffconcat list: each frame lasts until the next one; times relative to t0 (frames before t0 are skipped).
  const rel = frames.map((f) => ({ ...f, t: f.ts - t0 })).filter((f, i, a) => i === a.length - 1 || a[i + 1].t > 0);
  let list = "ffconcat version 1.0\n";
  for (let i = 0; i < rel.length; i++) {
    const start = Math.max(0, rel[i].t), end = i + 1 < rel.length ? rel[i + 1].t : total;
    if (end - start <= 0) continue;
    list += `file '${rel[i].file}'\nduration ${((end - start) / 1000).toFixed(4)}\n`;
  }
  list += `file '${rel[rel.length - 1].file}'\n`;
  writeFileSync(`${OUT}frames.ffconcat`, list);
  const drift = frames.filter((_, i) => i % Math.max(1, Math.floor(frames.length / 8)) === 0).map((f) => `${((f.ts - t0) / 1000).toFixed(1)}s:${(f.ts - f.chrome).toFixed(0)}ms`);
  console.log(`${frames.length} frames captured; receipt minus chrome timestamp: ${drift.join(" ")}`);
  console.log(`recorded ${(total / 1000).toFixed(1)}s, ${timeline.length} voice events${missing.length ? `; ${missing.length} app lines had no audio (run collect again): ${missing.join(" | ")}` : ""}`);
}

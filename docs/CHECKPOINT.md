# Checkpoint (2026-11-27, ~03:15)

## Scope (user decision, final)
ONE core voice workflow, delivered as a **web demo** (no Android build needed). Submission = public GitHub code that runs with no keys,
a YouTube video (≤ 3 min), `docs/deck.pdf`, and a live Vercel link. The workflow's three skills: udhaar, bill (read + guided Demo Pay), Rescue Circle.
Schemes and phone madad were added to the web demo on 2026-11-27 (user request). The Android code (`app/`, `demo-upi/`) is a frozen reference implementation, untested on a device.

## Panes (tmux: %0 = pane 1, %1 = pane 2; both run in ~/projects/BK and share one working folder)
- Pane 1: engine + tests, README, CI, deck, demo script, this file. Pane 2: UI, assets, video, Vercel deploy.
- Pull with `git pull --rebase --autostash origin main && git push`. Never force-push.

## Submission status
| Deliverable | Status |
|---|---|
| Public GitHub code, runs with no keys | **Done**: https://github.com/snackonodin/batao-kaise. CI green (19 tests + build). |
| Demo video ≤ 3 min | **Done**: `docs/video/batao-kaise-demo.mp4` (1:47, re-cut 2026-11-29 with home tiles, schemes, phone madad; 1080p, ElevenLabs voices, recorded from the real build). **You upload it to YouTube** (public or unlisted), then paste the link into the README line 5. |
| Pitch deck PDF | **Done**: `docs/deck.pdf` (10 slides: problem, users, workflow, guide, Rescue Circle, dependencies, safety, launch plan, ask). |
| Live link (optional) | **Done.** https://demo-batao-kaise.vercel.app (demo form: https://demo-batao-kaise.vercel.app/demo_form.html). Redeploy: `cd web-demo && npx vercel --prod --yes`. |

## Final report: every feature
| Feature | Status |
|---|---|
| Mic → "Batao, kya karna hai?" → speak → read-back → Haan → act | **Working** (browser Web Speech hi-IN + speechSynthesis; checked by hand in Chrome on the production build) |
| Typing / clicking a phrase instead of speaking | **Working** (fallback) |
| Hindi/Hinglish parsing: Devanagari, synonyms, spoken numbers | **Working**, rule-based; 20 test phrases pass |
| Hindi voice pronunciation: Hinglish lines spoken as Devanagari (screen stays Hinglish) | **Working** (2026-11-27): `hi_lexicon.json` (~400 words, shared by app and web) + rules for unknown names; tests fail if any spoken word is missing from the lexicon. Not yet listened to on a device. Web demo: the 66 lines its workflows say are pre-rendered with the video's ElevenLabs voice (`web-demo/public/voice/`, `scripts/video/demo_voice.mjs`); other lines (new names, other amounts) use the browser voice, Google हिन्दी preferred |
| Udhaar add/repay, similar names asked about, new names confirmed, >₹2000 second check | **Working**, stored in the browser (localStorage) |
| "Kiska kitna baaki" balances read aloud | **Working** |
| Reminder: WhatsApp draft + UPI QR, user presses Send | **Working**; the WhatsApp screen is a **mock** |
| Bill read-aloud with coloured boxes, account read in groups, "Saaf nahi" when unclear | Parser **working**; OCR text of the sample bill is **precomputed** (mocked OCR) |
| Guided Demo Pay: highlights each button, wrong-screen recovery, steps back at PIN, PIN never stored | **Working** on a **mock** bank app |
| Rescue Circle: summary from task state, redaction, edit, "Bhej doon?", share | **Working**; the share target is a **mock** |
| Sarkari yojana (web demo): 2 questions → up to 3 matching central schemes, read aloud, how to apply | **Working** (2026-11-27); scheme facts are the stable basics, every card says to confirm officially. Not in the Android app |
| Phone madad (web demo): 12 common phone problems, step by step, "Ho gaya" to advance; others → Rescue Circle | **Working** (2026-11-27); steps are generic Android. Not in the Android app |
| Home screen: 4 tiles (Yojana, Udhaar, Phone mein dikkat, Bill) that branch into their own choices; taps skip the read-back | **Working** (2026-11-27) |
| Demo on a real phone: full-screen app layout, installable (manifest + icons), audio unlocked on first tap | **Working** in a 360×740 viewport; not yet tried on a physical iPhone/Android |
| Noise / silence / two Nahi → picture buttons; ruko, phir se, peeche, naya kaam | **Working** |
| Wispr Flow speech, LLM intent | **Not built** (stubs) |
| Android app (`app/`, `demo-upi/`) | Builds, 35 unit tests pass (JDK 21; Gradle 8.11 does not run on the installed JDK 26); **untested on a device**; not part of the demo |

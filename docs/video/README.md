# Demo video

`batao-kaise-demo.mp4`: 1:47, 1920x1080, recorded from the real web demo (production build), not mocked up.

Scenes: title → home tiles → bill by voice (read-back, read aloud) → Sarkari yojana from its tile (Kheti, age 45, three schemes) →
phone madad by voice (WhatsApp photo) → "Nahi ho raha" → Rescue Circle summary → udhaar by voice → outro with the live link.
Scenes end the moment the app starts its follow-up question (that line is left out of the soundtrack), and `build.mjs`
shortens any silence over `MAX_GAP` ms (default 1800; this cut used 1300).

- Footage: `scripts/video/record.mjs` runs `docs/demo-script.md` scene by scene in headless Chrome. The "user" speaks through
  the engine's own speech inputs (live transcript, then the final transcript), and taps are real clicks shown by a touch dot.
- Voices: ElevenLabs `eleven_v4`, Hindi (`language_code: hi`). App = Bella, shopkeeper = Bill, narrator = George
  (premade voices). Every app line is the engine's exact text; each is held on screen exactly as long as its audio.
- Captions and the lower-third "Web demo simulating the Android app" are drawn in the page while recording.
  No AI-generated footage. The planned "Illustrative" intro clip is replaced by a plain title card (no Higgsfield key).
- Older notes (2:59 cut): schemes were cut then. The misheard name and the similar-name check are one udhaar
  scene ("Rakesh" → Nahi → "Ramesh" → "Ramesh Kumar ya Ramesh Yadav?"). "Atak gaya" is reached from the picture buttons
  after the noise retry.

Rebuild (needs `ELEVENLABS_API_KEY` in the repo's `.env`; clips are cached in `scripts/video/out/audio`):

```sh
cd web-demo && npm run build && npx vite preview --port 5180 &
cd scripts/video && npm ci
node record.mjs collect   # every line the app says
node record.mjs           # timed recording + timeline
MAX_GAP=1300 node build.mjs   # mix voices, trim dead air, encode docs/video/batao-kaise-demo.mp4
```

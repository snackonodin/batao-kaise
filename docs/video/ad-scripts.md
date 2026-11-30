# Batao Kaise: three ad scripts + judge's critique

Brief: re-cut the demo as a product ad, not a walkthrough. Open on technology illiteracy. Present the app as a finished
product with one workflow and one feel, and list its features as features, plus "and whatever else you need".
Target length 2:00 to 2:30, hard cap 3:00.

Production notes that apply to all three:
- Every **APP** shot can be recorded with the existing pipeline (`scripts/video/record.mjs`): real web demo, ElevenLabs
  voices, captions drawn in the page. Nothing below needs features that don't exist.
- **B-ROLL** shots (people, a shop, a village) are optional. Without them, use a title card or a full-bleed phone shot.
  Do not use AI-generated people presented as real users.
- Spoken lines are Hindi/Hinglish (voice actors), on-screen supers are English so judges can follow.
- Any number on screen must be sourced before the cut goes out (see "Stats to verify" at the end).

---

## Script A: "The Launch" (keynote-style product ad), ~2:10

Tone: calm, confident, Apple-keynote pacing. One narrator in English with Hindi app audio underneath. Lots of white
space, one idea per shot.

| Time | Visual | Audio |
|---|---|---|
| 0:00 | Black. White text types on: **"Crores of Indians own a smartphone. Most were never shown how to use it."** | Silence, then a single phone notification sound. |
| 0:07 | Close-up: an old thumb hovering over a crowded payment app, not pressing anything. (B-ROLL or a slow pan across a busy home screen.) | NARRATOR: "The phone did its job. It reached them. Nobody taught them what to do next." |
| 0:15 | Card: green background. **Batao Kaise** / "Speak, and your phone shows you how." | NARRATOR: "So we built the teacher into the phone." |
| 0:21 | APP: home screen, four tiles, big mic button. Slow push-in. | NARRATOR: "One button. Four doors. Your language." |
| 0:27 | APP: tap mic. "Batao, kya karna hai?" | APP (Hindi): "Batao, kya karna hai?" |
| 0:30 | APP: user speaks, live transcript fills in. | USER: "Bijli ka bill bharna hai." |
| 0:33 | APP: read-back bubble, Haan/Nahi buttons. Super: **It always checks first.** | APP: "Bijli ka bill bharna hai. Sahi?" USER: "Haan." |
| 0:38 | APP: bill card, fields light up one by one. Super: **Reads your bill aloud, digit by digit.** | APP reads the amount and due date. |
| 0:46 | APP: Demo Pay, highlight ring moves Bills → Electricity → Pay. Super: **Shows you where to tap. Never taps for you.** | NARRATOR: "It points. You press. And at the PIN screen, it steps back." |
| 0:55 | APP: PIN screen, guide fades out. | APP: "Ye aap khud daaliye." |
| 0:58 | Feature beat 2. APP: Sarkari Yojana tile → Kheti → age 45 → three scheme cards. Super: **Finds government schemes you qualify for.** | NARRATOR: "Two questions, and it tells you which schemes are yours, what papers to carry, and where to go." |
| 1:12 | Feature beat 3. APP: "WhatsApp par photo kaise bhejun?" → step 1 card. Super: **Fixes everyday phone problems, one step at a time.** | USER: "WhatsApp par photo kaise bhejun?" APP: step 1. |
| 1:20 | APP: user taps "Nahi ho raha" → Rescue Circle summary with redacted lines. Super: **Stuck? It calls in someone you trust, with your OTPs and PINs removed.** | NARRATOR: "And when you're stuck, it doesn't leave you alone. It tells someone you trust exactly where you are." |
| 1:35 | Feature beat 4. APP: "Ramesh Kumar ko do sau udhaar" → "Ramesh Kumar ya Ramesh Yadav?" → saved. Super: **A khata that listens.** | USER / APP exchange. NARRATOR: "For the shopkeeper, a notebook you talk to. Reminders go out with a UPI QR." |
| 1:50 | Fast montage of all four tiles, then the mic. Super: **Bills. Schemes. Phone help. Udhaar. And whatever you need next.** | NARRATOR: "Bills, schemes, phone help, udhaar. And for everything else, just ask." |
| 2:00 | Card: **Batao Kaise** / "Apne phone par, khud se." / demo-batao-kaise.vercel.app | NARRATOR (Hindi): "Batao Kaise. Apne phone par, khud se." |
| 2:10 | End. | |

---

## Script B: "Ek Din" (a day in one shopkeeper's life), ~2:25

Tone: warm, slice-of-life. No narrator lecturing; the shopkeeper (voiced) carries it and the app talks back. Supers do
the explaining. Structured as morning → noon → evening.

| Time | Visual | Audio |
|---|---|---|
| 0:00 | Card, handwritten font on cream: **"In India, owning a phone and knowing how to use it are two very different things."** | Street ambience, a kirana shutter rolling up. |
| 0:07 | B-ROLL or illustration: a small shop at dawn. Super: **Sunita, 52. Kirana store. Has a smartphone. Uses it for calls.** | SUNITA (V.O., Hindi): "Phone toh hai. Par bill bharna, form bharna... har baar kisi ko bulana padta hai." |
| 0:18 | Card: **Batao Kaise.** | Single chime. |
| 0:20 | **SUBAH (morning).** APP: tap mic. | SUNITA: "Bijli ka bill bharna hai." |
| 0:24 | APP: read-back → Haan → bill card read aloud → Demo Pay highlight → PIN step-back. Super: **She pays it herself. The app only points.** | APP lines from the real flow, trimmed. |
| 0:48 | **DOPAHAR (noon).** APP: udhaar by voice, the "Ramesh Kumar ya Ramesh Yadav?" check, saved. Then "Kiska kitna baaki hai?" reads top balances. Super: **Her khata, by voice.** | SUNITA: "Ramesh Kumar ko do sau udhaar." APP: "Ramesh Kumar ya Ramesh Yadav?" SUNITA: "Kumar." |
| 1:08 | APP: reminder draft with UPI QR, she presses Send. Super: **Polite reminders. She presses Send.** | APP reads the reminder draft. |
| 1:18 | **SHAAM (evening).** APP: Sarkari Yojana tile → Dukaan → age → scheme cards (Mudra, SVANidhi, Shram Yogi). Super: **Schemes she didn't know she qualified for.** | SUNITA: "Mere liye koi yojana hai?" APP reads the first card. |
| 1:38 | APP: "Phone mein dikkat" → "Net nahi chal raha" → steps → "Nahi ho raha" → Rescue Circle. Super: **When nothing works, her son gets a clear message. Her PIN never leaves the phone.** | APP: "Bhej doon?" SUNITA: "Haan." |
| 1:58 | Split screen: the son's phone receiving the redacted summary (mock share sheet). | Soft notification sound. |
| 2:03 | Montage of the four tiles. Super: **Bills. Schemes. Phone help. Udhaar. Whatever comes next.** | SUNITA: "Ab main khud karti hoon." |
| 2:12 | Card: **Batao Kaise** / "Apne phone par, khud se." / link | NARRATOR (Hindi): "Batao Kaise. Apne phone par, khud se." |
| 2:25 | End. | |

---

## Script C: "Beta, Ek Minute" (the family tech-support problem), ~2:15

Tone: opens funny and recognisable, turns warm. The hook is a universal Indian-family moment: the one relative who gets
called for every phone problem. The product's pitch is "you don't have to be that call anymore, and they don't have to
wait for you."

| Time | Visual | Audio |
|---|---|---|
| 0:00 | Black. Text: **"Hundreds of millions of Indians are online. Most of them learned from whoever was nearby."** | Phone rings. |
| 0:06 | Phone screen: incoming call, "Maa" / "Dadaji" / "Mausi", one after another, fast. | Ringtone loops, each a little faster. |
| 0:10 | Text over the calls: **"Beta, ek minute..."** | MAA (V.O.): "Beta, ek minute, ye WhatsApp pe photo kaise bhejte hain?" DADAJI (V.O.): "Bill ka button kahan hai?" MAUSI (V.O.): "Mujhe koi yojana milti hai kya?" |
| 0:18 | Freeze. Text: **"Every family has a tech support person. Most families don't have one nearby."** | Ringing cuts to silence. |
| 0:25 | Card: **Batao Kaise** / "Speak, and your phone shows you how." | NARRATOR: "So we put one inside the phone. One that speaks their language and never gets tired of the question." |
| 0:33 | APP: Maa's question, answered. "WhatsApp par photo kaise bhejun?" → read-back → step-by-step cards, "Ho gaya" to move on. Super: **12 everyday phone problems, one spoken step at a time.** | Real app audio. |
| 0:50 | APP: Dadaji's question. Bill by voice → read aloud → Demo Pay highlight → PIN step-back. Super: **It points. You press. Your PIN stays yours.** | APP: "Ye aap khud daaliye." |
| 1:10 | APP: Mausi's question. Sarkari Yojana → two questions → scheme cards with papers and where to apply. Super: **The schemes you're owed, in two questions.** | APP reads the first scheme. |
| 1:27 | APP: a kirana shopkeeper (fourth voice) logs udhaar by voice, name check, reminder with UPI QR. Super: **And for the shop, a khata you talk to.** | USER: "Ramesh Kumar ko do sau udhaar." |
| 1:42 | APP: Maa again, step 3 fails → "Nahi ho raha" → Rescue Circle summary, OTP and number shown as removed → "Bhej doon?" → Haan. | APP reads the summary. |
| 1:52 | The original "beta" phone: one message arrives instead of a call. It says exactly which step she's on. Super: **And when they're stuck, you get one clear message, not ten calls.** | NARRATOR: "And when it's something new, it doesn't guess. It tells you exactly where they are." |
| 2:02 | Four tiles + mic. Super: **Bills. Schemes. Phone help. Udhaar. And whatever they ask next.** | NARRATOR (Hindi): "Batao Kaise. Apne phone par, khud se." |
| 2:10 | Card with link. | |
| 2:15 | End. | |

---

## Judge's critique (YC-style hackathon panel)

I'm judging these the way a YC partner judges a demo video: in the first 10 seconds, do I know who it's for and why
they care? By the end, do I believe this exists and works? Is there an insight here that someone else hasn't had? A
hackathon video is also a demo: if the ad hides the product, it loses.

### Script A: "The Launch"

**Works**
- Cleanest feature communication of the three. Every feature gets one shot, one super and one sentence. A tired judge
  on video 40 of 60 can follow it with the sound off.
- "It points. You press." and the PIN step-back are the strongest beats in any script. That's the safety insight, and
  it's what separates this from "an AI that does things on your phone", which judges have seen fifty times.
- Producible today with almost no B-roll.

**Doesn't**
- The keynote tone fights the audience. Polished English narration about rural Hindi speakers puts the founders in the
  frame instead of the user. It feels like an ad *about* the user, not *for* them.
- The opening line is a statement, not a hook. "Crores of Indians own a smartphone..." is true and forgettable; I've
  heard a version of it in every Bharat-focused pitch.
- No character, so no stakes. I learn the features but I don't care whether they work.
- "And for everything else, just ask" overclaims. The product routes unknown tasks to the Rescue Circle; it does not
  answer anything you ask. A judge who opens the demo and asks something off-script will notice. Change it to "and
  for everything else, it gets you help."

**Score: 7/10.** Clear, safe, a bit generic.

### Script B: "Ek Din"

**Works**
- Best emotional arc. A named person, a day, a closing line in her voice ("Ab main khud karti hoon"). That line is the
  thesis of the product, said by the user. Best ending of the three.
- Shows the product as part of a routine, which is exactly the "feels like a product" ask. You see it used three times
  in one day, so it reads as a habit, not a trick.
- Udhaar plus schemes for a shopkeeper is a coherent wedge. A judge can picture the first 1,000 users.

**Doesn't**
- It needs a real person on screen, and you don't have that footage. Without B-roll, "Sunita, 52" is a name on a card
  and the whole arc goes flat. If you fake her with AI footage, a sharp judge will catch it and it costs you trust.
- Slowest start. 20 seconds before the product appears is too long for a judging queue.
- At 2:25, it's the longest, and the noon and evening blocks feel like a feature checklist dressed as a story.
- "Phone mein dikkat" for a shopkeeper whose son then fixes it slightly undercuts "Ab main khud karti hoon".

**Score: 6.5/10 as written. 8.5/10 with real footage of a real user.**

### Script C: "Beta, Ek Minute"

**Works**
- Best hook by far. Every judge with Indian parents has *been* the "beta, ek minute" person; every judge without them
  gets it in two seconds. It's funny, it's specific, and it reframes the problem from "rural illiteracy" (abstract,
  charity-coded) to "the family tech-support tax" (concrete, felt, and big).
- The structure does real work: three relatives' questions become three features, so the feature list never feels like
  a list. It answers its own setup.
- It makes the Rescue Circle the climax instead of a footnote. "One clear message, not ten calls" is the most
  differentiated thing in the product, and it's the hardest for a judge to wave away as "ChatGPT can do that".
- Implies a second customer (the child in the city who'd install it for their parents), which is the distribution
  answer a YC judge is quietly asking about.
- Producible with the current pipeline: phone-call screens and voices are UI and audio, no actors.

**Doesn't**
- Four voices (Maa, Dadaji, Mausi, shopkeeper) is one too many. The udhaar beat breaks the "family" frame. Either cut
  it or make Mausi the shopkeeper.
- The opening stat line is weaker than the ringing phone. Consider starting on the ring and putting the stat at 0:18.
- Risk of reading as "for the kids" rather than "for the user". The last line has to come back to the user's
  independence, which the Hindi tagline does.

**Score: 8.5/10.**

### What every script is missing, judged as a YC submission

1. **Proof it's real.** Keep the lower-third "Web demo simulating the Android app" or a one-second "real build, real
   audio, no mock-ups" card. An ad that looks too polished makes judges assume it's a Figma prototype.
2. **One number that's yours.** Even "27 test phrases across accents and code-mixing pass" or "works offline, rule-based,
   no API key" beats a population stat everyone else also uses.
3. **Why now.** A single super: "Hindi speech recognition now runs on a ₹8,000 phone" (verify) gives the "why didn't
   this exist before" answer.
4. **The ask, or the next step.** Last card: link plus "Try it in Chrome, no login." Lower the friction for the judge to
   actually click.

### Recommendation

Shoot **C**, borrow two things from the others:
- From A: one super per feature, and the "It points. You press." line verbatim.
- From B: end on the user, not the narrator. Have Maa say "Ho gaya. Khud kar liya." before the tagline card.

Cut the udhaar beat to 8 seconds or fold it into Mausi, and you land at about 2:05.

---

## Stats to verify before any number goes on screen

Don't ship an on-screen figure from memory. Candidates to source, with the original report linked in the README:
- Smartphone or internet users in India (TRAI, IAMAI-Kantar "Internet in India" report).
- Share of rural adults who can perform basic digital tasks (NSS 75th round, or MoSPI's CAMS survey on ICT skills).
- Scheme take-up gaps (e.g. eligible vs. enrolled for PM-KISAN or Ayushman Bharat).

If a figure can't be sourced in time, use the wording in the scripts above, which makes no numeric claim.

---

## Final cut: "Beta, Ek Minute" (C + the best of A and B), ~2:08

Script C, with "It points. You press." from A, an ending in the user's own voice from B, and the four missing
pieces from the critique (proof it's real, our own number, the next step, no overclaim). Mausi is the shopkeeper,
so the udhaar beat stays inside the family. Recorded by `scripts/video/record-ad.mjs`.

| Time | Visual | Audio |
|---|---|---|
| 0:00 | Black. The phone rings. Incoming call: **Maa**. | Ringtone. |
| 0:03 | **Dadaji**, then **Mausi**, stack up fast. Super: **"Beta, ek minute..."** | MAA: "Beta, WhatsApp pe photo kaise bhejte hain?" DADAJI: "Bill ka button kahan hai?" MAUSI: "Mujhe koi yojana milti hai kya? Aur dukaan ka hisaab..." |
| 0:12 | Freeze. Super: **Every family has a tech support person. Most families don't have one nearby.** | Ringing cuts to silence. |
| 0:18 | Card: **Batao Kaise** / "Speak, and your phone shows you how." | NARRATOR: "So we put one inside the phone. It speaks their language and never gets tired of the question." |
| 0:24 | APP, **Maa**: "WhatsApp par photo kaise bhejun?" → read-back → steps 1-2 with "Ho gaya." Super: **12 everyday phone problems, one spoken step at a time.** Lower-third throughout: *Web demo simulating the Android app* | Real app audio. |
| 0:40 | APP, **Dadaji**: bill by voice → read aloud digit by digit → Demo Pay highlight → PIN step-back. Super: **It points. You press. Your PIN stays yours.** | APP: "Ye aap khud daaliye." |
| 0:58 | APP, **Mausi**: Sarkari Yojana → Dukaan → age → scheme cards with papers and where to go. Super: **The schemes you're owed, in two questions.** | APP reads the first card. |
| 1:12 | APP, **Mausi** (udhaar folded in, ~10s): "Ramesh ko do sau udhaar" → "Ramesh Kumar ya Ramesh Yadav?" → saved. Super: **And for her shop, a khata she talks to.** | MAUSI: "Kumar." |
| 1:22 | APP, **Maa** again: step 3 fails → "Nahi ho raha" → Rescue Circle summary, numbers shown as removed → "Bhej doon?" | MAA: "Haan." |
| 1:36 | The beta's phone: one message instead of a call, naming the exact step. Super: **One clear message, not ten calls.** | NARRATOR: "When it's something new, it doesn't guess. It tells you exactly where they are." |
| 1:44 | The beta replies with one line. Back on Maa's phone, she taps and finishes it herself. | MAA: **"Ho gaya. Khud kar liya."** |
| 1:52 | Proof card: **Real build, recorded live. 27 test phrases in Hindi + Hinglish.** (A "why now" line only once it's sourced.) | Soft beat. |
| 1:58 | Four tiles + mic. Super: **Bills. Schemes. Phone help. Udhaar. For anything else, it gets them help.** | NARRATOR (Hindi): "Batao Kaise. Apne phone par, khud se." |
| 2:04 | Card: **demo-batao-kaise.vercel.app** / **Try it in Chrome. No login.** | |
| 2:08 | End. | |

Notes:
- The beta's reply (1:44) is a mocked message on the beta's own phone; the app has no reply feature.
- The "why now" line stays off screen until it has a source (see "Stats to verify").
- "27 test phrases" matches the README's test suite description.

---

## Demo film: "Beta, Ek Minute" (~2:50, replaces the 2:04 ad cut)

Direction (same as the pitch deck): **the product is the accessibility**: one button, read-back before anything
happens, pictures instead of guessing, ask-again-forever, *it points / you press*, the PIN step-back, and the Rescue
Circle. Bills, schemes, phone help and udhaar are doors into it. Two guided mock apps show *where to press*:
Demo Pay and the WhatsApp share sheet. All voices are native Hindi voices; numbers are spoken in Hindi.
Recorded by `scripts/video/record-film.mjs`.

| Time | Visual | Audio |
|---|---|---|
| 0:00 | Calls stack up: Maa, Dadaji, Mausi. Super: "Beta, ek minute..." | MAA: "बेटा, एक मिनट... ये WhatsApp पे फ़ोटो कैसे भेजते हैं?" DADAJI: "बेटा, ये बिल भरने का बटन कहाँ है?" MAUSI: "बेटा, मेरे लिए कोई सरकारी योजना है क्या?" |
| 0:13 | Card: **Every family has a tech support person. Most families don't have one nearby.** | VO: "Every family has someone who gets these calls. Most families don't have that someone nearby." |
| 0:20 | Title: **Batao Kaise** / Speak, and your phone shows you how. | VO: "So we put one inside the phone. It listens in Hindi, shows you exactly where to press, and never gets tired of the question." |
| 0:30 | **1 · It listens** (Maa). One big button. She hesitates twice ("अं..."): it asks again, then shows picture buttons. She taps Phone madad, says her question, it reads back, "हाँ". Step 1, Ho gaya; step 2, "फिर से बोलो": it repeats. | App lines from the real flow. |
| 1:15 | **2 · It points. You press.** (Dadaji). Bill read aloud: account number digit by digit, amount and date in Hindi. Demo Pay: highlight on Bills, Electricity, Pay; he presses each. PIN screen: "Ye aap khud daaliye." He types it. Success. | DADAJI: "अरे वाह... हो गया!" |
| 2:05 | Mausi: Sarkari yojana tile → "दुकान" → "पचपन" → three scheme cards. Super: every door works the same way: speak, check, press. | |
| 2:15 | **3 · It gets help** (Maa, step 3). "Nahi ho raha" → summary with numbers removed → "Bhej doon?" → हाँ → mock WhatsApp: highlight on WhatsApp, then Send. | |
| 2:35 | The beta's phone (mock): one message naming the exact step; he replies one line. | VO: "One clear message instead of ten calls. Exactly where she is stuck, with her numbers removed." |
| 2:42 | Maa taps Ho gaya twice; "Shabaash". | MAA: "हो गया। ख़ुद कर लिया।" |
| 2:48 | Four tiles. Super: the first doors; the way in is the product. Proof card. End card: Try it in Chrome. No login. | VO: "Bills, schemes, phone help, udhaar. These are just the first doors. The product is the way in." / "बताओ कैसे। अपने फ़ोन पर, ख़ुद से।" |

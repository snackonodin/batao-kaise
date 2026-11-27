import { describe, it, expect, afterAll } from "vitest";
import { toSpeechScript, unknownWords } from "../speech";
import fs from "fs";
import { runPhrases } from "../phrases";
import { parseNumber, normalize, toLatin } from "../lang";
import { redact } from "../redact";
import { parseBill, OcrLine } from "../bill";
import { createAssistant, Assistant } from "../assistant";

describe("language", () => {
  it("numbers", () => {
    const cases: [string, number][] = [["do sau", 200], ["dhai sau", 250], ["saade teen sau", 350], ["do hazaar paanch sau", 2500],
      ["two hundred and fifty", 250], ["fifteen hundred", 1500], ["₹1,240", 1240], ["दो सौ", 200], ["ढाई सौ", 250], ["paune do sau", 175]];
    for (const [s, n] of cases) expect(parseNumber(s), s).toBe(n);
  });
  it("transliteration", () => {
    expect(toLatin("रमेश को दो सौ उधार")).toBe("ramesh ko do sau udhaar");
    expect(toLatin("बिजली")).toBe("bijli");
    expect(normalize("light ka bil").canon).toEqual(["bijli", "ka", "bill"]);
  });
  it("all debug phrases pass", () => {
    const bad = runPhrases().filter((r) => !r.pass).map((r) => `${r.text} -> ${r.got} (want ${r.expect})`);
    expect(bad).toEqual([]);
  });
});

describe("redactor (fake numbers only)", () => {
  const r = (s: string) => redact(s).text;
  it("removes secrets and ids", () => {
    expect(r("OTP 482913 aaya")).toBe("OTP [OTP HATAYA] aaya");
    expect(r("UPI PIN: 1234")).toBe("UPI PIN: [PIN HATAYA]");
    expect(r("call +91 98765 43210")).toBe("call [PHONE HATAYA]");
    expect(r("pay to sunita.kirana@demoupi")).toBe("pay to [UPI HATAYA]");
    expect(r("Aadhaar 1234 5678 9012")).not.toContain("9012");
    expect(r("account 4-5-1-2-7-7-8-8-3-3-0-1")).not.toContain("3-0-1");
  });
  it("keeps amounts and dates; idempotent", () => {
    expect(r("Rakam 1240 rupaye, 15/12/2026")).toBe("Rakam 1240 rupaye, 15/12/2026");
    const once = r("number 9123456780, OTP 112233");
    expect(r(once)).toBe(once);
  });
});

const BILL: OcrLine[] = [
  { text: "DEMO BILL, NOT REAL", l: 300, t: 40, r: 780, b: 90 },
  { text: "Consumer No / उपभोक्ता संख्या", l: 600, t: 220, r: 1020, b: 260 },
  { text: "4512 7788 3301", l: 640, t: 270, r: 1000, b: 320 },
  { text: "Amount Payable / देय राशि", l: 60, t: 900, r: 520, b: 950 },
  { text: "₹ 1,240.00", l: 600, t: 905, r: 900, b: 960 },
  { text: "Due Date / अंतिम तिथि: 15/12/2026", l: 60, t: 1000, r: 800, b: 1050 },
];

describe("bill parser", () => {
  it("finds fields", () => {
    const f = parseBill(BILL);
    expect(f.account.value).toBe("451277883301");
    expect(f.amount.value).toBe("1,240");
    expect(f.due.value).toBe("15/12/2026");
  });
  it("never guesses", () => {
    const f = parseBill(BILL.map((l) => (l.text.startsWith("₹") ? { ...l, text: "₹ ~~,~~" } : l)));
    expect(f.amount.value).toBeNull();
    expect(f.amount.box).not.toBeNull();
  });
});

/** Every line the assistant spoke in any test below; checked for Hindi-voice coverage at the end. */
const ALL_SAID = new Set<string>();
afterAll(() => {
  // Each spoken word must be in hi_lexicon.json (the rule fallback is only for names users say).
  const missing = new Set<string>();
  for (const line of ALL_SAID) unknownWords(line).forEach((w) => missing.add(w.toLowerCase()));
  expect([...missing].sort(), "add these to app/src/main/assets/speech/hi_lexicon.json").toEqual([]);
  for (const line of ALL_SAID) expect(toSpeechScript(line), line).not.toMatch(/[A-Za-z]/);
  expect(ALL_SAID.size).toBeGreaterThan(30);
  // scripts/video/demo_voice.mjs pre-renders these lines with the app's neural voice.
  if (process.env.DUMP_SAID) fs.writeFileSync(process.env.DUMP_SAID, JSON.stringify([...ALL_SAID].sort(), null, 1));
});

/** Drive the assistant like the UI would, with instant TTS. */
function harness() {
  const a = createAssistant();
  const said: string[] = [];
  a.subscribe((s) => { if (s.say) { const { id, text } = s.say; said.push(text); ALL_SAID.add(text); queueMicrotask(() => a.spoken(id)); } });
  const flush = () => new Promise((r) => setTimeout(r, 0));
  const step = async (f: (a: Assistant) => void) => { f(a); for (let i = 0; i < 20; i++) await flush(); };
  return { a, said, step, last: () => said[said.length - 1] };
}

describe("core workflow", () => {
  it("udhaar: similar names, read-back, save", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    expect(h.said).toContain("Batao, kya karna hai?");
    expect(h.a.state.listen).toBe(true);
    await h.step((a) => a.heard("Ramesh ko do sau udhaar"));
    expect(h.last()).toBe("Ramesh Kumar ya Ramesh Yadav?");
    await h.step((a) => a.heard("Kumar"));
    expect(h.last()).toBe("Ramesh Kumar, 200 rupaye udhaar. Sahi?");
    const before = h.a.ledger.balanceOf("Ramesh Kumar");
    await h.step((a) => a.yes());
    expect(h.a.ledger.balanceOf("Ramesh Kumar")).toBe(before + 200);
    expect(h.last()).toContain("Likh diya");
  });

  it("nothing happens before Haan; two Nahi -> pictures", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("Geeta ko sau udhaar"));
    const bal = h.a.ledger.balanceOf("Geeta Devi");
    await h.step((a) => a.no());
    expect(h.last()).toBe("Achha, phir se bataiye.");
    await h.step((a) => a.heard("Geeta ko sau udhaar"));
    await h.step((a) => a.no());
    expect(h.a.state.showPictures).toBe(true);
    expect(h.a.ledger.balanceOf("Geeta Devi")).toBe(bal);
  });

  it("over 2000 needs a second check", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("Salma ko teen hazaar udhaar"));
    await h.step((a) => a.yes());
    expect(h.last()).toBe("Do hazaar se zyada hai. Pakka?");
  });

  it("noise twice -> picture buttons", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("umm"));
    expect(h.last()).toContain("Thoda shor hai");
    await h.step((a) => a.noMatch());
    expect(h.a.state.showPictures).toBe(true);
  });

  it("reminder: draft, WhatsApp, Send (user taps)", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("Suresh se paisa kaise loon"));
    expect(h.last()).toContain("Suresh Pal ko paise ki yaad");
    await h.step((a) => a.yes());
    expect(h.last()).toBe("Suresh Pal ke 450 rupaye baaki hain. WhatsApp par yaad dilaun?");
    await h.step((a) => a.yes());
    expect(h.a.state.view.kind).toBe("reminder");
    await h.step((a) => a.share("whatsapp"));
    await h.step((a) => a.share("send"));
    expect(h.last()).toContain("Bhej diya");
  });

  it("bill: read aloud, then guide Demo Pay to success; PIN hides the guide", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("bijli ka bill bharna hai"));
    await h.step((a) => a.yes());
    expect(h.a.state.needBill).toBe(true);
    await h.step((a) => a.billOcr(BILL, 1080, 1440));
    expect(h.said).toContain("Upar daayein aapka account number hai: 4-5-1-2, 7-7-8-8, 3-3-0-1.");
    expect(h.last()).toBe("Bharne ka tarika bataun?");
    await h.step((a) => a.yes());
    const pay = () => h.a.state.view as any;
    expect(pay().highlight).toBe("bills_tile");
    await h.step((a) => a.payTap("send_tile"));            // wrong tap
    expect(pay().screen).toBe("other");
    expect(pay().highlight).toBe("back_btn");
    await h.step((a) => a.payTap("back_btn"));
    await h.step((a) => a.payTap("bills_tile"));
    expect(pay().highlight).toBe("electricity_tile");
    await h.step((a) => a.payTap("electricity_tile"));
    expect(pay().highlight).toBe("account_field");
    await h.step((a) => a.payType("account_field", "451277883301"));
    expect(pay().highlight).toBe("continue_btn");
    await h.step((a) => a.payTap("continue_btn"));
    await h.step((a) => a.payTap("pay_btn"));
    expect(pay().sensitive).toBe(true);
    expect(pay().highlight).toBeNull();
    await h.step((a) => a.payType("pin_field", "1234"));
    expect(JSON.stringify(h.a.state)).not.toContain("1234");   // PIN never stored
    await h.step((a) => a.payTap("pin_submit"));
    expect(pay().screen).toBe("success");
    expect(h.said.join(" ")).toContain("shabaash");
  });

  it("atak gaya mid-journey -> redacted summary -> send", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("bijli ka bill bharna hai"));
    await h.step((a) => a.yes());
    await h.step((a) => a.billOcr(BILL, 1080, 1440));
    await h.step((a) => a.yes());
    await h.step((a) => a.payTap("bills_tile"));
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("main atak gaya"));
    expect(h.last()).toBe("Aap atak gaye hain. Kisi apne se madad lein?");
    await h.step((a) => a.yes());
    const v = h.a.state.view as any;
    expect(v.kind).toBe("rescue");
    expect(v.summary).toContain("Screen: Bills");
    expect(v.summary).not.toContain("451277883301");
    expect(v.summary).not.toMatch(/4-5-1-2|7-7-8-8|3-3-0-1/);
    expect(v.summary).toContain("Kaam: Bijli ka bill bharna");
    expect(h.last()).toBe("Bhej doon?");
    await h.step((a) => a.yes());
    await h.step((a) => a.share("whatsapp"));
    await h.step((a) => a.share("send"));
    expect(h.a.cases.length).toBe(1);
  });

  it("unknown request -> Rescue Circle", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("mausam kaisa hai aaj"));
    expect(h.said).toContain("Ye main abhi nahi seekha. Kisi apne se madad maangein?");
    expect(h.a.state.view.kind).toBe("rescue");
  });

  it("new task clears the old view", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("kiska kitna baaki hai"));
    await h.step((a) => a.yes());
    expect(h.a.state.view.kind).toBe("ledger");
    await h.step((a) => a.micTapped());
    expect(h.a.state.view.kind).toBe("home");
  });

  it("new name is confirmed as new; Nahi asks for just the name", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("Rakesh ko sau udhaar"));
    expect(h.last()).toBe("Rakesh naya naam hai. Likh doon?");
    await h.step((a) => a.no());
    expect(h.last()).toBe("Sirf naam boliye.");
    await h.step((a) => a.heard("Ramesh Yadav"));
    expect(h.last()).toBe("Ramesh Yadav, 100 rupaye udhaar. Sahi?");
  });

  it("reminder for an unknown name does not invent a customer", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("Pappu se paisa kaise loon"));
    expect(h.last()).toBe("Pappu naam khaate mein nahi hai.");
  });

  it("atak gaya after a task names that task, not 'atak gaya' twice", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("kiska kitna baaki hai"));
    await h.step((a) => a.yes());
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("main atak gaya"));
    await h.step((a) => a.yes());
    const v = h.a.state.view as any;
    expect(v.summary).toContain("Kaam: Udhaar ka hisaab sunna");
    expect(v.summary.match(/atak gaya/g)?.length ?? 0).toBe(1);
  });
});

describe("sarkari yojana", () => {
  it("two questions, then matching schemes read aloud; Haan reads how to apply", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("koi sarkari yojana hai kya mere liye"));
    expect(h.last()).toBe("Aap sarkari yojana dhoondhna chahte hain. Sahi?");
    await h.step((a) => a.yes());
    expect(h.a.state.options).toEqual(["Kheti", "Dukaan", "Mazdoori", "Ghar ka kaam"]);
    await h.step((a) => a.heard("main kheti karta hoon"));
    expect(h.last()).toBe("Aapki umar kitni hai?");
    await h.step((a) => a.heard("paintalis"));
    const v = h.a.state.view as any;
    expect(v.kind).toBe("schemes");
    expect(v.list.map((x: any) => x.id)).toEqual(["pmkisan", "ayushman", "pmsby"]);
    expect(h.said).toContain("Pehli: PM Kisan. Kisan parivaar ko saal mein 6000 rupaye, teen kisht mein.");
    expect(h.last()).toBe("Pehli yojana ka tarika bataun?");
    await h.step((a) => a.yes());
    expect((h.a.state.view as any).open).toBe("pmkisan");
    expect(h.last()).toBe("Pakki jaankari official site ya CSC kendra se lijiye.");
  });
  it("over 70: Vay Vandana and old-age pension come first; unclear work is asked again", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("pension ke baare mein batao"));
    await h.step((a) => a.yes());
    await h.step((a) => a.heard("pata nahi"));
    expect(h.last()).toBe("Kheti, dukaan, mazdoori, ya ghar ka kaam?");
    await h.step((a) => a.heard("Ghar ka kaam"));
    await h.step((a) => a.heard("72"));
    expect((h.a.state.view as any).list.map((x: any) => x.id).slice(0, 2)).toEqual(["vayvandana", "oldage"]);
  });
});

describe("phone madad", () => {
  it("a known problem: read-back, then one step at a time; Ho gaya moves on", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("WhatsApp pe photo kaise bheju"));
    expect(h.last()).toBe("Aap WhatsApp par photo bhejna chahte hain. Sahi?");
    await h.step((a) => a.yes());
    expect(h.a.state.view).toMatchObject({ kind: "help", topic: "wa_photo", step: 0 });
    expect(h.last()).toContain("WhatsApp kholiye");
    for (let k = 0; k < 3; k++) await h.step((a) => a.done());
    expect(h.last()).toContain("Hare teer");
    await h.step((a) => a.helpNext());
    expect(h.a.state.view).toMatchObject({ finished: true });
    expect(h.last()).toBe("Ho gaya! Aapne khud kiya, shabaash!");
  });
  it("general trouble shows the list; a spoken topic is confirmed; unknown goes to Rescue Circle", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("mobile mein dikkat hai"));
    expect(h.a.state.view).toMatchObject({ kind: "help", topic: null });
    await h.step((a) => a.heard("net nahi chal raha"));
    expect(h.last()).toBe("Aapka internet nahi chal raha. Sahi?");
    await h.step((a) => a.no());
    const h2 = harness();
    await h2.step((a) => a.picture("madad"));
    expect(h2.a.state.view).toMatchObject({ kind: "help", topic: null });
    await h2.step((a) => a.heard("printer kaise lagaun"));
    expect(h2.said).toContain("Ye main abhi nahi seekha. Kisi apne se madad maangein?");
    expect(h2.a.state.view.kind).toBe("rescue");
  });
  it("Nahi ho raha: Rescue Circle says which step", async () => {
    const h = harness();
    await h.step((a) => a.micTapped());
    await h.step((a) => a.heard("phone mein jagah nahi hai"));
    await h.step((a) => a.yes());
    await h.step((a) => a.done());
    await h.step((a) => a.helpStuck());
    const v = h.a.state.view as any;
    expect(v.kind).toBe("rescue");
    expect(v.summary).toContain("Kaam: Phone mein jagah nahi");
    expect(v.summary).toContain("Kahan atke: kadam 2");
  });
});

describe("home tiles", () => {
  it("each tile opens its own choices; udhaar branches into name and amount", async () => {
    const h = harness();
    await h.step((a) => a.homeTile("udhaar"));
    expect(h.a.state.view.kind).toBe("udhaar_menu");
    expect(h.last()).toBe("Udhaar mein kya karna hai? Boliye, ya neeche chuniye.");
    await h.step((a) => a.udhaarAction("add"));
    expect(h.last()).toBe("Sirf naam boliye.");
    await h.step((a) => a.heard("Mohan"));
    expect(h.last()).toBe("Kitne rupaye? Sirf rakam boliye.");
    await h.step((a) => a.heard("do sau"));
    expect(h.last()).toBe("Mohan Lal, 200 rupaye udhaar. Sahi?");
    await h.step((a) => a.homeTile("yojana"));
    expect(h.a.state.view.kind).toBe("schemes");
    expect(h.a.state.options).toContain("Kheti");
    await h.step((a) => a.homeTile("madad"));
    expect(h.a.state.view).toMatchObject({ kind: "help", topic: null });
    await h.step((a) => a.homeTile("udhaar"));
    await h.step((a) => a.heard("kiska kitna baaki hai"));
    expect(h.last()).toBe("Aap sabka baaki hisaab sunna chahte hain. Sahi?");
  });
});

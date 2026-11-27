// Sarkari yojana finder: two questions (kaam, umar) -> up to three central schemes, each with what you get,
// papers to carry, where to apply and the steps read aloud. Facts are kept to the stable basics of each scheme;
// every card says to confirm on the official site or at a CSC (Jan Seva) kendra. Lines are short for TTS.

export type Work = "kheti" | "dukaan" | "mazdoori" | "ghar";

export interface Scheme {
  id: string;
  /** Shown on the card. */
  name: string;
  /** Said aloud, short. */
  spoken: string;
  /** What you get, one short line (shown and spoken). */
  get: string;
  docs: string[];
  where: string;
  url: string | null;
  /** How to apply, one short spoken line per step. */
  steps: string[];
  minAge?: number;
  maxAge?: number;
}

export const SCHEMES: Record<string, Scheme> = {
  pmkisan: {
    id: "pmkisan", name: "PM Kisan Samman Nidhi", spoken: "PM Kisan",
    get: "Kisan parivaar ko saal mein 6000 rupaye, teen kisht mein.",
    docs: ["Aadhaar", "Zameen ke kaagaz", "Bank passbook"], where: "CSC kendra ya pmkisan.gov.in", url: "https://pmkisan.gov.in",
    steps: ["Aadhaar, zameen ke kaagaz aur bank passbook le lijiye.", "Paas ke CSC kendra jaaiye.", "Wahan PM Kisan mein naam likhwaiye."],
  },
  ayushman: {
    id: "ayushman", name: "Ayushman Bharat (PM-JAY)", spoken: "Ayushman Bharat",
    get: "Parivaar ko saal mein 5 lakh rupaye tak muft ilaaj.",
    docs: ["Aadhaar", "Ration card"], where: "CSC kendra ya sarkari hospital", url: "https://beneficiary.nha.gov.in",
    steps: ["Aadhaar aur ration card le lijiye.", "CSC kendra ya sarkari hospital mein naam check karaiye.", "Naam ho to wahin Ayushman card banwaiye."],
    maxAge: 69,
  },
  vayvandana: {
    id: "vayvandana", name: "Ayushman Vay Vandana (70 saal se upar)", spoken: "Ayushman Vay Vandana",
    get: "70 saal se upar sabko 5 lakh rupaye tak muft ilaaj.",
    docs: ["Aadhaar"], where: "CSC kendra ya Ayushman app", url: "https://beneficiary.nha.gov.in",
    steps: ["Sirf Aadhaar le lijiye.", "CSC kendra ya sarkari hospital jaaiye.", "Vay Vandana card banwaiye."],
    minAge: 70,
  },
  jandhan: {
    id: "jandhan", name: "PM Jan Dhan Yojana", spoken: "Jan Dhan",
    get: "Zero balance bank khata, RuPay card aur bima.",
    docs: ["Aadhaar"], where: "Paas ka bank ya bank mitra", url: "https://pmjdy.gov.in",
    steps: ["Aadhaar le kar paas ke bank jaaiye.", "Jan Dhan khata kholne ka form bhariye."],
    minAge: 10,
  },
  ujjwala: {
    id: "ujjwala", name: "PM Ujjwala Yojana", spoken: "Ujjwala",
    get: "Gareeb parivaar ki mahila ko muft gas connection.",
    docs: ["Aadhaar", "Ration card", "Bank passbook"], where: "Paas ki gas agency", url: "https://pmuy.gov.in",
    steps: ["Aadhaar, ration card aur bank passbook le lijiye.", "Paas ki gas agency jaaiye.", "Ujjwala ka form bhariye."],
    minAge: 18,
  },
  eshram: {
    id: "eshram", name: "e-Shram card", spoken: "e Shram card",
    get: "Mazdooron ka sarkari card. Aage ki yojanaon mein kaam aata hai.",
    docs: ["Aadhaar", "Aadhaar se juda mobile", "Bank passbook"], where: "CSC kendra ya eshram.gov.in", url: "https://eshram.gov.in",
    steps: ["Aadhaar se juda mobile apne paas rakhiye.", "CSC kendra jaaiye, ya e Shram ki site kholiye.", "Register karke card le lijiye. Ye muft hai."],
    minAge: 16, maxAge: 59,
  },
  pmsym: {
    id: "pmsym", name: "PM Shram Yogi Maandhan", spoken: "Shram Yogi Maandhan",
    get: "60 saal ke baad har mahine 3000 rupaye pension.",
    docs: ["Aadhaar", "Bank passbook"], where: "CSC kendra", url: "https://maandhan.in",
    steps: ["Aadhaar aur bank passbook le kar CSC kendra jaaiye.", "Har mahine thoda jama karna hota hai.", "Utna hi sarkar bhi jama karti hai."],
    minAge: 18, maxAge: 40,
  },
  apy: {
    id: "apy", name: "Atal Pension Yojana", spoken: "Atal Pension",
    get: "60 saal ke baad har mahine 1000 se 5000 rupaye pension.",
    docs: ["Aadhaar", "Bank khata"], where: "Jis bank mein khata hai", url: null,
    steps: ["Apne bank jaaiye jahan khata hai.", "Atal Pension ka form bhariye.", "Har mahine khate se thoda paisa katega."],
    minAge: 18, maxAge: 40,
  },
  pmsby: {
    id: "pmsby", name: "PM Suraksha Bima Yojana", spoken: "Suraksha Bima",
    get: "Saal mein 20 rupaye mein 2 lakh ka durghatna bima.",
    docs: ["Bank khata", "Aadhaar"], where: "Apna bank", url: null,
    steps: ["Apne bank jaaiye.", "Suraksha Bima ka form bhariye.", "Saal mein ek baar 20 rupaye khate se katenge."],
    minAge: 18, maxAge: 70,
  },
  mudra: {
    id: "mudra", name: "PM Mudra Loan", spoken: "Mudra loan",
    get: "Chhote vyapar ke liye bank se loan, bina guarantee.",
    docs: ["Aadhaar", "Dukaan ka hisaab", "Bank passbook"], where: "Koi bhi bank", url: "https://www.mudra.org.in",
    steps: ["Aadhaar aur dukaan ka hisaab le lijiye.", "Apne bank mein Mudra loan ka form maangiye."],
    minAge: 18,
  },
  svanidhi: {
    id: "svanidhi", name: "PM SVANidhi (thele, patri wale)", spoken: "SVANidhi",
    get: "Thele aur patri walon ko chhota loan, samay par chukane par aur bada.",
    docs: ["Aadhaar", "Aadhaar se juda mobile"], where: "CSC kendra ya bank", url: "https://pmsvanidhi.mohua.gov.in",
    steps: ["Aadhaar se juda mobile le lijiye.", "CSC kendra ya bank jaaiye.", "SVANidhi loan ka form bhariye."],
    minAge: 18,
  },
  oldage: {
    id: "oldage", name: "Budhapa Pension", spoken: "Budhapa pension",
    get: "60 saal se upar, gareeb parivaar ko har mahine pension.",
    docs: ["Aadhaar", "Umar ka saboot", "Bank passbook"], where: "Gram panchayat ya ward office", url: null,
    steps: ["Aadhaar, umar ka saboot aur bank passbook le lijiye.", "Gram panchayat ya ward office jaaiye.", "Budhapa pension ka form bhariye."],
    minAge: 60,
  },
};

/** Order of relevance for each kind of work; age filters apply on top. */
const BY_WORK: Record<Work, string[]> = {
  kheti: ["pmkisan", "ayushman", "vayvandana", "oldage", "apy", "pmsby"],
  dukaan: ["mudra", "svanidhi", "apy", "ayushman", "vayvandana", "oldage", "pmsby"],
  mazdoori: ["eshram", "pmsym", "ayushman", "vayvandana", "oldage", "pmsby"],
  ghar: ["ujjwala", "pmsym", "jandhan", "ayushman", "vayvandana", "oldage", "pmsby"],
};

export function matchSchemes(work: Work, age: number, max = 3): Scheme[] {
  const fits = (s: Scheme) => (s.minAge == null || age >= s.minAge) && (s.maxAge == null || age <= s.maxAge);
  const order = age >= 60 ? [...BY_WORK[work]].sort((a, b) => Number(b === "vayvandana" || b === "oldage") - Number(a === "vayvandana" || a === "oldage")) : BY_WORK[work];
  return order.map((id) => SCHEMES[id]).filter(fits).slice(0, max);
}

const WORK_WORDS: Record<Work, string[]> = {
  kheti: ["kheti", "kheti baadi", "kisan", "kisaan", "khet", "farmer", "fasal", "kheti-baadi", "kheti karta", "kheti karti"],
  dukaan: ["dukaan", "dukan", "shop", "dhandha", "dhanda", "vyapar", "vyapaar", "business", "thela", "thele", "kirana", "patri", "rehri"],
  mazdoori: ["mazdoori", "majdoori", "mazduri", "majduri", "mazdoor", "majdoor", "majdur", "labour", "labor", "kaarigar", "karigar", "driver", "naukri", "dihadi", "diharhi", "factory", "rickshaw"],
  ghar: ["ghar", "gharelu", "housewife", "grihini", "grahini", "ghar ka kaam", "gharkaam", "homemaker"],
};

/** "Main kheti karta hoon" -> kheti. Null if no kind of work is named. */
export function detectWork(latin: string): Work | null {
  const t = ` ${latin.toLowerCase().replace(/[^a-z\s-]/g, " ").replace(/\s+/g, " ")} `;
  for (const w of ["kheti", "dukaan", "mazdoori", "ghar"] as Work[]) if (WORK_WORDS[w].some((x) => t.includes(` ${x} `) || t.includes(` ${x}`))) return w;
  return null;
}

export const WORK_LABEL: Record<Work, string> = { kheti: "Kheti", dukaan: "Dukaan", mazdoori: "Mazdoori", ghar: "Ghar ka kaam" };

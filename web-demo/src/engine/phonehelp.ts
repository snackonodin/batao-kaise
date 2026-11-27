// Phone madad: common phone problems, each as short spoken steps the user does themselves.
// Steps are generic Android (menu names differ a little between phones). Anything not listed goes to
// Rescue Circle (a trusted person, or a ready-made question for an AI assistant).
import type { Normalized } from "./lang";

export interface Topic {
  id: string;
  /** Card title and picker label. */
  title: string;
  /** Read-back: "<ask>. Sahi?" */
  ask: string;
  steps: string[];
  /** Every group must match one of its words (squashed Latin tokens or substrings of the sentence). */
  match: string[][];
}

export const TOPICS: Topic[] = [
  {
    id: "wa_photo", title: "WhatsApp par photo bhejna", ask: "Aap WhatsApp par photo bhejna chahte hain",
    match: [["whatsapp", "watsap", "whatsap", "vatsap"], ["photo", "foto", "tasveer", "tasvir", "pic", "picture", "image", "video"]],
    steps: [
      "WhatsApp kholiye. Jisko bhejna hai, unki chat kholiye.",
      "Neeche likhne ki jagah ke paas pin ya camera ka nishaan dabaiye.",
      "Gallery dabaiye aur photo chuniye.",
      "Hare teer wala button dabaiye. Photo chali jayegi.",
    ],
  },
  {
    id: "video_call", title: "Video call karna", ask: "Aap video call karna chahte hain",
    match: [["video", "vedio", "vidio"], ["call", "kol", "baat"]],
    steps: [
      "WhatsApp kholiye. Jisko call karna hai, unki chat kholiye.",
      "Upar camera wala nishaan dabaiye.",
      "Phone saamne rakhiye aur baat kariye.",
      "Baat khatam ho to laal button dabaiye.",
    ],
  },
  {
    id: "storage", title: "Phone mein jagah nahi", ask: "Phone mein jagah bhar gayi hai",
    match: [["jagah", "jaga", "storage", "space", "memory", "full"]],
    steps: [
      "Phone ki Settings kholiye.",
      "Storage dabaiye. Dikhega kya sabse zyada jagah le raha hai.",
      "Jo photo aur video nahi chahiye, unhe hataiye.",
      "WhatsApp ki purani video bhi hata dijiye.",
    ],
  },
  {
    id: "internet", title: "Internet nahi chal raha", ask: "Aapka internet nahi chal raha",
    match: [["internet", "net", "data", "wifi", "network", "netvork"]],
    steps: [
      "Screen ke upar se ungli neeche khinchiye.",
      "Mobile data ka button dabaiye, taaki wo chalu ho jaaye.",
      "Dekhiye ki hawai jahaz wala button band ho.",
      "Phir bhi na chale, to phone band karke dobara chalu kariye.",
    ],
  },
  {
    id: "font", title: "Akshar bade karna", ask: "Aap screen ke akshar bade karna chahte hain",
    match: [["akshar", "font", "likhawat", "text", "shabd"], ["bada", "bade", "badi", "chhota", "chhote", "size", "padh"]],
    steps: [
      "Phone ki Settings kholiye.",
      "Display dabaiye.",
      "Font size dabaiye.",
      "Patti ko daayein khiskaiye. Akshar bade ho jayenge.",
    ],
  },
  {
    id: "volume", title: "Awaaz kam hai", ask: "Phone ki awaaz kam hai",
    match: [["awaaz", "aawaz", "awaz", "volume", "sunai", "aavaz"]],
    steps: [
      "Phone ke side mein upar wala button dabaiye.",
      "Screen par awaaz ki patti dikhegi. Use upar kariye.",
      "Ghanti ki awaaz ke liye Settings mein Sound dekhiye.",
    ],
  },
  {
    id: "slow", title: "Phone hang ya dheema", ask: "Aapka phone hang ho raha hai",
    match: [["hang", "slow", "dheema", "dhima", "dheere", "dhire", "garam", "garm"]],
    steps: [
      "Neeche teen line ya chaukor wala button dabaiye.",
      "Khule apps upar khiskakar band kariye.",
      "Phir bhi dheema ho, to phone band karke chalu kariye.",
    ],
  },
  {
    id: "battery", title: "Battery jaldi khatam", ask: "Aapki battery jaldi khatam hoti hai",
    match: [["battery", "betri", "bettery", "charge", "charging", "charj"]],
    steps: [
      "Phone ki Settings kholiye.",
      "Battery dabaiye.",
      "Battery saver chalu kariye.",
      "Screen ki roshni bhi thodi kam kar dijiye.",
    ],
  },
  {
    id: "otp", title: "OTP nahi aaya", ask: "Aapka OTP nahi aaya",
    match: [["otp", "code"], ["nahi", "aaya", "aya", "aata", "mila"]],
    steps: [
      "Ek minute rukiye, phir Resend OTP dabaiye.",
      "Dekhiye ki phone mein network hai.",
      "Message wala app kholkar dekhiye.",
      "OTP kisi ko mat bataiye. Bank wale ko bhi nahi.",
    ],
  },
  {
    id: "upi_pin", title: "UPI PIN bhool gaye", ask: "Aap UPI PIN bhool gaye hain",
    match: [["pin"], ["bhool", "bhul", "bhoola", "bhula", "forgot", "yaad", "badalna", "naya"]],
    steps: [
      "UPI app kholiye aur apna bank khata dabaiye.",
      "Forgot UPI PIN dabaiye.",
      "Debit card ke aakhri 6 ank aur expiry daaliye.",
      "Naya PIN khud banaiye. Kisi ko mat bataiye.",
    ],
  },
  {
    id: "contact", title: "Number save karna", ask: "Aap kisi ka number save karna chahte hain",
    match: [["number", "contact", "kontact", "nambar"], ["save", "sev", "likhna", "jodna", "add"]],
    steps: [
      "Phone wala app kholiye.",
      "Number daaliye.",
      "Naya contact banaiye dabaiye.",
      "Naam likhiye, phir Save dabaiye.",
    ],
  },
  {
    id: "fraud", title: "Fraud call ya dhokha", ask: "Aapko fraud call aaya hai",
    match: [["fraud", "froud", "dhokha", "dhoka", "thagi", "thag", "scam", "lottery", "inaam"]],
    steps: [
      "Phone turant kaat dijiye.",
      "Bank kabhi OTP ya PIN nahi maangta.",
      "Paise gaye hon to 1930 par turant call kariye.",
      "Ye number kisi apne ko bhi bataiye.",
    ],
  },
];

const sq = (w: string) => w.toLowerCase().replace(/ee/g, "i").replace(/oo/g, "u").replace(/w/g, "v").replace(/(.)\1+/g, "$1");

/** The phone problem a sentence is about, or null. */
export function findTopic(n: Normalized): Topic | null {
  const toks = new Set([...n.tokens, ...n.canon].map(sq));
  const ok = (w: string) => toks.has(sq(w));
  for (const t of TOPICS) if (t.match.every((g) => g.some(ok))) return t;
  return null;
}

/** "Phone mein dikkat hai": a general phone problem without a topic. */
export function isPhoneTrouble(n: Normalized): boolean {
  const t = new Set([...n.tokens, ...n.canon].map(sq));
  const phone = ["phone", "fon", "mobile", "mobail", "smartphone"].some((w) => t.has(sq(w)));
  const trouble = ["dikkat", "dikat", "problem", "pareshani", "samasya", "kharab", "chalana", "sikhao", "sikhaiye", "madad", "help", "nahi"].some((w) => t.has(sq(w)));
  return phone && trouble;
}

export const topicById = (id: string) => TOPICS.find((t) => t.id === id) ?? null;

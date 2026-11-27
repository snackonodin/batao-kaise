import type { Assistant, Picture } from "../../engine";
import { Icon } from "../Icon";

/** Four doors into the app. Each opens its own choices; the mic still takes anything in words. */
const TILES: { id: Picture; icon: string; title: string; sub: string }[] = [
  { id: "yojana", icon: "bank", title: "Sarkari yojana", sub: "Pension, kisan, ilaaj, loan" },
  { id: "udhaar", icon: "book", title: "Udhaar khata", sub: "Likhna, hisaab, yaad dilana" },
  { id: "madad", icon: "phone", title: "Phone mein dikkat", sub: "WhatsApp, net, jagah, OTP" },
  { id: "bill", icon: "bill", title: "Bill bharna", sub: "Bill padhkar, kadam kadam" },
];

export function HomeView({ a }: { a: Assistant }) {
  return (
    <div className="home">
      <div className="home-brand">
        <span className="logo" aria-hidden="true">ब</span>
        <div>
          <h1>Batao Kaise</h1>
          <p>Sunita Kirana Store</p>
        </div>
      </div>
      <p className="home-lead">Kya karna hai? Dabaiye, ya mic dabakar boliye.</p>
      <ul className="tiles-home">
        {TILES.map((t) => (
          <li key={t.id}>
            <button onClick={() => a.homeTile(t.id)}>
              <span className="tile-ic" aria-hidden="true"><Icon name={t.icon} size={24} /></span>
              <b>{t.title}</b>
              <small>{t.sub}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

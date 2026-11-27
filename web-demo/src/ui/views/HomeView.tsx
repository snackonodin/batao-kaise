import type { Assistant } from "../../engine";

const EXAMPLES = ["Bijli ka bill bharna hai", "Ramesh ko do sau udhaar", "Mere liye koi sarkari yojana hai?", "WhatsApp par photo kaise bhejun?", "Phone mein jagah nahi hai", "Kiska kitna baaki hai?", "Main atak gaya"];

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
      <p className="home-lead">Mic dabaiye. Boliye kya karna hai. Main dikhaunga kaise.</p>
      <h2 className="home-sub">Aise bol sakte hain</h2>
      <ul className="examples">
        {EXAMPLES.map((t) => (
          <li key={t}><button onClick={() => a.heard(t)}>“{t}”</button></li>
        ))}
      </ul>
    </div>
  );
}

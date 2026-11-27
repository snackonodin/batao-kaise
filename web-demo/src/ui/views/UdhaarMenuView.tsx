import type { Assistant, UdhaarAction } from "../../engine";
import { Icon } from "../Icon";

const ITEMS: { id: UdhaarAction; title: string; eg: string }[] = [
  { id: "add", title: "Udhaar likhna", eg: "“Ramesh ko do sau udhaar”" },
  { id: "repay", title: "Paisa wapas mila", eg: "“Ramesh ne 100 de diye”" },
  { id: "balance", title: "Kiska kitna baaki hai", eg: "Sabse zyada baaki pehle" },
  { id: "remind", title: "Yaad dilana", eg: "WhatsApp sandesh aur UPI QR" },
];

export function UdhaarMenuView({ a }: { a: Assistant }) {
  return (
    <div className="help">
      <div className="schemes-head"><h2>Udhaar khata</h2><p>Kya karna hai?</p></div>
      <ul className="help-topics">
        {ITEMS.map((x) => (
          <li key={x.id}>
            <button onClick={() => a.udhaarAction(x.id)}>
              <span className="menu-text"><span>{x.title}</span><small>{x.eg}</small></span>
              <Icon name="chevron" size={18} />
            </button>
          </li>
        ))}
      </ul>
      <p className="note">Ya mic dabakar seedha boliye, jaise “Ramesh ko do sau udhaar”.</p>
    </div>
  );
}

import type { Assistant, View } from "../../engine";
import { Icon } from "../Icon";

type V = Extract<View, { kind: "schemes" }>;
const WORK: Record<string, string> = { kheti: "Kheti", dukaan: "Dukaan", mazdoori: "Mazdoori", ghar: "Ghar ka kaam" };

export function SchemesView({ a, v }: { a: Assistant; v: V }) {
  return (
    <div className="schemes">
      <div className="schemes-head">
        <h2>Sarkari yojana</h2>
        <p>{v.work ? WORK[v.work] : "Kaam?"} · {v.age != null ? `${v.age} saal` : "Umar?"}</p>
      </div>
      <p className="demo-flag" role="note">DEMO: pakki jaankari official site ya CSC kendra se lijiye</p>
      {!v.list.length && <p className="note">Do sawaal ke baad yahan aapke liye yojana dikhengi.</p>}
      <ol className="scheme-list">
        {v.list.map((s) => {
          const open = v.open === s.id;
          return (
            <li key={s.id} className={open ? "is-open" : ""}>
              <button className="scheme-card" onClick={() => a.schemeSteps(s.id)} aria-expanded={open}>
                <span className="scheme-name">{s.name}</span>
                <span className="scheme-get">{s.get}</span>
                <span className="scheme-more">{open ? "Tarika neeche" : "Tarika sunein"} <Icon name="chevron" size={18} /></span>
              </button>
              {open && (
                <div className="scheme-detail">
                  <p><b>Kaagaz:</b> {s.docs.join(", ")}</p>
                  <p><b>Kahan:</b> {s.where}</p>
                  <ol>{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                  {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer">{s.url.replace(/^https:\/\/(www\.)?/, "")}</a>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {v.list.some((s) => s.id === "ujjwala" || s.id === "pmkisan") && (
        <p className="note">Form bharne ka abhyaas: <a href="/demo_form.html" target="_blank" rel="noopener">Demo Yojana Form</a></p>
      )}
    </div>
  );
}

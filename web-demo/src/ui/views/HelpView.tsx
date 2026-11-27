import { HELP_TOPICS, type Assistant, type View } from "../../engine";
import { TOPICS } from "../../engine/phonehelp";
import { Icon } from "../Icon";

type V = Extract<View, { kind: "help" }>;

export function HelpView({ a, v }: { a: Assistant; v: V }) {
  const t = v.topic ? TOPICS.find((x) => x.id === v.topic) : null;
  if (!t) {
    return (
      <div className="help">
        <div className="schemes-head"><h2>Phone madad</h2><p>Kis cheez mein dikkat hai?</p></div>
        <ul className="help-topics">
          {HELP_TOPICS.map((x) => (
            <li key={x.id}><button onClick={() => a.helpTopic(x.id)}>{x.title}<Icon name="chevron" size={18} /></button></li>
          ))}
          <li><button className="help-other" onClick={() => a.helpTopic("other")}>Kuch aur hai: kisi apne se poochein<Icon name="chevron" size={18} /></button></li>
        </ul>
      </div>
    );
  }
  return (
    <div className="help">
      <div className="schemes-head"><h2>{t.title}</h2><p>Kadam {Math.min(v.step + 1, t.steps.length)} / {t.steps.length}</p></div>
      <ol className="help-steps">
        {t.steps.map((x, k) => (
          <li key={x} className={k < v.step || v.finished ? "is-done" : k === v.step ? "is-now" : ""}>
            <span className="help-num" aria-hidden="true">{k < v.step || v.finished ? <Icon name="check" size={18} stroke={2.4} /> : k + 1}</span>
            <span>{x}</span>
          </li>
        ))}
      </ol>
      {v.finished && <p className="note">Shabaash! Aapne khud kiya. Mic dabakar naya kaam boliye.</p>}
      <p className="note">Har phone mein naam thode alag ho sakte hain.</p>
    </div>
  );
}

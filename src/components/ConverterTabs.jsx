// ConverterTabs.jsx
import React from "react";

const tabs = [
  { key:"digits", title:"Digits → Words" },
  { key:"currency", title:"Currency" },
  { key:"linear", title:"Linear & Area" },
  { key:"loan", title:"Loan / Vatti" },
  { key:"metal", title:"Gold & Silver" }
];

export default function ConverterTabs({ selected, onSelect }) {
  return (
    <aside className="sidebar">
      {tabs.map(t => (
        <div key={t.key} className={`tab ${selected===t.key ? "active":""}`} onClick={()=> onSelect(t.key)}>
          {t.title}
        </div>
      ))}
      <div style={{marginTop:12}} className="muted">Select a converter. Outputs show English, Tamil (colloquial), Hindi with Speak buttons.</div>
    </aside>
  );
}

// HistoryPanel.jsx
import React from "react";

export default function HistoryPanel({ history = [], filterKey = null, onLoad = ()=>{}, onClear = ()=>{} }) {
  // filter by type key mapping
  const mapping = {
    digits: "digits",
    currency: "currency",
    linear: "linear",
    loan: "loan",
    metal: "metal"
  };

  const filtered = filterKey ? history.filter(h => {
    if (filterKey === "linear") return h.type === "linear" || h.type === "area";
    if (filterKey === "loan") return h.type === "loan" || h.type === "loan_emi";
    if (filterKey === "digits") return h.type === "digits";
    if (filterKey === "metal") return h.type === "metal";
    if (filterKey === "currency") return h.type === "currency";
    return true;
  }) : history;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <strong>Recent conversions</strong>
        <div>
          <button className="small" onClick={onClear}>Clear</button>
        </div>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {filtered.length === 0 && <div className="muted">No conversions yet for this section.</div>}
        {filtered.map((h,i)=> (
          <div key={i} style={{padding:8,borderRadius:10,background:"var(--glass)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:13}}>
              <div className="muted">{new Date(h.ts).toLocaleString()}</div>
              <div style={{fontWeight:700}}>
                {h.type === "currency" ? `${h.amount} ${h.fromCur} → ${Number(h.converted).toFixed(2)} ${h.toCur}` :
                 h.type === "metal" ? `${h.qty} ${h.metal || ""} → ${h.value ? "₹"+Number(h.value).toFixed(2) : "value N/A"}` :
                 h.type === "digits" ? `Digits: ${h.input || ""}` :
                 h.type === "loan" ? `Loan: ₹${h.principal} @ ${h.rate}%` :
                 h.type === "loan_emi" ? `EMI for ₹${h.principal}` :
                 h.type === "linear" ? `${h.input} = ${h.result}` : JSON.stringify(h)}
              </div>
            </div>
            <div>
              <button className="small" onClick={()=> onLoad(h)}>Load</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

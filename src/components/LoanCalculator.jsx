// LoanCalculator.jsx
import React, { useState } from "react";

export default function LoanCalculator() {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("1");
  const [simple, setSimple] = useState(null);
  const [emi, setEmi] = useState(null);

  function calcSimple() {
    const P = Number(principal), r = Number(rate), t = Number(years);
    if (!P || isNaN(P) || isNaN(r) || isNaN(t)) { alert("Invalid inputs"); return; }
    const SI = (P * r * t) / 100;
    setSimple({ interest: SI, total: P + SI });
  }

  function calcEmi() {
    const P = Number(principal), annual = Number(rate), yrs = Number(years);
    if (!P || isNaN(P) || isNaN(annual) || isNaN(yrs)) { alert("Invalid inputs"); return; }
    const monthlyR = annual / 12 / 100;
    const n = yrs * 12;
    if (monthlyR === 0) { const e = P / n; setEmi({ emi:e, total:e*n, interest:e*n - P }); return; }
    const e = (P * monthlyR * Math.pow(1+monthlyR, n)) / (Math.pow(1+monthlyR, n) - 1);
    setEmi({ emi:e, total:e*n, interest:e*n - P });
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      <div className="card">
        <div className="card-head"><strong>Loan / வட்டி</strong><div className="muted">Simple interest & EMI</div></div>
        <div style={{marginTop:8}} className="grid-3">
          <input className="input" placeholder="Principal" value={principal} onChange={(e)=> setPrincipal(e.target.value)} />
          <input className="input" placeholder="Annual rate (%)" value={rate} onChange={(e)=> setRate(e.target.value)} />
          <input className="input" placeholder="Years" value={years} onChange={(e)=> setYears(e.target.value)} />
        </div>
        <div style={{marginTop:8}}>
          <button className="btn" onClick={calcSimple}>Simple Interest</button>
          <button className="btn" onClick={calcEmi} style={{marginLeft:8}}>EMI</button>
        </div>

        {simple && <div style={{marginTop:8}} className="card">Interest: ₹{simple.interest.toFixed(2)} • Total: ₹{simple.total.toFixed(2)}</div>}
        {emi && <div style={{marginTop:8}} className="card">Monthly EMI: ₹{emi.emi.toFixed(2)} • Total: ₹{emi.total.toFixed(2)} • Interest: ₹{emi.interest.toFixed(2)}</div>}
      </div>
    </div>
  );
}

// FloatingCalculator.jsx
import React, { useState } from "react";

export default function FloatingCalculator() {
  const [open, setOpen] = useState(false);
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("");

  function press(v) { setExpr(p => p + v); }
  function clearAll() { setExpr(""); setResult(""); }
  function toggleSign() {
    if (!expr) return;
    if (expr.startsWith("-")) setExpr(expr.slice(1)); else setExpr("-" + expr);
  }
  function percent() {
    try {
      // evaluate current expression then divide by 100
      // eslint-disable-next-line no-eval
      const val = eval(expr || "0");
      const p = val / 100;
      setExpr(String(p));
      setResult(String(p));
    } catch { setResult("Err"); }
  }
  function calc() {
    try {
      if (!/^[0-9+\-*/().\s%]+$/.test(expr)) { setResult("Invalid"); return; }
      // support %: replace 'x%' with (x/100)
      const safeExpr = expr.replace(/([0-9.]+)%/g, "($1/100)");
      // eslint-disable-next-line no-eval
      const res = eval(safeExpr);
      setResult(String(res));
    } catch(e) { setResult("Err"); }
  }

  return (
    <>
      <button className="floating-btn" onClick={()=> setOpen(true)} title="Open calculator">🧮</button>

      {open && (
        <div className="calc-modal">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <strong>Calculator</strong>
            <div>
              <button className="small" onClick={()=> { clearAll(); setOpen(false); }}>Close</button>
            </div>
          </div>

          <div style={{marginTop:10}}>
            <input className="input" value={expr} onChange={(e)=> setExpr(e.target.value)} placeholder="Enter expression" />
            <div style={{marginTop:8,display:"grid",gridTemplateColumns:"repeat(4,1fr)", gap:8}}>
              {["7","8","9","/","4","5","6","*","1","2","3","-","0",".","%","+","(",")","±","C"].map((k,i) => {
                if (k === "C") return <button key={k} className="small" onClick={clearAll}>C</button>;
                if (k === "±") return <button key={k} className="small" onClick={toggleSign}>±</button>;
                if (k === "%") return <button key={k} className="small" onClick={percent}>%</button>;
                return <button key={k} className="small" onClick={()=> press(k)}>{k}</button>;
              })}
            </div>

            <div style={{marginTop:10, display:"flex", gap:10}}>
              <button className="btn" onClick={calc} style={{minWidth:120}}> = Calculate</button>
              <button className="small" onClick={()=> setExpr(expr.slice(0,-1))}>⌫ Back</button>
            </div>

            <div style={{marginTop:10}} className="muted">Result: <strong>{result}</strong></div>
          </div>
        </div>
      )}
    </>
  );
}

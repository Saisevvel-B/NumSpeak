// MetalConverter.jsx
import React, { useEffect, useState } from "react";
import LanguageOutput from "./LanguageOutput";
import { formatIndianNumber } from "../utils/commonUtils";

const units = [
  { key:"gram", label:"gram (g)", toGram:1 },
  { key:"tola", label:"tola = 11.6638 g", toGram:11.6638038 },
  { key:"sovereign", label:"sovereign = 8 g", toGram:8 }
];

export default function MetalConverter({ addHistory }) {
  const [metal, setMetal] = useState("gold");
  const [qty, setQty] = useState("8");
  const [from, setFrom] = useState("gram");
  const [to, setTo] = useState("gram");
  const [goldPrice, setGoldPrice] = useState("");
  const [silverPrice, setSilverPrice] = useState("");
  const [useManual, setUseManual] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(()=> {
    try {
      const saved = JSON.parse(localStorage.getItem("numspeak_metalrates") || "null");
      if (saved) { if (saved.gold) setGoldPrice(saved.gold); if (saved.silver) setSilverPrice(saved.silver); }
      const load = JSON.parse(localStorage.getItem("numspeak_load") || "null");
      if (load && load.type === "metal") {
        setQty(String(load.qty || "8"));
        setMetal(load.metal || "gold");
        localStorage.removeItem("numspeak_load");
      }
    } catch(e){}
  }, []);

  function handleConvert() {
    const q = Number(qty);
    if (isNaN(q) || q <= 0) { alert("Invalid weight"); return; }
    const f = units.find(u=>u.key===from), t = units.find(u=>u.key===to);
    if (!f || !t) { alert("Invalid units"); return; }
    const grams = q * f.toGram;
    const out = grams / t.toGram;
    const pricePerGram = metal === "gold" ? Number(goldPrice) : Number(silverPrice);
    let value = null;
    if (useManual && !isNaN(pricePerGram) && pricePerGram > 0) value = grams * pricePerGram;
    const res = { grams, out, value, unitFrom: f.label, unitTo: t.label };
    setResult(res);
    addHistory && addHistory({ type:"metal", metal, qty:q, fromUnit:from, toUnit:to, value: value !== null ? Number(value) : null });
  }

  function saveRates() {
    try { localStorage.setItem("numspeak_metalrates", JSON.stringify({ gold: goldPrice, silver: silverPrice })); alert("Saved metal rates locally"); } catch(e){ alert("Save failed"); }
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div className="card">
        <div className="card-head"><strong>Gold & Silver Converter</strong><div className="muted">Manual price (₹/g) allowed</div></div>

        <div style={{marginTop:12}} className="grid-3">
          <select className="input" value={metal} onChange={(e)=> setMetal(e.target.value)}>
            <option value="gold">Gold</option>
            <option value="silver">Silver</option>
          </select>
          <input className="input" value={qty} onChange={(e)=> setQty(e.target.value)} placeholder="Qty (e.g. 8)" />
          <div />
        </div>

        <div style={{marginTop:12}} className="grid-3">
          <select className="input" value={from} onChange={(e)=> setFrom(e.target.value)}>
            {units.map(u=> <option key={u.key} value={u.key}>{u.label}</option>)}
          </select>
          <select className="input" value={to} onChange={(e)=> setTo(e.target.value)}>
            {units.map(u=> <option key={u.key} value={u.key}>{u.label}</option>)}
          </select>
          <div />
        </div>

        <div style={{marginTop:12}} className="row">
          <label style={{minWidth:150}}><input type="checkbox" checked={useManual} onChange={(e)=> setUseManual(e.target.checked)} /> Use manual ₹/g</label>
          <input className="input" placeholder="Gold ₹/g" value={goldPrice} onChange={(e)=> setGoldPrice(e.target.value)} />
          <input className="input" placeholder="Silver ₹/g" value={silverPrice} onChange={(e)=> setSilverPrice(e.target.value)} />
        </div>

        <div style={{marginTop:12, display:"flex", gap:10, alignItems:"center"}}>
          <button className="btn" onClick={handleConvert} style={{minWidth:160}}>Convert</button>
          <button className="btn small" onClick={saveRates}>💾 Save Rates</button>
        </div>

        {result && <div style={{marginTop:12}} className="card">
          <div>Weight: <strong>{result.grams.toFixed(4)} g</strong></div>
          <div>Converted: <strong>{result.out.toFixed(6)} {result.unitTo}</strong></div>
          {result.value !== null ? <div>Value: <strong>₹{formatIndianNumber(result.value.toFixed(2))}</strong></div> : <div className="muted">Price missing — enter manual ₹/g to compute value</div>}
        </div>}
      </div>
    </div>
  );
}

// CurrencyConverter.jsx
import React, { useEffect, useState } from "react";
import { fetchConversion } from "../utils/commonUtils";
import { convertNumberToTamil } from "../utils/tamilConverter";
import LanguageOutput from "./LanguageOutput";
import { getVoicesOnce, pickVoice, speakText } from "../utils/ttsUtils";

export default function CurrencyConverter({ ttsRate, preferFemale, addHistory }) {
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [converted, setConverted] = useState(null);
  const [rateInfo, setRateInfo] = useState(null);
  const [manualRate, setManualRate] = useState("");
  const [useManual, setUseManual] = useState(false);
  const [voices, setVoices] = useState([]);

  useEffect(()=> { getVoicesOnce().then(v => setVoices(v || [])); }, []);

  useEffect(()=> {
    try {
      const load = JSON.parse(localStorage.getItem("numspeak_load") || "null");
      if (load && load.type === "currency") {
        setAmount(String(load.amount || ""));
        setFrom(load.fromCur || "USD");
        setTo(load.toCur || "INR");
        localStorage.removeItem("numspeak_load");
      }
    } catch(e){}
  }, []);

  async function handleConvert() {
    setConverted(null); setRateInfo(null);
    if (!amount || isNaN(Number(amount))) { alert("Invalid amount"); return; }
    if (useManual) {
      if (!manualRate || isNaN(Number(manualRate))) { alert("Enter valid manual rate"); return; }
      const conv = Number(amount) * Number(manualRate);
      setConverted(conv);
      const info = { rate: Number(manualRate), ts: new Date().toISOString(), from, to };
      setRateInfo(info);
      addHistory && addHistory({ type:"currency", amount, fromCur:from, toCur:to, converted:conv, rate:Number(manualRate) });
      return;
    }
    try {
      const res = await fetchConversion(from, to, Number(amount));
      setConverted(res.converted);
      setRateInfo({ rate: res.rate, ts: res.timestamp });
      addHistory && addHistory({ type:"currency", amount, fromCur:from, toCur:to, converted:res.converted, rate:res.rate });
    } catch (e) {
      alert("API failed — you can enter manual rate and try again.");
    }
  }

  const engText = converted !== null ? `${Number(converted).toFixed(2)} ${to}` : "";
  const tamil = converted !== null ? convertNumberToTamil(String(Number(converted).toFixed(2)), { omitCurrencySuffix: false }) : { script:"", translit:"" };
  const hindiText = converted !== null ? `${Math.floor(Number(converted))} रुपये` : "";

  async function speakAll() {
    const vs = voices.length ? voices : await getVoicesOnce();
    const enVoice = pickVoice(vs, "en-IN", preferFemale);
    const taVoice = vs.find(v => v.lang && v.lang.toLowerCase().startsWith("ta"));
    const hiVoice = pickVoice(vs, "hi-IN", preferFemale);
    if (engText) speakText(engText, "en-IN", { rate: ttsRate, voice: enVoice });
    if (tamil.script) {
      if (taVoice) speakText(tamil.script, taVoice.lang || "ta-IN", { rate: Math.max(0.8, ttsRate - 0.05), voice: taVoice });
      else speakText(tamil.translit.replace(/\s+(kodi|latcham|aayiram|arab|karab|neel|padmam)\s+/gi,"$1, "), "en-IN", { rate: Math.max(0.75, ttsRate - 0.12), voice: enVoice });
    }
    if (hindiText) {
      if (hiVoice) speakText(hindiText, hiVoice.lang || "hi-IN", { rate: Math.max(0.9, ttsRate - 0.05), voice: hiVoice });
      else speakText(hindiText, "en-IN", { rate: Math.max(0.9, ttsRate - 0.05), voice: enVoice });
    }
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div className="card">
        <div className="card-head"><strong>Currency Converter</strong><div className="muted">Free API or manual rate</div></div>
        <div style={{marginTop:12}} className="grid-3">
          <input className="input" value={amount} onChange={(e)=> setAmount(e.target.value)} />
          <select className="input" value={from} onChange={(e)=> setFrom(e.target.value)}>
            {["USD","EUR","GBP","INR","AUD","CAD","JPY","CNY","SGD"].map(c=> <option key={c}>{c}</option>)}
          </select>
          <select className="input" value={to} onChange={(e)=> setTo(e.target.value)}>
            {["INR","USD","EUR","GBP","AUD","CAD","JPY","CNY","SGD"].map(c=> <option key={c}>{c}</option>)}
          </select>
        </div>

        <div style={{marginTop:12}} className="row">
          <label style={{minWidth:160}}><input type="checkbox" checked={useManual} onChange={(e)=> setUseManual(e.target.checked)} /> Use manual rate</label>
          <input className="input" placeholder="Manual rate (1 FROM = ? TO)" value={manualRate} onChange={(e)=> setManualRate(e.target.value)} />
          <button className="btn" onClick={handleConvert} style={{minWidth:140}}>Convert</button>
          <button className="btn small" onClick={speakAll} style={{marginLeft:8}}>🔊 Speak All</button>
        </div>

        {rateInfo && <div style={{marginTop:10}} className="muted">Rate: {rateInfo.rate} • {new Date(rateInfo.ts).toLocaleString()}</div>}
        {converted !== null && <div style={{marginTop:12}} className="card">Result: <strong>{Number(converted).toFixed(2)} {to}</strong></div>}
      </div>

      <LanguageOutput
        englishText={engText}
        tamilScript={tamil.script}
        tamilTranslit={tamil.translit}
        hindiScript={hindiText}
        hindiTranslit={""}
        onSpeakEnglish={async ()=> { const v = pickVoice(voices, "en-IN", preferFemale); speakText(engText || " ", "en-IN", { rate: ttsRate, voice: v }); }}
        onSpeakTamil={async ()=> { const vs = voices.length ? voices : await getVoicesOnce(); const ta = vs.find(v=> v.lang && v.lang.toLowerCase().startsWith("ta")); const v = pickVoice(vs, ta?ta.lang:"en-IN", preferFemale); if (ta) speakText(tamil.script||tamil.translit||" ", ta.lang||"ta-IN", { rate:Math.max(0.75,ttsRate-0.05), voice: v }); else speakText((tamil.translit||tamil.script||" ").replace(/\s+(kodi|latcham|aayiram|arab|karab|neel|padmam)\s+/gi,"$1, "), "en-IN", { rate: Math.max(0.7, ttsRate-0.12), voice: v }); }}
        onSpeakHindi={async ()=> { const v = pickVoice(voices, "hi-IN", preferFemale); speakText(hindiText || " ", v ? v.lang : "hi-IN", { rate: ttsRate, voice: v }); }}
      />
    </div>
  );
}

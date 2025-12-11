// DigitConverter.jsx
import React, { useEffect, useState } from "react";
import { convertNumberToTamil } from "../utils/tamilConverter";
import { getVoicesOnce, pickVoice, speakText } from "../utils/ttsUtils";
import { formatIndianNumber } from "../utils/commonUtils";
import LanguageOutput from "./LanguageOutput";

// simple English & Hindi converters for speech (concise)
function numberToEnglishIndian(n) {
  if (n === "" || n == null) return "";
  const s = String(n).replace(/,/g,"");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return "invalid number";
  const num = Number(s);
  if (num === 0) return "zero";
  // lightweight Indian words using crore/lakh
  const ones = ["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  const tens = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  function under1000(n) {
    n = Number(n);
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n/10)] + (n%10 ? " " + ones[n%10] : "");
    return ones[Math.floor(n/100)] + " hundred" + (n%100 ? " " + under1000(n%100) : "");
  }
  let left = Math.floor(Math.abs(num));
  const parts = [];
  if (left >= 10000000) { const c = Math.floor(left/10000000); parts.push(under1000(c) + " crore"); left %= 10000000; }
  if (left >= 100000) { const c = Math.floor(left/100000); parts.push(under1000(c) + " lakh"); left %= 100000; }
  if (left >= 1000) { const c = Math.floor(left/1000); parts.push(under1000(c) + " thousand"); left %= 1000; }
  if (left > 0) parts.push(under1000(left));
  return parts.join(" ");
}

function numberToHindi(n) {
  // light Hindi words for int only, for readability — used for display + TTS
  if (n === "" || n == null) return "";
  const s = String(n).replace(/,/g,"");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return "त्रुटिपूर्ण संख्या";
  const num = Number(s);
  if (num === 0) return "शून्य";
  const ones = ["","एक","दो","तीन","चार","पाँच","छह","सात","आठ","नौ","दस","ग्यारह","बारह","तेरह","चौदह","पंद्रह","सोलह","सत्रह","अठारह","उन्नीस"];
  const tens = ["","", "बीस","तीस","चालीस","पचास","साठ","सत्तर","अस्सी","नब्बे"];
  // Very lightweight conversion for common ranges
  let left = Math.floor(Math.abs(num));
  const parts = [];
  if (left >= 10000000) { const c = Math.floor(left/10000000); parts.push((c===1?"एक":c) + " करोड़"); left %= 10000000; }
  if (left >= 100000) { const c = Math.floor(left/100000); parts.push((c===1?"एक":c) + " लाख"); left %= 100000; }
  if (left >= 1000) { const c = Math.floor(left/1000); parts.push((c===1?"एक":c) + " हजार"); left %= 1000; }
  if (left > 0) parts.push(left);
  return parts.join(" ");
}

export default function DigitConverter({ ttsRate, preferFemale }) {
  const [input, setInput] = useState("");
  const [formatted, setFormatted] = useState("");
  const [tamilOut, setTamilOut] = useState({ script:"", translit:"" });
  const [engOut, setEngOut] = useState("");
  const [hindiOut, setHindiOut] = useState("");
  const [voices, setVoices] = useState([]);

  useEffect(()=> { getVoicesOnce().then(v => setVoices(v || [])); }, []);

  useEffect(()=> {
    if (!input) { setFormatted(""); setTamilOut({script:"",translit:""}); setEngOut(""); setHindiOut(""); return; }
    const norm = String(input).replace(/,/g,"").trim();
    if (!/^-?\d+(\.\d+)?$/.test(norm)) { setFormatted(""); return; }
    setFormatted(formatIndian(norm));
    const t = convertNumberToTamil(norm, { omitCurrencySuffix:true });
    setTamilOut({ script: t.script, translit: t.translit });
    setEngOut(numberToEnglishIndian(norm));
    setHindiOut(numberToHindi(norm));
  }, [input]);

  function formatIndian(s) {
    // simple formatter using commas
    return formatNumberIndian(String(s));
  }

  function formatNumberIndian(n) {
    const s = String(n).replace(/,/g,"");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return s;
    const sign = s.startsWith("-") ? "-" : "";
    const parts = s.replace(/^-/, "").split(".");
    let intPart = parts[0].replace(/^0+/, "") || "0";
    const dec = parts[1];
    if (intPart.length <= 3) return sign + intPart + (dec ? "." + dec : "");
    const last3 = intPart.slice(-3);
    let other = intPart.slice(0, -3);
    other = other.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    return sign + other + "," + last3 + (dec ? "." + dec : "");
  }

  async function speakTamil() {
    const vs = voices.length ? voices : await getVoicesOnce();
    const tamilVoice = vs.find(v => v.lang && v.lang.toLowerCase().startsWith("ta"));
    const voice = pickVoice(vs, tamilVoice ? tamilVoice.lang : "en-IN", preferFemale);
    if (tamilVoice) {
      speakText(tamilOut.script || tamilOut.translit || " ", tamilVoice.lang || "ta-IN", { rate: Math.max(0.75, ttsRate - 0.05), voice });
    } else {
      // speak translit with commas to slow and clarify
      const text = (tamilOut.translit || tamilOut.script || "").replace(/\s+(kodi|latcham|aayiram|arab|karab|neel|padmam)\s+/gi, "$1, ");
      const base = pickVoice(vs, "en-IN", preferFemale);
      speakText(text || " ", "en-IN", { rate: Math.max(0.7, ttsRate - 0.1), voice: base });
    }
  }

  async function speakEnglish() {
    const vs = voices.length ? voices : await getVoicesOnce();
    const v = pickVoice(vs, "en-IN", preferFemale);
    speakText(engOut || " ", "en-IN", { rate: ttsRate, voice: v });
  }

  async function speakHindi() {
    const vs = voices.length ? voices : await getVoicesOnce();
    const v = pickVoice(vs, "hi-IN", preferFemale);
    if (v) speakText(hindiOut || " ", "hi-IN", { rate: Math.max(0.9, ttsRate - 0.05), voice: v });
    else {
      const base = pickVoice(vs, "en-IN", preferFemale);
      speakText(hindiOut || " ", "en-IN", { rate: Math.max(0.9, ttsRate - 0.05), voice: base });
    }
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      <div className="card">
        <div className="card-head"><strong>Digits → Words</strong><div className="muted">Enter digits (Indian grouping)</div></div>
        <div style={{marginTop:10}} className="row">
          <input className="input" placeholder="e.g. 15623485" value={input} onChange={(e)=> setInput(e.target.value)} />
          <div style={{minWidth:200}} className="muted">Formatted: <strong>{formatted}</strong></div>
        </div>
      </div>

      <LanguageOutput
        englishText={engOut ? engOut + " rupees" : ""}
        tamilScript={tamilOut.script}
        tamilTranslit={tamilOut.translit}
        hindiScript={hindiOut}
        hindiTranslit={""}
        onSpeakEnglish={speakEnglish}
        onSpeakTamil={speakTamil}
        onSpeakHindi={speakHindi}
      />
    </div>
  );
}

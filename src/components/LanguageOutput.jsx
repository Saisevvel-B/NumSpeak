// LanguageOutput.jsx (emoji buttons for copy / speak)
import React from "react";

export default function LanguageOutput({
  englishText, tamilScript, tamilTranslit, hindiScript, hindiTranslit,
  onSpeakEnglish, onSpeakTamil, onSpeakHindi
}) {
  return (
    <div className="card" style={{display:"flex",flexDirection:"column",gap:10}}>
      <div className="card-head">
        <strong>Language Outputs</strong>
        <div className="muted">📋 Copy • 🔊 Speak</div>
      </div>

      <div style={{display:"flex",gap:8}}>
        <div className="lang-card">
          <div className="card-head">
            <div className="big">English</div>
            <div>
              <button className="small" onClick={()=> navigator.clipboard.writeText(englishText || "")}>📋 Copy</button>
              <button className="small" onClick={onSpeakEnglish}>🔊 Speak</button>
            </div>
          </div>
          <div style={{marginTop:8}}>{englishText || <span className="muted">—</span>}</div>
        </div>

        <div className="lang-card">
          <div className="card-head">
            <div className="big">தமிழ்</div>
            <div>
              <button className="small" onClick={()=> navigator.clipboard.writeText((tamilScript || "") + (tamilTranslit ? ` — ${tamilTranslit}` : ""))}>📋 Copy</button>
              <button className="small" onClick={onSpeakTamil}>🔊 Speak</button>
            </div>
          </div>
          <div style={{marginTop:8}}>
            <div className="tamil">{tamilScript || <span className="muted">—</span>}</div>
            <div className="translit">{tamilTranslit || ""}</div>
          </div>
        </div>

        <div className="lang-card">
          <div className="card-head">
            <div className="big">हिन्दी</div>
            <div>
              <button className="small" onClick={()=> navigator.clipboard.writeText((hindiScript || "") + (hindiTranslit ? ` — ${hindiTranslit}` : ""))}>📋 Copy</button>
              <button className="small" onClick={onSpeakHindi}>🔊 Speak</button>
            </div>
          </div>
          <div style={{marginTop:8}}>
            <div style={{fontWeight:700}}>{hindiScript || <span className="muted">—</span>}</div>
            <div className="translit">{hindiTranslit || ""}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

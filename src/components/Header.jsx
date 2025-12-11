// Header.jsx
import React from "react";

export default function Header({ theme, setTheme, ttsRate, setTtsRate, preferFemale, setPreferFemale }) {
  return (
    <header className="header" role="banner">
      <div className="brand">
        <div className="logo">🔢</div>
        <div>
          <h1>NumSpeak</h1>
          <p>Indian-number words • English • தமிழ் • हिंदी • Free APIs</p>
        </div>
      </div>

      <div className="controls">
        <label style={{color:"white"}}>
          TTS speed
          <input style={{marginLeft:8}} type="range" min="0.7" max="1.2" step="0.05" value={ttsRate} onChange={(e)=> setTtsRate(Number(e.target.value))} />
        </label>
        <label style={{color:"white"}}>
          <input type="checkbox" checked={preferFemale} onChange={(e)=> setPreferFemale(e.target.checked)} /> Female voice
        </label>
        <button className="btn" onClick={()=> setTheme(theme==="light"?"dark":"light")}>{theme==="light"?"🌙 Dark":"🌞 Light"}</button>
      </div>
    </header>
  );
}

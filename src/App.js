// App.jsx
import React, { useEffect, useState } from "react";
import Header from "./components/Header";
import ConverterTabs from "./components/ConverterTabs";
import DigitConverter from "./components/DigitConverter";
import CurrencyConverter from "./components/CurrencyConverter";
import ScalesConverter from "./components/ScalesConverter";
import LoanCalculator from "./components/LoanCalculator";
import MetalConverter from "./components/MetalConverter";
import HistoryPanel from "./components/HistoryPanel";
import FloatingCalculator from "./components/FloatingCalculator";
import "./index.css";

export default function App() {
  const [theme, setTheme] = useState("light");
  const [selectedTab, setSelectedTab] = useState("digits");
  const [ttsRate, setTtsRate] = useState(0.95);
  const [preferFemale, setPreferFemale] = useState(true);

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("numspeak_history") || "[]"); } catch(e){ return []; }
  });

  useEffect(()=> {
    const saved = JSON.parse(localStorage.getItem("numspeak_settings") || "null");
    if (saved) {
      setTheme(saved.theme || "light");
      setTtsRate(saved.ttsRate ?? 0.95);
      setPreferFemale(saved.preferFemale ?? true);
    }
  }, []);

  useEffect(()=> {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("numspeak_settings", JSON.stringify({ theme, ttsRate, preferFemale }));
  }, [theme, ttsRate, preferFemale]);

  function addHistory(item) {
    const entry = { ...item, ts: new Date().toISOString() };
    const next = [entry, ...history].slice(0, 50);
    setHistory(next);
    try { localStorage.setItem("numspeak_history", JSON.stringify(next)); } catch(e) {}
  }

  function clearHistory() {
    setHistory([]);
    try { localStorage.removeItem("numspeak_history"); } catch(e) {}
  }

  return (
    <div className="app">
      <Header theme={theme} setTheme={setTheme} ttsRate={ttsRate} setTtsRate={setTtsRate} preferFemale={preferFemale} setPreferFemale={setPreferFemale} />
      <div className="main">
        <ConverterTabs selected={selectedTab} onSelect={setSelectedTab} />
        <div className="content">
          {selectedTab === "digits" && <DigitConverter ttsRate={ttsRate} preferFemale={preferFemale} addHistory={addHistory} />}
          {selectedTab === "currency" && <CurrencyConverter ttsRate={ttsRate} preferFemale={preferFemale} addHistory={addHistory} />}
          {selectedTab === "linear" && <ScalesConverter addHistory={addHistory} />}
          {selectedTab === "loan" && <LoanCalculator addHistory={addHistory} />}
          {selectedTab === "metal" && <MetalConverter addHistory={addHistory} />}

          {/* History under the active section (filtered to the active type for quick view) */}
          <div className="history-area">
            <HistoryPanel
              history={history}
              filterKey={selectedTab}
              onLoad={(item) => {
                // When loading, write to localStorage for converters to pick up if needed
                localStorage.setItem("numspeak_load", JSON.stringify(item));
                // if item relates to different tab, switch
                if (item.type === "currency") setSelectedTab("currency");
                if (item.type === "metal") setSelectedTab("metal");
                if (item.type === "digits") setSelectedTab("digits");
              }}
              onClear={clearHistory}
            />
          </div>
        </div>
      </div>

      <FloatingCalculator />

      <footer style={{marginTop:8, textAlign:"center"}} className="muted">NumSpeak — English, தமிழ், हिंदी • Free APIs • Web Speech TTS</footer>
    </div>
  );
}

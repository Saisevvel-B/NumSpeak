// ttsUtils.js
export async function getVoicesOnce() {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    let v = synth.getVoices();
    if (v.length) return resolve(v);
    const handler = () => { v = synth.getVoices(); resolve(v); };
    synth.addEventListener("voiceschanged", handler);
    setTimeout(() => resolve(synth.getVoices()), 800);
  });
}

export function pickVoice(voices, localePref="en-IN", preferFemale=true) {
  if (!voices || !voices.length) return null;
  const exact = voices.find(v => v.lang && v.lang.toLowerCase() === localePref.toLowerCase());
  if (exact) return exact;
  const lang = (localePref||"en-IN").split("-")[0];
  let candidates = voices.filter(v => v.lang && v.lang.split("-")[0] === lang);
  if (!candidates.length) candidates = voices;
  if (preferFemale) {
    const femaleHints = ["female","zira","samantha","salli","amy","alloy","nora","kendra","allison","arya","meera"];
    candidates.sort((a,b) => {
      const an=(a.name||"").toLowerCase(), bn=(b.name||"").toLowerCase();
      const as = femaleHints.reduce((s,h)=> s + (an.includes(h)?1:0),0);
      const bs = femaleHints.reduce((s,h)=> s + (bn.includes(h)?1:0),0);
      return bs - as;
    });
  }
  return candidates[0];
}

export function speakText(text, locale="en-IN", opts={rate:1, pitch:1, voice:null, onEnd:null}) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = locale;
  u.rate = opts.rate || 1;
  u.pitch = opts.pitch || 1;
  if (opts.voice) u.voice = opts.voice;
  u.onend = () => { if (opts.onEnd) opts.onEnd(); };
  u.onerror = (e) => { console.error("TTS error", e); if (opts.onEnd) opts.onEnd(e); };
  window.speechSynthesis.speak(u);
}

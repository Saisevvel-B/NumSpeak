// commonUtils.js (updated)
export function formatIndianNumber(num) {
  if (num === "" || num === null || num === undefined) return "";
  const s = String(num).replace(/,/g,"");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return String(num);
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

export async function fetchConversion(from, to, amount) {
  const url = `https://api.exchangerate.host/convert?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&amount=${encodeURIComponent(amount)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("API error");
  const data = await res.json();
  return { converted: data.result, rate: data.info ? data.info.rate : (data.result / amount), timestamp: data.date || new Date().toISOString() };
}

// small history helpers used by components (optional)
export function loadHistory() {
  try { return JSON.parse(localStorage.getItem("numspeak_history") || "[]"); } catch(e){ return []; }
}
export function saveHistory(arr) {
  try { localStorage.setItem("numspeak_history", JSON.stringify(arr)); } catch(e){}
}

// tamilConverter.js
// Pure helper functions to convert numbers to Tamil (colloquial style B)
// Export convertNumberToTamil

const UNIT_MAP = {
  kodi: 1e7,
  aayiram_kodi: 1e10,
  lakh_kodi: 1e12,
  threshold_lakh_kodi: 100 * 1e12,
  arab: 1e15,
  karab: 1e17,
  neel: 1e19,
  padmam: 1e21,
};

const ONES_SCRIPT = [
  "பூஜ்ஜியம்","ஒன்று","இரண்டு","மூன்று","நான்கு","ஐந்து","ஆறு","ஏழு","எட்டு","ஒன்பது",
  "பத்து","பதினொன்று","பனிரண்டு","பதிமூன்று","பதிநான்கு","பதினைந்து","பதினாறு","பதினேழு","பதினெட்டு","பத்தொன்பது"
];
const ONES_TRANS = [
  "poojyam","onru","randu","munru","naanku","ainthu","aaru","elu","ettu","onpathu",
  "pathu","pathinonru","panirandu","pathimunru","pathinaangu","pathinaindu","pathinaaru","pathinelu","pathinettu","pathinonru"
];

function twoDigitTamil(n) {
  n = Number(n);
  if (n < 20) return { script: ONES_SCRIPT[n] || String(n), translit: ONES_TRANS[n] || String(n) };
  const tensScript = ["", "", "இருபது", "முப்பது", "நாற்பது", "ஐம்பது", "அறுபது", "எழுபது", "எண்பது", "தொண்ணூறு"];
  const tensTrans = ["","", "irupathu","muppathu","naarpathu","aimpathu","arupathu","ezhupathu","enpathu","thonpathu"];
  const ten = Math.floor(n/10);
  const one = n % 10;
  return { script: tensScript[ten] + (one ? " " + (ONES_SCRIPT[one]||"") : ""), translit: tensTrans[ten] + (one ? " " + (ONES_TRANS[one]||"") : "") };
}

function threeDigitTamil(n) {
  n = Number(n);
  const h = Math.floor(n/100);
  const r = n % 100;
  let s="", t="";
  if (h) { s += (h===1 ? "ஒரு" : (ONES_SCRIPT[h] || String(h))) + " நூறு"; t += (h===1 ? "oru" : (ONES_TRANS[h]||String(h))) + " nooru"; }
  if (r) { const tw = twoDigitTamil(r); s += (s ? " " : "") + tw.script; t += (t ? " " : "") + tw.translit; }
  return { script: s.trim(), translit: t.trim() };
}

function indiaGroups(intStr) {
  intStr = String(intStr);
  if (intStr.length <= 3) return [intStr];
  const last3 = intStr.slice(-3);
  let left = intStr.slice(0, -3);
  const groups = [];
  while (left.length > 0) {
    const take = left.slice(-2);
    groups.unshift(take);
    left = left.slice(0, -2);
  }
  groups.push(last3);
  return groups;
}

export function convertNumberToTamil(n, opts = { omitCurrencySuffix: true }) {
  // pure conversion
  const omitCurrency = !!opts.omitCurrencySuffix;
  if (n === "" || n === null || n === undefined) return { script:"", translit:"", groups:[] };
  let s = String(n).replace(/,/g,"").trim();
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { script:"தவறான எண்", translit:"thavaraaNa enn", groups:[] };
  const negative = s.startsWith("-");
  if (negative) s = s.slice(1);
  const parts = s.split(".");
  const intStr = parts[0] || "0";
  const decStr = (parts[1] || "").slice(0,2);
  const intVal = parseInt(intStr || "0", 10);
  if (intVal === 0) return { script: "பூஜ்ஜியம்" + (omitCurrency? "" : " ரூபாய்"), translit:"poojyam" + (omitCurrency? "":" rupaai"), groups:[] };

  const groups = [];
  let rem = intVal;
  const th = UNIT_MAP.threshold_lakh_kodi;
  if (rem < th) {
    const u = UNIT_MAP;
    if (u.lakh_kodi && rem >= u.lakh_kodi) { const c = Math.floor(rem / u.lakh_kodi); rem %= u.lakh_kodi; groups.push({count:c, nameScript:"லட்சம் கோடி", nameTrans:"latcham kodi"}); }
    if (u.aayiram_kodi && rem >= u.aayiram_kodi) { const c = Math.floor(rem / u.aayiram_kodi); rem %= u.aayiram_kodi; groups.push({count:c, nameScript:"ஆயிரம் கோடி", nameTrans:"aayiram kodi"}); }
    if (u.kodi && rem >= u.kodi) { const c = Math.floor(rem / u.kodi); rem %= u.kodi; groups.push({count:c, nameScript:"கோடி", nameTrans:"kodi"}); }
    if (rem >= 100000) { const c=Math.floor(rem/100000); rem%=100000; groups.push({count:c, nameScript:"லட்சம்", nameTrans:"latcham"}); }
    if (rem >= 1000) { const c=Math.floor(rem/1000); rem%=1000; groups.push({count:c, nameScript:"ஆயிரம்", nameTrans:"aayiram"}); }
    if (rem >= 100) { const c=Math.floor(rem/100); rem%=100; groups.push({count:c, nameScript:"நூறு", nameTrans:"nooru"}); }
    if (rem > 0) { groups.push({count:rem, nameScript:"", nameTrans:""}); rem=0; }
  } else {
    const big = [
      {k:"padmam", s:"பத்மம்", t:"padmam", v:UNIT_MAP.padmam},
      {k:"neel", s:"நீல்", t:"neel", v:UNIT_MAP.neel},
      {k:"karab", s:"கறாப்", t:"karab", v:UNIT_MAP.karab},
      {k:"arab", s:"அரபு", t:"arab", v:UNIT_MAP.arab},
      {k:"lakh_kodi", s:"லட்சம் கோடி", t:"latcham kodi", v:UNIT_MAP.lakh_kodi},
      {k:"aayiram_kodi", s:"ஆயிரம் கோடி", t:"aayiram kodi", v:UNIT_MAP.aayiram_kodi},
      {k:"kodi", s:"கோடி", t:"kodi", v:UNIT_MAP.kodi}
    ];
    for (let U of big) {
      if (!U.v) continue;
      if (rem >= U.v) {
        const c = Math.floor(rem / U.v);
        rem %= U.v;
        groups.push({count:c, nameScript:U.s, nameTrans:U.t});
      }
    }
    if (rem >= 100000) { const c=Math.floor(rem/100000); rem%=100000; groups.push({count:c, nameScript:"லட்சம்", nameTrans:"latcham"}); }
    if (rem >= 1000) { const c=Math.floor(rem/1000); rem%=1000; groups.push({count:c, nameScript:"ஆயிரம்", nameTrans:"aayiram"}); }
    if (rem >= 100) { const c=Math.floor(rem/100); rem%=100; groups.push({count:c, nameScript:"நூறு", nameTrans:"nooru"}); }
    if (rem > 0) { groups.push({count:rem, nameScript:"", nameTrans:""}); rem=0; }
  }

  const partsScript = [], partsTrans = [];
  for (let g of groups) {
    const c = Number(g.count);
    let smallS="", smallT="";
    if (c >= 100) { const r = threeDigitTamil(c); smallS = r.script; smallT = r.translit; }
    else if (c > 0 && c < 100) { const r = twoDigitTamil(c); smallS = r.script; smallT = r.translit; }
    else if (c === 1 && !g.nameScript) { smallS="ஒன்று"; smallT="onru"; }
    if (g.nameScript) {
      const prefixS = smallS || (c===1 ? "ஒரு" : String(c));
      const prefixT = smallT || (c===1 ? "oru" : String(c));
      partsScript.push(prefixS + " " + g.nameScript);
      partsTrans.push(prefixT + " " + g.nameTrans);
    } else {
      if (smallS) partsScript.push(smallS);
      if (smallT) partsTrans.push(smallT);
    }
  }

  let finalScript = partsScript.join(" ").trim();
  let finalTrans = partsTrans.join(" ").trim();
  if (!omitCurrency) { finalScript += " ரூபாய்"; finalTrans += " rupaai"; }
  if (decStr && Number(decStr) > 0) {
    const paise = Math.round(Number("0." + decStr) * 100);
    const p = convertNumberToTamil(String(paise), { omitCurrencySuffix: true });
    finalScript += " மற்றும் " + p.script + " பைசா";
    finalTrans += " and " + p.translit + " paisa";
  }
  return { script: finalScript, translit: finalTrans, groups };
}

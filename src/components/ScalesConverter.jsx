// ScalesConverter.jsx
import React, { useState, useMemo } from "react";

const linearUnits = [
  { key: "adi", label: "அடி (foot)", toMeter: 0.3048 },
  { key: "inch", label: "அங்குலம் (inch)", toMeter: 0.0254 },
  { key: "meter", label: "மீட்டர் (m)", toMeter: 1 },
  { key: "yard", label: "யார்ட் (yard)", toMeter: 0.9144 },
  { key: "km", label: "கிலோமீட்டர் (km)", toMeter: 1000 }
];

const areaUnits = [
  { key:"sqft", label:"சதுர அடி (sq ft)", toSqM: 0.092903 },
  { key:"cent", label:"சென்ட் (cent)", toSqM:40.468564 },
  { key:"acre", label:"ஏக்கர் (acre)", toSqM:4046.85642 },
  { key:"hect", label:"ஹெக்டர் (ha)", toSqM:10000 },
  { key:"sqm", label:"சதுர மீட்டர் (m²)", toSqM:1 }
];

function convertLinear(val, fromKey, toKey) {
  const v = parseFloat(String(val));
  if (isNaN(v)) return NaN;
  const from = linearUnits.find(u => u.key === fromKey);
  const to = linearUnits.find(u => u.key === toKey);
  if (!from || !to) return NaN;
  const meters = v * from.toMeter;
  return meters / to.toMeter;
}

function convertArea(val, fromKey, toKey) {
  const v = parseFloat(String(val));
  if (isNaN(v)) return NaN;
  const from = areaUnits.find(u => u.key === fromKey);
  const to = areaUnits.find(u => u.key === toKey);
  if (!from || !to) return NaN;
  const sqm = v * from.toSqM;
  return sqm / to.toSqM;
}

export default function ScalesConverter({ addHistory }) {
  const [linVal, setLinVal] = useState("1");
  const [linFrom, setLinFrom] = useState("adi");
  const [linTo, setLinTo] = useState("meter");
  const [areaVal, setAreaVal] = useState("1");
  const [areaFrom, setAreaFrom] = useState("sqft");
  const [areaTo, setAreaTo] = useState("sqm");

  const linOut = useMemo(()=> convertLinear(linVal, linFrom, linTo), [linVal, linFrom, linTo]);
  const areaOut = useMemo(()=> convertArea(areaVal, areaFrom, areaTo), [areaVal, areaFrom, areaTo]);

  function handleConvertLinear() {
    if (isNaN(linOut)) { alert("Invalid linear input"); return; }
    addHistory && addHistory({ type:"linear", input: `${linVal} ${linFrom} -> ${linTo}`, result: linOut });
    alert(`${linVal} ${linearUnits.find(u=>u.key===linFrom).label} = ${linOut} ${linearUnits.find(u=>u.key===linTo).label}`);
  }
  function handleConvertArea() {
    if (isNaN(areaOut)) { alert("Invalid area input"); return; }
    addHistory && addHistory({ type:"area", input: `${areaVal} ${areaFrom} -> ${areaTo}`, result: areaOut });
    alert(`${areaVal} ${areaUnits.find(u=>u.key===areaFrom).label} = ${areaOut} ${areaUnits.find(u=>u.key===areaTo).label}`);
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div className="card">
        <div className="card-head"><strong>Linear Units</strong><div className="muted">Convert length</div></div>
        <div style={{marginTop:12}} className="grid-3">
          <input className="input" value={linVal} onChange={(e)=> setLinVal(e.target.value)} />
          <select className="input" value={linFrom} onChange={(e)=> setLinFrom(e.target.value)}>
            {linearUnits.map(u=> <option key={u.key} value={u.key}>{u.label}</option>)}
          </select>
          <select className="input" value={linTo} onChange={(e)=> setLinTo(e.target.value)}>
            {linearUnits.map(u=> <option key={u.key} value={u.key}>{u.label}</option>)}
          </select>
        </div>
        <div style={{marginTop:12,display:"flex",gap:10}}>
          <button className="btn" onClick={handleConvertLinear} style={{minWidth:140}}>Convert</button>
          <div className="muted" style={{alignSelf:"center"}}>Preview: {isNaN(linOut) ? "Invalid" : linOut}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><strong>Area Units</strong><div className="muted">Convert area</div></div>
        <div style={{marginTop:12}} className="grid-3">
          <input className="input" value={areaVal} onChange={(e)=> setAreaVal(e.target.value)} />
          <select className="input" value={areaFrom} onChange={(e)=> setAreaFrom(e.target.value)}>
            {areaUnits.map(u=> <option key={u.key} value={u.key}>{u.label}</option>)}
          </select>
          <select className="input" value={areaTo} onChange={(e)=> setAreaTo(e.target.value)}>
            {areaUnits.map(u=> <option key={u.key} value={u.key}>{u.label}</option>)}
          </select>
        </div>
        <div style={{marginTop:12,display:"flex",gap:10}}>
          <button className="btn" onClick={handleConvertArea} style={{minWidth:140}}>Convert</button>
          <div className="muted" style={{alignSelf:"center"}}>Preview: {isNaN(areaOut) ? "Invalid" : areaOut}</div>
        </div>
      </div>
    </div>
  );
}

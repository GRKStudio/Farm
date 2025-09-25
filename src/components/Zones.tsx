"use client";
import { useMemo } from "react";
import { useMQTT } from "./MQTTProvider";
import type { ZoneState } from "@/lib/telemetry";

export default function Zones({zones}:{zones:Map<number, ZoneState>}){
  const { publishCmd } = useMQTT();
  const entries = useMemo(()=> Array.from(zones.entries()).sort((a,b)=> a[0]-b[0]), [zones]);

  return (
    <div id="zonesContainer">
      {entries.length===0 ? "После первого статуса (SHOW) зоны появятся здесь…" :
        entries.map(([k, z])=>(
          <div key={k} className="smart-card" style={{background:"transparent"}}>
            <h2>Зона {k} <span className="smart-pill">{z.mode}</span></h2>

            <div className="smart-slider">
              <div>MIN{k}</div>
              <input type="range" min={0} max={4000} step={10} defaultValue={z.min} onChange={(e)=>{/* локальное отображение */}} id={`min-${k}`} />
              <div><span id={`minv-${k}`}>{z.min}</span></div>
            </div>

            <div className="smart-slider">
              <div>MAX{k}</div>
              <input type="range" min={0} max={4000} step={10} defaultValue={z.max} id={`max-${k}`} />
              <div><span id={`maxv-${k}`}>{z.max}</span></div>
            </div>

            <div className="smart-zone-controls">
              <button className="smart-secondary" onClick={()=> publishCmd(`Z${k} AUTO`)}>Z{k} AUTO</button>
              <button className="smart-secondary" onClick={()=> publishCmd(`Z${k} ON`)}>Z{k} ON</button>
              <button className="smart-secondary" onClick={()=> publishCmd(`Z${k} OFF`)}>Z{k} OFF</button>
              <button onClick={()=>{
                const min = Number((document.getElementById(`min-${k}`) as HTMLInputElement).value);
                const max = Number((document.getElementById(`max-${k}`) as HTMLInputElement).value);
                if(min>=max){ alert("MIN должен быть < MAX"); return; }
                publishCmd(`SET MIN${k} ${min}`);
                publishCmd(`SET MAX${k} ${max}`);
                setTimeout(()=> publishCmd("SHOW"), 150);
              }}>Применить MIN/MAX</button>
            </div>
          </div>
        ))
      }
    </div>
  );
}

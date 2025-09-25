"use client";
import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

type Point = { ts:number; v:number };
type SeriesBag = Record<string, Point[]>;

export default function TelemetryChart({series}:{series:SeriesBag}){
  const canvasRef = useRef<HTMLCanvasElement|null>(null);
  const chartRef = useRef<Chart|null>(null);

  useEffect(()=>{
    const ctx = canvasRef.current?.getContext("2d");
    if(!ctx) return;

    if(!chartRef.current){
      chartRef.current = new Chart(ctx, {
        type:"line",
        data:{ labels:[], datasets:[] },
        options:{
          responsive:true, animation:false,
          plugins:{ legend:{ labels:{ color:"#eaf1ff" } } },
          scales:{
            x:{ ticks:{ color:"#99a3b3"}, grid:{ color:"rgba(255,255,255,0.05)"}},
            y:{ ticks:{ color:"#99a3b3"}, grid:{ color:"rgba(255,255,255,0.05)"}}
          }
        }
      });
    }
    const chart = chartRef.current;
    const labels = Object.values(series).reduce((acc, arr)=> arr.length>acc.length? arr:acc, [] as Point[]).map(p=> new Date(p.ts).toLocaleTimeString());
    chart.data.labels = labels;
    chart.data.datasets = Object.keys(series).map((label, i)=>({
      label, data: series[label].map(p=> p.v), borderWidth:2, tension:.25, fill:false
    }));
    chart.update("none");
  },[series]);

  return <canvas ref={canvasRef} className="smart-canvas" />;
}

"use client";

import React, { useEffect, useState } from "react";
import MagicBento, { BentoCardProps } from "./MagicBento2";
import { ChartPie, PieChart, X } from "lucide-react";
const DATA_RESET_DELAY = 120;
const FAULT_IMAGES: Record<string, string> = {
  "NORMAL": "/faults/fault1.mp4",
  "UNBALANCE": "/faults/fault2.mp4",
  "MISALIGNMENT": "/faults/fault3.mp4",
  "MECHANICAL LOOSENESS": "/faults/fault4.mp4",
  "CRACKED SHAFT": "/faults/fault5.mp4",
  "BEARING FAULT": "/faults/fault6.mp4",
  "WAITING FOR DATA": "/faults/fault7.mp4",
};
const FAULT_LABELS: Record<string, string> = {
  "NORMAL": "NORMAL",
  "UNBALANCE": "UNBALANCE",
  "MISALIGNMENT": "MISALIGNMENT",
  "MECHANICAL LOOSENESS": "MECHANICAL LOOSENESS",
  "CRACKED SHAFT": "CRACKED SHAFT",
  "BEARING FAULT": "BEARING FAULT",
};
type DiagnosisData = {
  fault: string;
  speed_hz: number;          // ✅ correct
  dominant_freqs: number[];
  orders: number[];
};

export default function DiagnosisCard() {
  const [data, setData] = useState<DiagnosisData | null>(null);
  const [open, setOpen] = useState(false);      // animation state
  const [mounted, setMounted] = useState(false); // DOM presence
const OPEN_DELAY = 300;   // ms
const CLOSE_DELAY = 300; // ms

const openCard = () => {
  setMounted(true);                // mount immediately
  setTimeout(() => setOpen(true), OPEN_DELAY); // animate in
};

const closeCard = () => {
  setOpen(false);                  // animate out
  setTimeout(() => setMounted(false), CLOSE_DELAY); // unmount after animation
};
  // ---------------- WebSocket ----------------
  useEffect(() => {
    if (typeof window === "undefined") return;

    const ws = new WebSocket("ws://192.168.4.10:8000/diagnosis-ws");

    ws.onopen = () => {
      console.log("✅ Diagnosis WS connected");
    };

ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);

  setData(prev => {
    // First message
    if (!prev) return msg;

    // Always allow WAITING state
    if (msg.fault === "WAITING FOR DATA") return msg;

    // Detect meaningful speed change
    const speedChanged =
      Math.abs((prev.speed_hz ?? 0) - (msg.speed_hz ?? 0)) > 0.2;

    // Update only if something important changed
    if (
      prev.fault !== msg.fault ||
      speedChanged
    ) {
      return msg;
    }

    // Otherwise keep previous state (prevents flicker)
    return prev;
  });
};


    ws.onerror = () => {};
    ws.onclose = () => {};

    return () => ws.close();
  }, []);

  // ---------------- Card Content ----------------
  const faultKey = data?.fault ?? "WAITING FOR DATA";
  const faultImage = FAULT_IMAGES[faultKey] || "/faults/fault7.png";

  const card: BentoCardProps[] = [
    {
      color: "#0a0a0a",
      label: "MOTOR DIAGNOSIS",
      title: data ? FAULT_LABELS[data.fault] ?? data.fault : "WAITING FOR DATA",
description: (
  <div className="flex flex-col items-center gap-4 px-5">

    {/* 🔹 Fault Animation (plays once, sticks on last frame) */}
    <video
      src={faultImage}
      className="w-28 h-auto rounded-lg opacity-90 transition-opacity duration-500"
      autoPlay
      muted
      playsInline
    />

    {/* 🔹 Speed */}
<div className="flex gap-3 text-sm">
  <span className="text-slate-400">Speed</span>
<span className="text-cyan-300 font-semibold">
  {typeof data?.speed_hz === "number"
    ? `${data.speed_hz.toFixed(2)} Hz`
    : "--"}
    
</span>
</div>

    {/* 🔹 Frequencies + Orders (2-column layout) */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 w-full ml-25">

      {/* Dominant Frequencies */}
      <div>
<div className="text-sm font-semibold mb-2 text-white">
  Fault-Responsible Peaks
</div>

        <div className="space-y-1 text-sm ml-7">
{data?.dominant_freqs?.length ? (
  data.dominant_freqs.map((f, i) => (
    <div key={i}>
      <span className="text-slate-400">Peak :</span>{" "}
      <span className="text-cyan-300 font-semibold">
        {f.toFixed(2)} Hz
      </span>
    </div>
  ))
) : (
  <div className="text-slate-500 text-sm">No mechanical peaks</div>
)}

        </div>
      </div>

      {/* Dominant Orders */}
      <div>
        <div className="text-sm font-semibold mb-2 text-white">
          Dominant Orders
        </div>

        <div className="space-y-1 text-sm ml-4">
{data?.orders?.length ? (
  data.orders.map((o, i) => (
    <div key={i}>
      <span className="text-slate-400 ">Order :</span>{" "}
      <span className="text-blue-400 font-semibold">
        {o.toFixed(2)} ×
      </span>
    </div>
  ))
) : (
  <div className="text-slate-500 text-sm">—</div>
)}

        </div>
      </div>

    </div>

  </div>
),


    },
  ];

  return (
    <>
      {/* ================= Floating Analysis Button ================= */}
<button
  onClick={() => (mounted ? closeCard() : openCard())}
  className={`
    fixed bottom-6 right-6 z-50
    w-14 h-14 rounded-full
    flex items-center justify-center

    bg-white hover:bg-white
    text-black

    shadow-lg shadow-cyan-500/40
    hover:shadow-xl hover:shadow-cyan-400/60

    transform transition-all duration-300 ease-in-out
    ${mounted ? "rotate-90" : "rotate-0"}
  `}
  title={mounted ? "Close Analysis" : "Open Analysis"}
>
  {/* Icon with smooth cross-fade */}
  <span
    className={`
      absolute transition-all duration-300
      ${mounted ? "opacity-0 scale-75" : "opacity-100 scale-100"}
    `}
  >
    <PieChart size={26} />
  </span>

  <span
    className={`
      absolute transition-all duration-300
      ${mounted ? "opacity-100 scale-100" : "opacity-0 scale-75"}
    `}
  >
    <X size={26} />
  </span>
</button>


      {/* ================= Centered Diagnosis Overlay ================= */}
{mounted && (
  <div className="fixed inset-0 z-40 pointer-events-none">
    
    {/* 🔹 Background blur layer */}
    <div
      className={`
        absolute inset-0
        bg-black/40
        transition-opacity duration-300
        ${open ? "opacity-100" : "opacity-0"}
        pointer-events-auto
      `}
      onClick={closeCard}
    />

    {/* 🔹 Right-docked diagnosis card */}
    <div
      className={`
        absolute bottom-6 right-6
        pointer-events-auto
        transform transition-all duration-300 ease-out
        ${open
          ? "opacity-100 translate-x-0 scale-100"
          : "opacity-0 translate-x-10 translate-y-10 scale-95"}
      `}
    >
      <MagicBento
        textAutoHide
        enableStars
        enableSpotlight
        enableBorderGlow
        enableTilt
        enableMagnetism
        clickEffect
        spotlightRadius={300}
        particleCount={12}
        glowColor="125, 249, 255"
        cards={card}
      />
    </div>
  </div>
)}

    </>
  );
}

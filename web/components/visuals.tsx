"use client";

import { LED_IDS, useHomeState, type LedId } from "./home-state";

/* ---------- House schematic for the overview ---------- */
const LED_POS: Record<LedId, { x: number; y: number }> = {
  "1": { x: 150, y: 124 },
  "2": { x: 330, y: 124 },
  "3": { x: 130, y: 200 },
  "4": { x: 350, y: 200 },
};

export function HouseSchematic() {
  const { leds, door, toggleLed } = useHomeState();
  const granted = door.RFIDaccess === "haveAccess";

  return (
    <svg viewBox="0 0 480 268" className="h-auto w-full" role="img" aria-label="Smart home schematic">
      <defs>
        <filter id="led-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* structure */}
      <g className="fill-none stroke-outline-variant" strokeWidth="1.5">
        <path d="M40 92 240 22 440 92" className="fill-surface-container-low" />
        <rect x="60" y="92" width="360" height="148" className="fill-surface-container-low" />
        <path d="M60 166h360M240 92v74M200 166v74M280 166v74" />
      </g>

      {/* LEDs */}
      {LED_IDS.map((id) => {
        const { x, y } = LED_POS[id];
        const on = leds[id];
        return (
          <g
            key={id}
            role="button"
            tabIndex={0}
            aria-label={`LED ${id}`}
            aria-pressed={on}
            onClick={() => toggleLed(id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleLed(id);
              }
            }}
            className="cursor-pointer outline-none [&:focus-visible>circle:last-of-type]:stroke-primary"
          >
            {on && <circle cx={x} cy={y} r="14" className="fill-primary/60" filter="url(#led-glow)" />}
            <circle
              cx={x}
              cy={y}
              r="9"
              strokeWidth="2"
              className={`transition-colors duration-200 ${on ? "fill-primary stroke-primary" : "fill-surface-container-highest stroke-outline-variant"}`}
            />
            <text x={x} y={y + 24} textAnchor="middle" className="fill-on-surface-variant font-mono text-[9px]">
              LED {id}
            </text>
          </g>
        );
      })}

      {/* door: panel narrows when open */}
      <rect x="219" y="194" width="42" height="46" rx="2" className="fill-surface-container-lowest stroke-outline" strokeWidth="1.5" />
      <rect
        x="221"
        y="196"
        width={door.isOpen ? 10 : 38}
        height="42"
        rx="1"
        strokeWidth="1.5"
        className={`transition-all duration-500 ${door.isOpen ? "fill-surface-container-high stroke-outline-variant" : "fill-surface-container stroke-primary/70"}`}
      />

      {/* RFID reader */}
      <rect x="267" y="202" width="9" height="15" rx="2" className={granted ? "fill-success" : "fill-error"} />
      <text x="290" y="213" className="fill-on-surface-variant font-mono text-[7px]">
        RFID
      </text>

      <text x="240" y="256" textAnchor="middle" className="fill-on-surface-variant font-mono text-[8px] tracking-wider">
        DOOR: {door.isOpen ? "OPEN" : "CLOSED"}
      </text>
    </svg>
  );
}

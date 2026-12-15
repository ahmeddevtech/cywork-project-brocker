"use client";

import { Fragment } from "react";
import { useHomeState, type LedId, type RfidAccess } from "./home-state";
import { Icon } from "./icons";

/* ---------- Status pills ---------- */
export function AccessPill({ access }: { access: RfidAccess }) {
  return (
    <span className="pill" data-mono data-tone={access === "granted" ? "success" : "error"}>
      {access}
    </span>
  );
}

/* ---------- JSON payload with light syntax colouring ---------- */
const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g;

export function JsonBlock({ value, label }: { value: unknown; label?: string }) {
  const text = JSON.stringify(value, null, 2);
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    let cls = "text-tertiary"; // numbers
    if (m[1] && m[2]) cls = "text-primary"; // keys
    else if (m[1]) cls = "text-warning"; // strings
    else if (m[3] === "true") cls = "text-success";
    else if (m[3]) cls = "text-error";
    parts.push(
      <Fragment key={i}>
        <span className={cls}>{m[1] ?? m[0]}</span>
        {m[2]}
      </Fragment>,
    );
    last = i + m[0].length;
  }
  parts.push(text.slice(last));

  return (
    <pre className="code-block" aria-label={label}>
      <code>{parts}</code>
    </pre>
  );
}

/* ---------- LED switch ---------- */
export function LedSwitch({ id }: { id: LedId }) {
  const { leds, toggleLed } = useHomeState();
  return (
    <button
      type="button"
      role="switch"
      className="switch"
      aria-checked={leds[id]}
      aria-label={`LED ${id}`}
      onClick={() => toggleLed(id)}
    />
  );
}

/* ---------- Door actuation buttons gated by RFID access ---------- */
export function DoorButtons() {
  const { door, setDoorOpen } = useHomeState();
  const locked = door.RFIDaccess !== "granted";
  return (
    <div className="grid grid-cols-2 gap-gutter-sm">
      <button
        type="button"
        className="btn"
        data-variant={!locked && !door.isOpen ? "primary" : undefined}
        disabled={locked || door.isOpen}
        onClick={() => setDoorOpen(true)}
      >
        <Icon name="door" />
        Open Door
      </button>
      <button
        type="button"
        className="btn"
        data-variant={!locked && door.isOpen ? "primary" : undefined}
        disabled={locked || !door.isOpen}
        onClick={() => setDoorOpen(false)}
      >
        <Icon name="lock" />
        Close Door
      </button>
    </div>
  );
}

export function AccessRestriction({ message }: { message: React.ReactNode }) {
  const { door } = useHomeState();
  if (door.RFIDaccess === "granted") {
    return (
      <div className="alert border-success/30 bg-success-container/40 text-on-success-container" role="status">
        <Icon name="check" className="size-4 flex-none" />
        <p>RFID access granted. Manual door actuation is available.</p>
      </div>
    );
  }
  return (
    <div className="alert" data-tone="error" role="status">
      <Icon name="alert" className="size-4 flex-none" />
      <p>{message}</p>
    </div>
  );
}

/* ---------- Preview controls for RFID authorization ---------- */
export function AuthPreviewButtons({ grantLabel, resetLabel }: { grantLabel: string; resetLabel: string }) {
  const { door, setAccess } = useHomeState();
  return (
    <div className="cluster">
      <button
        type="button"
        className="btn"
        data-variant="success"
        data-size="sm"
        aria-pressed={door.RFIDaccess === "granted"}
        onClick={() => setAccess("granted")}
      >
        <Icon name="scan" />
        {grantLabel}
      </button>
      <button
        type="button"
        className="btn"
        data-variant="danger"
        data-size="sm"
        aria-pressed={door.RFIDaccess === "noAccess"}
        onClick={() => setAccess("noAccess")}
      >
        <Icon name="reset" />
        {resetLabel}
      </button>
    </div>
  );
}

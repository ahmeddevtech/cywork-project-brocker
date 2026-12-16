"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

/* Mirrors db.json exactly.
   Live mode: JSON Server (shared with the Python bridge) is the source of truth.
   The page polls it every second and PATCHes it on every control, like the
   original app.js. If JSON Server can't be reached, the page falls back to a
   local, browser-only preview so the UI still works for demos. */
export type LedId = "1" | "2" | "3" | "4";
export type RfidAccess = "haveAccess" | "noAccess";

export type Leds = Record<LedId, boolean>;
export type Door = { RFIDaccess: RfidAccess; isOpen: boolean };

export type Connection = "connecting" | "live" | "offline";

export const LED_IDS: LedId[] = ["1", "2", "3", "4"];

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/$/, "");
const LEDS_URL = `${API_URL}/leds`;
const DOOR_URL = `${API_URL}/door`;
const POLL_MS = 1000;
const TIMEOUT_MS = 2000;

type HomeState = {
  leds: Leds;
  door: Door;
  connection: Connection;
  /** True while JSON Server is unreachable and the page runs its local preview. */
  preview: boolean;
  toggleLed: (id: LedId) => void;
  setAllLeds: (on: boolean) => void;
  setDoorOpen: (open: boolean) => void;
  /** Revoke RFID access (and close the door). The website can never grant access. */
  revokeAccess: () => void;
};

const HomeStateContext = createContext<HomeState | null>(null);

/* ---------- JSON Server helpers ---------- */
async function request(url: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...init,
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${url} → ${res.status}`);
  return res.json();
}

const patch = (url: string, body: unknown) => request(url, { method: "PATCH", body: JSON.stringify(body) });

function toLeds(data: unknown, fallback: Leds): Leds {
  const src = (data ?? {}) as Record<string, unknown>;
  const out = { ...fallback };
  for (const id of LED_IDS) if (typeof src[id] === "boolean") out[id] = src[id] as boolean;
  return out;
}

function toDoor(data: unknown): Door {
  const src = (data ?? {}) as Record<string, unknown>;
  return {
    RFIDaccess: src.RFIDaccess === "haveAccess" ? "haveAccess" : "noAccess",
    isOpen: Boolean(src.isOpen),
  };
}

export function HomeStateProvider({ children }: { children: React.ReactNode }) {
  const [leds, setLeds] = useState<Leds>({ "1": true, "2": true, "3": true, "4": true });
  const [door, setDoor] = useState<Door>({ RFIDaccess: "noAccess", isOpen: false });
  const [connection, setConnection] = useState<Connection>("connecting");

  const live = connection === "live";
  // Bumped on every write so an in-flight poll can't overwrite a newer optimistic update.
  const writeSeq = useRef(0);

  /* ---------- polling ---------- */
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const loop = async () => {
      const seq = writeSeq.current;
      try {
        const [ledsData, doorData] = await Promise.all([request(LEDS_URL), request(DOOR_URL)]);
        if (!active) return;
        setConnection("live");
        // Skip results that started before a write; the next poll will catch up.
        if (seq === writeSeq.current) {
          setLeds((prev) => toLeds(ledsData, prev));
          setDoor(toDoor(doorData));
        }
      } catch {
        if (active) setConnection("offline");
      }
      if (active) timer = setTimeout(loop, POLL_MS);
    };

    loop();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  // Live writes: apply optimistically (done by caller), PATCH, then adopt the server's answer.
  const write = useCallback(async (url: string, body: unknown, apply: (server: unknown) => void) => {
    const seq = ++writeSeq.current;
    try {
      const server = await patch(url, body);
      if (seq === writeSeq.current) apply(server);
    } catch {
      setConnection("offline");
    }
  }, []);

  /* ---------- LEDs ---------- */
  const toggleLed = useCallback(
    (id: LedId) => {
      const next = !leds[id];
      setLeds((prev) => ({ ...prev, [id]: next }));
      if (live) write(LEDS_URL, { [id]: next }, (s) => setLeds((prev) => toLeds(s, prev)));
    },
    [leds, live, write],
  );

  const setAllLeds = useCallback(
    (on: boolean) => {
      const next: Leds = { "1": on, "2": on, "3": on, "4": on };
      setLeds(next);
      if (live) write(LEDS_URL, next, (s) => setLeds((prev) => toLeds(s, prev)));
    },
    [live, write],
  );

  /* ---------- door & RFID ---------- */
  // RFIDaccess is only ever granted by a real card scan (Arduino → bridge → JSON Server).
  // The website may revoke it (reset to noAccess), never grant it. Revoking also closes the door.
  const revokeAccess = useCallback(() => {
    const next: Door = { RFIDaccess: "noAccess", isOpen: false };
    setDoor(next);
    if (live) write(DOOR_URL, next, (s) => setDoor(toDoor(s)));
  }, [live, write]);

  // Manual actuation is only honoured while access is granted (the bridge enforces this too).
  const setDoorOpen = useCallback(
    (open: boolean) => {
      if (door.RFIDaccess !== "haveAccess") return;
      setDoor((prev) => ({ ...prev, isOpen: open }));
      if (live) write(DOOR_URL, { isOpen: open }, (s) => setDoor(toDoor(s)));
    },
    [door.RFIDaccess, live, write],
  );

  const value = useMemo(
    () => ({
      leds,
      door,
      connection,
      preview: connection === "offline",
      toggleLed,
      setAllLeds,
      setDoorOpen,
      revokeAccess,
    }),
    [leds, door, connection, toggleLed, setAllLeds, setDoorOpen, revokeAccess],
  );

  return <HomeStateContext.Provider value={value}>{children}</HomeStateContext.Provider>;
}

export function useHomeState() {
  const ctx = useContext(HomeStateContext);
  if (!ctx) throw new Error("useHomeState must be used inside <HomeStateProvider>");
  return ctx;
}

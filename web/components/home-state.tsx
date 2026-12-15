"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/* Mirrors db.json exactly. UI-only for now: state lives in the browser and is
   not yet synced with JSON Server. */
export type LedId = "1" | "2" | "3" | "4";
export type RfidAccess = "granted" | "noAccess";

export type Leds = Record<LedId, boolean>;
export type Door = { RFIDaccess: RfidAccess; isOpen: boolean };

export type Scenario =
  | { kind: "idle" }
  | { kind: "authorized" | "denied"; phase: "running" | "complete"; remaining: number };

export const LED_IDS: LedId[] = ["1", "2", "3", "4"];
export const AUTO_CLOSE_SECONDS = 5;
export const BUZZER_SECONDS = 15;

type HomeState = {
  leds: Leds;
  door: Door;
  scenario: Scenario;
  toggleLed: (id: LedId) => void;
  setAllLeds: (on: boolean) => void;
  setAccess: (access: RfidAccess) => void;
  setDoorOpen: (open: boolean) => void;
  runScenario: (kind: "authorized" | "denied") => void;
};

const HomeStateContext = createContext<HomeState | null>(null);

export function HomeStateProvider({ children }: { children: React.ReactNode }) {
  const [leds, setLeds] = useState<Leds>({ "1": true, "2": true, "3": true, "4": true });
  const [door, setDoor] = useState<Door>({ RFIDaccess: "noAccess", isOpen: false });
  const [scenario, setScenario] = useState<Scenario>({ kind: "idle" });

  const toggleLed = useCallback((id: LedId) => {
    setLeds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const setAllLeds = useCallback((on: boolean) => {
    setLeds({ "1": on, "2": on, "3": on, "4": on });
  }, []);

  // Losing access always leaves the door closed, as the hardware does.
  const setAccess = useCallback((access: RfidAccess) => {
    setScenario({ kind: "idle" });
    setDoor((prev) => ({ RFIDaccess: access, isOpen: access === "granted" ? prev.isOpen : false }));
  }, []);

  // Manual actuation is only honoured while access is granted.
  const setDoorOpen = useCallback((open: boolean) => {
    setDoor((prev) => (prev.RFIDaccess === "granted" ? { ...prev, isOpen: open } : prev));
  }, []);

  const runScenario = useCallback((kind: "authorized" | "denied") => {
    if (kind === "authorized") {
      setDoor({ RFIDaccess: "granted", isOpen: true });
      setScenario({ kind, phase: "running", remaining: AUTO_CLOSE_SECONDS });
    } else {
      setDoor({ RFIDaccess: "noAccess", isOpen: false });
      setScenario({ kind, phase: "running", remaining: BUZZER_SECONDS });
    }
  }, []);

  // One-second countdown for the running scenario.
  useEffect(() => {
    if (scenario.kind === "idle" || scenario.phase !== "running") return;
    const timer = setTimeout(() => {
      const remaining = scenario.remaining - 1;
      if (remaining > 0) {
        setScenario({ ...scenario, remaining });
        return;
      }
      if (scenario.kind === "authorized") {
        setDoor({ RFIDaccess: "noAccess", isOpen: false });
      }
      setScenario({ ...scenario, phase: "complete", remaining: 0 });
    }, 1000);
    return () => clearTimeout(timer);
  }, [scenario]);

  const value = useMemo(
    () => ({ leds, door, scenario, toggleLed, setAllLeds, setAccess, setDoorOpen, runScenario }),
    [leds, door, scenario, toggleLed, setAllLeds, setAccess, setDoorOpen, runScenario],
  );

  return <HomeStateContext.Provider value={value}>{children}</HomeStateContext.Provider>;
}

export function useHomeState() {
  const ctx = useContext(HomeStateContext);
  if (!ctx) throw new Error("useHomeState must be used inside <HomeStateProvider>");
  return ctx;
}

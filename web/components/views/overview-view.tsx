"use client";

import { LED_IDS, useHomeState } from "../home-state";
import { Icon } from "../icons";
import { HouseSchematic } from "../visuals";
import { AccessPill, AllLedsSwitch, AccessRestriction, DoorButtons, JsonBlock, LedSwitch, ResetAccessButton } from "../widgets";

export function OverviewView() {
  const { leds, door, preview } = useHomeState();
  const onCount = LED_IDS.filter((id) => leds[id]).length;
  const granted = door.RFIDaccess === "haveAccess";

  return (
    <div className="split [--aside-width:22rem]">
      {/* main column (below lg both columns dissolve into the split grid so
          sections can be reordered: viz, quick LEDs, door, state) */}
      <div className="stack min-w-0 gap-card-gap max-lg:contents">
        <section className="card" aria-labelledby="viz-title">
          <div className="card-header">
            <div className="stack gap-gutter-xs">
              <h2 id="viz-title" className="card-title">Smart Home Visualization</h2>
              <p className="card-description">
                Interactive schematic reflecting LED 1–4, door actuator, and RFID reader states.
              </p>
            </div>
          </div>
          <div>
            <span className="pill" data-tone={granted ? "success" : "error"}>
              <Icon name={granted ? "shieldCheck" : "shieldAlert"} className="size-3" />
              RFID: {granted ? "Access Granted" : "No Access"}
            </span>
          </div>
          <div className="well px-gutter-sm py-gutter-md sm:px-gutter-xl">
            <HouseSchematic />
          </div>
          <div className="card-footer">
            <div className="cluster gap-gutter-md">
              <span className="text-label-sm">Interactive Preview:</span>
              <ResetAccessButton />
            </div>
            <p className="text-body-sm w-full text-on-surface-variant">
              {preview
                ? "JSON Server is offline: LED controls change a local preview only. RFID access comes only from the Arduino card reader."
                : "Live: every control writes to JSON Server and the bridge forwards it to the Arduino. RFID access comes only from the card reader."}
            </p>
          </div>
        </section>

        <section className="card max-lg:order-3" aria-labelledby="state-title">
          <div className="card-header">
            <div className="stack gap-gutter-xs">
              <h2 id="state-title" className="card-title">Current System State</h2>
              <p className="card-description">Live state mirrored from the JSON Server schema.</p>
            </div>
            <span className="pill" data-mono data-tone="primary">{onCount}/4 LEDs ON</span>
          </div>
          <dl className="grid gap-gutter-sm sm:grid-cols-3">
            <div className="well stack gap-gutter-xs p-gutter-md">
              <dt className="text-label-sm text-on-surface-variant">LEDs 1–4</dt>
              <dd className="text-mono-sm">
                {LED_IDS.map((id) => `${id}:${leds[id] ? "ON" : "OFF"}`).join(" · ")}
              </dd>
            </div>
            <div className="well stack gap-gutter-xs p-gutter-md">
              <dt className="text-label-sm text-on-surface-variant">RFID Access</dt>
              <dd className={`text-mono-sm ${granted ? "text-success" : "text-error"}`}>{door.RFIDaccess}</dd>
            </div>
            <div className="well stack gap-gutter-xs p-gutter-md">
              <dt className="text-label-sm text-on-surface-variant">Door State</dt>
              <dd className="text-mono-sm">
                {door.isOpen ? "Open" : "Closed"} (isOpen: {String(door.isOpen)})
              </dd>
            </div>
          </dl>
          <JsonBlock value={{ leds, door }} label="JSON Server state" />
        </section>
      </div>

      {/* aside */}
      <div className="stack min-w-0 gap-card-gap max-lg:contents">
        <section className="card max-lg:order-1" aria-labelledby="quick-leds-title">
          <div className="card-header">
            <div className="stack gap-gutter-xs">
              <h2 id="quick-leds-title" className="card-title">Quick LED Controls</h2>
              <p className="card-description">Independent switches for LED 1 through LED 4.</p>
            </div>
            <Icon name="bulb" className="size-4 text-primary" />
          </div>
          <div
            className={`flex items-center justify-between rounded-[var(--radius-DEFAULT)] border px-gutter-md py-2.5 transition-colors ${
              onCount === 4 ? "border-primary/50 bg-primary/10" : "border-outline-variant bg-surface-container"
            }`}
          >
            <span className="flex items-center gap-gutter-sm">
              <Icon name="bulb" className={`size-4 ${onCount > 0 ? "text-primary" : "text-outline"}`} />
              <span className="text-label-lg">All LEDs</span>
              <span className={`text-mono-sm ${onCount > 0 ? "text-primary" : "text-on-surface-variant"}`}>
                {onCount}/4 ON
              </span>
            </span>
            <AllLedsSwitch />
          </div>
          <ul className="stack gap-gutter-sm">
            {LED_IDS.map((id) => (
              <li
                key={id}
                className="flex items-center justify-between rounded-[var(--radius-DEFAULT)] border border-outline-variant bg-surface-container-lowest px-gutter-md py-2.5"
              >
                <span className="flex items-center gap-gutter-sm">
                  <span
                    className={`status-dot ${leds[id] ? "text-primary" : "text-outline"}`}
                    data-live={leds[id]}
                  />
                  <span className="text-label-lg">LED {id}</span>
                  <span className={`text-mono-sm ${leds[id] ? "text-primary" : "text-on-surface-variant"}`}>
                    {leds[id] ? "ON" : "OFF"}
                  </span>
                </span>
                <LedSwitch id={id} />
              </li>
            ))}
          </ul>
        </section>

        <section className="card max-lg:order-2" aria-labelledby="door-ctl-title">
          <div className="card-header">
            <div className="stack gap-gutter-xs">
              <h2 id="door-ctl-title" className="card-title">Door Control</h2>
              <p className="card-description">Actuate the entry door when RFID access is granted.</p>
            </div>
            <AccessPill access={door.RFIDaccess} />
          </div>
          <AccessRestriction
            message={
              <>
                Controls are restricted while <code>RFIDaccess</code> is <code>noAccess</code>. Scan an
                authorized RFID card to unlock.
              </>
            }
          />
          <DoorButtons />
        </section>
      </div>
    </div>
  );
}

import { Fragment } from "react";
import { Icon, type IconName } from "../icons";

const NODES: { icon: IconName; name: string; role: string }[] = [
  { icon: "chip", name: "Arduino", role: "Sensors & Actuators" },
  { icon: "terminal", name: "Python Bridge", role: "Serial ⇄ HTTP" },
  { icon: "database", name: "JSON Server", role: "State Store" },
  { icon: "monitor", name: "Next.js", role: "Dashboard UI" },
];

// Link labels sit between nodes; the last one points back into the store.
const LINKS: { label: string; reverse?: boolean }[] = [
  { label: "USB Serial" },
  { label: "REST API" },
  { label: "Fetch / Poll", reverse: true },
];

const LAYERS: { icon: IconName; title: string; items: string[] }[] = [
  {
    icon: "chip",
    title: "Arduino Layer",
    items: [
      "Reads RFID cards via the hardware reader.",
      "Controls physical LEDs (LED 1 through LED 4).",
      "Controls the door servo actuator.",
      "Activates the buzzer on unauthorized access.",
      "Handles hardware-level behavior and access logic.",
    ],
  },
  {
    icon: "terminal",
    title: "Python Bridge",
    items: [
      "Communicates with Arduino over USB Serial.",
      "Processes incoming hardware messages.",
      "Sends relevant state updates to JSON Server.",
      "Receives website-related commands and forwards supported commands to Arduino.",
    ],
  },
  {
    icon: "database",
    title: "JSON Server",
    items: [
      "Provides the REST API used by the frontend and Python bridge.",
      "Stores the LED (leds) and door (door) state.",
      "Uses the existing JSON structure without extra synthetic fields.",
    ],
  },
  {
    icon: "monitor",
    title: "Next.js Frontend",
    items: [
      "Presents the smart home dashboard.",
      "Displays current LED and door states.",
      "Sends control requests through the JSON Server API.",
      "Provides the guided project presentation experience.",
    ],
  },
];

export function ArchitectureView() {
  return (
    <>
      <section className="card" aria-labelledby="pipeline-title">
        <div className="stack gap-gutter-xs">
          <h2 id="pipeline-title" className="card-title">Hardware-to-Web Pipeline</h2>
          <p className="card-description">Bidirectional state synchronization across physical and web layers.</p>
        </div>

        <ol className="flex flex-col items-stretch gap-gutter-sm lg:flex-row lg:items-center">
          {NODES.map((node, i) => (
            <Fragment key={node.name}>
              <li className="flex flex-1 items-center gap-gutter-md rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-md lg:flex-col lg:gap-gutter-sm lg:text-center">
                <span className="icon-tile">
                  <Icon name={node.icon} />
                </span>
                <div>
                  <p className="text-title-md">{node.name}</p>
                  <p className="text-mono-sm text-on-surface-variant">{node.role}</p>
                </div>
              </li>
              {LINKS[i] && (
                <li
                  aria-label={`${LINKS[i].label}${LINKS[i].reverse ? ", towards JSON Server" : ""}`}
                  className={`flex items-center justify-center gap-gutter-xs lg:flex-col ${
                    LINKS[i].reverse ? "text-success" : "text-primary"
                  }`}
                >
                  <span className="text-mono-sm whitespace-nowrap">{LINKS[i].label}</span>
                  <Icon
                    name="arrowRight"
                    className={`size-4 rotate-90 lg:rotate-0 ${LINKS[i].reverse ? "-scale-x-100" : ""}`}
                  />
                </li>
              )}
            </Fragment>
          ))}
        </ol>
      </section>

      <div className="grid gap-card-gap md:grid-cols-2">
        {LAYERS.map((layer) => (
          <section key={layer.title} className="card" aria-labelledby={`layer-${layer.icon}`}>
            <div className="flex items-center gap-gutter-sm">
              <span className="icon-tile">
                <Icon name={layer.icon} />
              </span>
              <h2 id={`layer-${layer.icon}`} className="card-title">{layer.title}</h2>
            </div>
            <ul className="stack gap-1.5">
              {layer.items.map((item) => (
                <li key={item} className="text-body-sm flex gap-gutter-sm text-on-surface-variant">
                  <span className="mt-2 size-1 flex-none rounded-full bg-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

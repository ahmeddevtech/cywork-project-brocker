"use client";

import { AUTO_CLOSE_SECONDS, BUZZER_SECONDS, useHomeState } from "../home-state";
import { Icon, type IconName } from "../icons";

type Step = { icon: IconName; text: React.ReactNode };

const AUTHORIZED_STEPS: Step[] = [
  { icon: "check", text: "Green access indicator activates on the hardware and dashboard." },
  { icon: "door", text: "Servo actuator opens the door automatically." },
  { icon: "timer", text: `Door closes automatically after ${AUTO_CLOSE_SECONDS} seconds.` },
  { icon: "sliders", text: "Website controls become available per system authorization logic." },
];

const DENIED_STEPS: Step[] = [
  { icon: "alert", text: "Red access indicator triggers on the RFID reader and dashboard." },
  { icon: "door", text: <>Door remains locked and closed (<code>isOpen: false</code>).</> },
  { icon: "bell", text: `Hardware buzzer alarm activates for ${BUZZER_SECONDS} seconds.` },
  { icon: "lock", text: "Website door control access remains restricted." },
];

export function SecurityView() {
  const { scenario, runScenario, setAccess, preview, door } = useHomeState();
  const running = scenario.kind !== "idle" && scenario.phase === "running";

  const authRemaining = scenario.kind === "authorized" ? scenario.remaining : AUTO_CLOSE_SECONDS;
  const deniedRemaining = scenario.kind === "denied" ? scenario.remaining : BUZZER_SECONDS;

  let status = { tone: undefined as string | undefined, label: "Idle", message: "Select a scenario above to preview the timed RFID behavior." };
  if (!preview) {
    const ok = door.RFIDaccess === "haveAccess";
    status = {
      tone: ok ? "success" : "error",
      label: "Live",
      message: ok
        ? `Authorized card scanned. Door is ${door.isOpen ? "open" : "closed"}.`
        : "Waiting for an authorized card on the RFID reader. Demos are available in preview mode.",
    };
  } else if (scenario.kind === "authorized") {
    status =
      scenario.phase === "running"
        ? { tone: "success", label: "Running", message: `Access granted. Door open — auto-close in ${scenario.remaining}s.` }
        : { tone: "primary", label: "Complete", message: "Door closed automatically. RFIDaccess returned to noAccess." }
  } else if (scenario.kind === "denied") {
    status =
      scenario.phase === "running"
        ? { tone: "error", label: "Alarm", message: `Access denied. Door locked — buzzer: ${scenario.remaining}s.` }
        : { tone: "primary", label: "Complete", message: "Buzzer alarm finished. Door stayed locked and closed." };
  }

  return (
    <>
      <div className="grid gap-card-gap md:grid-cols-2">
        <ScenarioCard
          tone="success"
          icon="shieldCheck"
          title="Authorized Access"
          subtitle="Valid RFID Card Scanned"
          badge="Granted"
          steps={AUTHORIZED_STEPS}
          meter={`Auto-close: ${authRemaining}s`}
          action="Demonstrate Authorized"
          active={scenario.kind === "authorized" && scenario.phase === "running"}
          disabled={running || !preview}
          onRun={() => runScenario("authorized")}
        />
        <ScenarioCard
          tone="error"
          icon="shieldAlert"
          title="Unauthorized Access"
          subtitle="Unrecognized RFID Card"
          badge="Denied"
          steps={DENIED_STEPS}
          meter={`Buzzer: ${deniedRemaining}s`}
          action="Demonstrate Denied"
          active={scenario.kind === "denied" && scenario.phase === "running"}
          disabled={running || !preview}
          onRun={() => runScenario("denied")}
        />
      </div>

      <section className="card md:flex-row md:items-center md:justify-between" aria-labelledby="scenario-preview-title">
        <div className="stack gap-gutter-xs">
          <h2 id="scenario-preview-title" className="text-label-sm text-on-surface-variant">
            Interactive Scenario Preview
          </h2>
          <p className="text-title-md" aria-live="polite">{status.message}</p>
        </div>
        <div className="cluster">
          <span className="pill" data-mono data-tone={status.tone}>
            {(running || !preview) && <span className="status-dot" data-live="true" />}
            {status.label}
          </span>
          {preview && scenario.kind !== "idle" && (
            <button type="button" className="btn" data-variant="ghost" data-size="sm" onClick={() => setAccess("noAccess")}>
              <Icon name="reset" />
              Reset
            </button>
          )}
        </div>
      </section>
    </>
  );
}

function ScenarioCard(props: {
  tone: "success" | "error";
  icon: IconName;
  title: string;
  subtitle: string;
  badge: string;
  steps: Step[];
  meter: string;
  action: string;
  active: boolean;
  disabled: boolean;
  onRun: () => void;
}) {
  const accent = props.tone === "success" ? "text-success" : "text-error";
  return (
    <section
      className={`card ${props.active ? (props.tone === "success" ? "border-success/60" : "border-error/60") : ""}`}
      aria-labelledby={`${props.tone}-title`}
    >
      <div className="card-header">
        <div className="flex items-center gap-gutter-sm">
          <span className="icon-tile" data-tone={props.tone}>
            <Icon name={props.icon} />
          </span>
          <div>
            <h2 id={`${props.tone}-title`} className="card-title">{props.title}</h2>
            <p className={`text-label-sm ${accent}`}>{props.subtitle}</p>
          </div>
        </div>
        <span className="pill" data-tone={props.tone}>{props.badge}</span>
      </div>

      <ul className="stack flex-1 gap-gutter-sm">
        {props.steps.map((step, i) => (
          <li key={i} className="text-body-sm flex gap-gutter-sm">
            <Icon name={step.icon} className={`mt-0.5 size-4 flex-none ${accent}`} />
            <span>{step.text}</span>
          </li>
        ))}
      </ul>

      <div className="card-footer">
        <span className={`text-mono-sm ${props.active ? accent : "text-on-surface-variant"}`} aria-live="polite">
          {props.meter}
        </span>
        <button
          type="button"
          className="btn"
          data-variant={props.tone === "success" ? "success" : "danger"}
          disabled={props.disabled}
          onClick={props.onRun}
        >
          <Icon name={props.tone === "success" ? "scan" : "bell"} />
          {props.action}
        </button>
      </div>
    </section>
  );
}

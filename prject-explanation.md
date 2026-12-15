# AetherHome — Smart Home Simulator Project Guide

## 1. How the Project Works Globally

**AetherHome** is a connected Smart Home Simulator that bridges physical **Arduino** hardware with a modern **Next.js** web dashboard. It is designed to both **control live hardware** and **present the system's architecture and security behavior** in a clean, product-grade interface.

### End-to-End Data Flow

```text
Arduino  ──(USB Serial)──▶  Python Bridge  ──(REST HTTP)──▶  JSON Server  ◀──(Fetch / Poll)──  Next.js Frontend
```

1. **Arduino (Hardware Layer)**
   - Reads RFID cards using the physical RFID reader module.
   - Drives four physical LEDs (`LED 1`, `LED 2`, `LED 3`, `LED 4`).
   - Controls the door servo actuator (`Open` / `Closed`).
   - Activates the hardware buzzer alarm on unauthorized access.
   - Enforces hardware-level access logic and timing (5-second auto-close, 15-second buzzer).

2. **Python Bridge (Serial-to-HTTP Middleware)**
   - Connects to the Arduino over **USB Serial**.
   - Parses incoming hardware state messages (such as RFID scan results and door changes) and sends updates to **JSON Server**.
   - Listens for website-originated state changes from JSON Server and forwards supported commands back to the Arduino over USB Serial.

3. **JSON Server (Single Source of Truth)**
   - Provides the local REST API shared by the Python Bridge and the Next.js Frontend.
   - Stores only the exact hardware state structure in `db.json`:

```json
{
  "leds": {
    "1": true,
    "2": true,
    "3": true,
    "4": true
  },
  "door": {
    "RFIDaccess": "noAccess",
    "isOpen": false
  },
  "$schema": "./node_modules/json-server/schema.json"
}
```

4. **Next.js Frontend (Dashboard UI)**
   - Polls and updates the JSON Server state to display live LED and door status.
   - Sends toggle and door actuation requests through the REST API.
   - Clearly displays a **Disconnected (Preview)** state when hardware is offline rather than faking live hardware telemetry.

### Data & Fidelity Rules
- **No invented room names:** The four lighting channels are strictly labeled `LED 1` through `LED 4`.
- **No synthetic telemetry:** The UI never fabricates energy usage, temperatures, occupancy, user databases, RFID card lists, or event histories.
- **Authorization-gated controls:** Manual door controls (`Open Door` / `Close Door`) remain disabled whenever `door.RFIDaccess` is `"noAccess"`.

### Shared Application Shell
Every page shares a persistent layout:
- **Sidebar Navigation:** Links to **Overview**, **Rooms & Lighting**, **Door Control**, **Security & RFID**, and **System Architecture**, collapsing into a slide-out drawer on mobile and tablet screens.
- **Sticky Header:** Shows the current page title, a short description, the active **Live Dashboard Mode** pill, and the **Arduino connection status** indicator.

---

## 2. Page-by-Page Breakdown

### 1. Overview Dashboard
**Purpose:** Gives an at-a-glance summary of the entire smart home and provides quick interactive controls.

- **Smart Home Visualization:** An architectural schematic displaying `LED 1`–`LED 4` (illuminated cyan when ON, dimmed when OFF), the entry door (visually swinging open or closed), and the RFID reader indicator (red for `noAccess`, green for `haveAccess`).
- **Interactive Preview Bar:** Lets presenters simulate an authorized RFID scan or reset to `noAccess` directly in the browser.
- **Quick LED Controls:** Four independent toggle switches for `LED 1` through `LED 4` with immediate visual feedback.
- **Door Control Card:** `Open Door` and `Close Door` buttons that stay locked behind a restriction banner until `RFIDaccess` is `"haveAccess"`.
- **Current System State:** Displays a 3-tile summary (`LEDs 1–4`, `RFID Access`, `Door State`) alongside the live JSON Server payload.

---

### 2. Rooms & Lighting
**Purpose:** Dedicated lighting control interface for the four independent hardware LEDs.

- **Top Summary & Batch Actions:** Shows the active LED count (e.g., `4 / 4 ON`) and provides **Turn All ON** and **Turn All OFF** buttons.
- **Four Independent LED Cards (`LED 1`–`LED 4`):**
  - Displays the LED identifier (`LED 1`–`LED 4`) and its exact JSON key (`leds["1"]`–`leds["4"]`).
  - Features a visual bulb illustration that glows cyan when active and dims when inactive.
  - Shows an `ON` / `OFF` status pill, the raw boolean (`true` / `false`), and an accessible toggle switch.
- **JSON Server Lighting Payload:** Mirrors the live `leds` object in real time as switches are toggled.

---

### 3. Door Control
**Purpose:** Dedicated interface for monitoring and actuating the entry door servo.

- **Door Actuator Visualization:** A prominent animated SVG door frame that smoothly opens or closes in response to `door.isOpen`, paired with a `Door Open` / `Door Closed` status badge.
- **Preview Authorization Bar:** Allows switching `RFIDaccess` between `haveAccess` and `noAccess` to demonstrate how authorization unlocks or restricts the UI.
- **RFID & Door Controls:**
  - Displays the current `RFIDaccess` status pill (`noAccess` in red, `haveAccess` in green).
  - Shows a clear restriction alert when `RFIDaccess` is `"noAccess"` and disables both **Open Door** and **Close Door** buttons.
  - Enables manual door actuation as soon as `RFIDaccess` becomes `"haveAccess"`.
- **JSON Server Door Schema:** Displays the live `{ "door": { "RFIDaccess": ..., "isOpen": ... } }` object.

---

### 4. Security & RFID
**Purpose:** Explains and interactively demonstrates the project's two RFID access control scenarios without fabricating user or card databases.

- **Authorized Access Scenario (Green):**
  - Green access indicator activates on hardware and dashboard.
  - Door opens automatically via the servo actuator.
  - Door automatically closes after **5 seconds**.
  - Website door controls become available according to system authorization logic.
  - Includes a **Demonstrate Authorized** button that runs a live 5-second auto-close countdown.
- **Unauthorized Access Scenario (Red):**
  - Red access indicator triggers on the RFID reader and dashboard.
  - Door remains locked and closed (`isOpen: false`).
  - Hardware buzzer alarm activates for **15 seconds**.
  - Website door control access remains restricted.
  - Includes a **Demonstrate Denied** button that runs a live 15-second buzzer countdown.
- **Interactive Scenario Preview Bar:** Displays real-time status messages and countdown timers (`Auto-close in 5s` or `Buzzer: 15s`) when demonstrating either scenario.

---

### 5. System Architecture
**Purpose:** Visualizes how data and commands flow between hardware, middleware, API storage, and the web interface.

- **Hardware-to-Web Pipeline Diagram:** A directional flow diagram connecting **Arduino** → (`USB Serial`) → **Python Bridge** → (`REST API`) → **JSON Server** ← (`Fetch / Poll`) ← **Next.js**.
- **Layer Responsibility Cards:** Four dedicated cards detailing the exact responsibilities of:
  1. **Arduino Layer** (RFID reading, LEDs 1–4, door servo, buzzer, hardware logic).
  2. **Python Bridge** (USB Serial communication, message parsing, JSON Server updates, command forwarding).
  3. **JSON Server** (REST API hosting, LED and door state persistence, schema fidelity).
  4. **Next.js Frontend** (dashboard presentation, state display, API control requests).

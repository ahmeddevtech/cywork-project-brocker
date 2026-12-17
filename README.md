# AetherHome — Smart Home Simulator

AetherHome connects a physical **Arduino** smart-home model to a **Next.js** web dashboard. From the browser you can switch four LEDs on and off and open or close a servo-driven door, but only after an authorized RFID card has been scanned on the hardware.

## How it works

```text
Arduino  ──(USB Serial)──▶  Python Bridge  ──(REST)──▶  JSON Server  ◀──(Fetch / Poll)──  Next.js dashboard
```

| Layer | Location | Role |
| --- | --- | --- |
| Arduino firmware | [firmware/sketch/sketch.ino](firmware/sketch/sketch.ino) | Reads RFID cards, drives LEDs 1–4, the door servo, the green/red indicators, the buzzer and a 16x2 I2C LCD. |
| Python bridge | [python/bridge.py](python/bridge.py) | Talks to the Arduino over USB serial and keeps it in sync with JSON Server. |
| JSON Server | [db.json](db.json) | REST API on port `3001` and the single source of truth for the home's state. |
| Web dashboard | [web/](web/) | Next.js app that shows the live state and sends control requests. |

### Shared state

JSON Server holds only this structure:

```json
{
  "leds": { "1": false, "2": false, "3": false, "4": false },
  "door": { "RFIDaccess": "noAccess", "isOpen": false }
}
```

- `leds["1"]` to `leds["4"]`: each LED is on (`true`) or off (`false`).
- `door.RFIDaccess`: `"haveAccess"` after an authorized card scan, `"noAccess"` otherwise.
- `door.isOpen`: whether the door servo is open.

### Access rules

- **Only the RFID reader can grant access.** The website can revoke it (reset to `noAccess`) but never grant it.
- When a card is scanned, the Arduino reports the result over serial:
  - **Authorized card:** LCD shows "You have access", the green LED lights and the buzzer beeps twice. `RFIDaccess` becomes `haveAccess`.
  - **Unknown card:** LCD shows "No Access !", the red LED lights and the buzzer sounds for 2 seconds. `RFIDaccess` becomes `noAccess`.
- The dashboard's **Open Door / Close Door** buttons stay disabled while `RFIDaccess` is `noAccess`.
- The bridge enforces the same rule: if the door is marked open without access, it forces it closed in JSON Server and on the Arduino.

The authorized card UID is hard-coded in the sketch (`content.substring(1) == "..."`). Change it to match your own card.

### Serial protocol

Messages are one JSON object per line at **9600 baud**.

| Direction | Example |
| --- | --- |
| Bridge → Arduino (LED) | `{"led": "2", "state": true}` |
| Bridge → Arduino (door) | `{"door": {"isOpen": true}}` |
| Arduino → Bridge (card scan) | `{"door":{"RFIDaccess":"haveAccess","isOpen":false}}` |

## Web dashboard

- **Overview** (`/`): a schematic of the house (LEDs, door, RFID reader), per-LED and "All LEDs" switches, door controls, a **Reset to No Access** button, and the raw JSON Server state.
- **System Architecture** (`/architecture`): the hardware-to-web pipeline and what each layer is responsible for.

The dashboard polls JSON Server. If the server can't be reached, it switches to a **preview** mode: the LED switches only change a local preview, and nothing pretends to be live hardware data.

## Hardware

![The physical AetherHome model: a cardboard house with the Arduino, breadboard, LCD and wiring in one room and LEDs mounted on the walls](docs/hardware-model.jpg)

| Component | Arduino pin |
| --- | --- |
| MFRC522 RFID reader (SPI) | SS `10`, RST `9` |
| LEDs 1–4 | `2`, `3`, `4`, `5` |
| Door servo | `A2` |
| Green indicator LED | `8` |
| Red indicator LED | `7` |
| Buzzer | `6` |
| 16x2 LCD (I2C, address `0x27`) | SDA / SCL |

Arduino libraries: `MFRC522`, `Servo`, `LiquidCrystal_I2C` (plus the built-in `SPI` and `Wire`).

## Getting started

### Prerequisites

- Arduino IDE (or arduino-cli)
- Python 3.10+
- Node.js 20+

### 1. Flash the Arduino

Open [firmware/sketch/sketch.ino](firmware/sketch/sketch.ino), install the libraries listed above, set your card's UID, and upload it to the board.

### 2. Start JSON Server

From the project root:

```bash
npx json-server db.json --port 3001
```

### 3. Start the Python bridge

```bash
cd python
pip install -r requirements.txt
python bridge.py
```

The bridge uses serial port `COM6` by default. Change `PORT` at the top of [python/bridge.py](python/bridge.py) to match your board.

### 4. Start the dashboard

```bash
cd web
npm install
npm run dev
```

Then open the URL that Next.js prints (usually http://localhost:3000).

To point the dashboard at a different JSON Server, set `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`).

## Project structure

```text
.
├── db.json                 # JSON Server database (shared state)
├── docs/                   # Images used in this README
├── firmware/sketch/        # Arduino sketch
├── python/                 # Serial ↔ HTTP bridge
└── web/                    # Next.js dashboard
    ├── app/                # Routes: / and /architecture
    └── components/         # App shell, state provider, views and widgets
```

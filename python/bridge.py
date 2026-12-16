import json
import time
import requests
import serial

LEDS_URL = "http://localhost:3001/leds"
DOOR_URL = "http://localhost:3001/door"
PORT = "/dev/ttyUSB0"
BAUD_RATE = 9600


def update_door_in_api(is_open: bool, rfid_access: str):
    payload = {
        "RFIDaccess": rfid_access,
        "isOpen": is_open,
    }
    response = requests.patch(DOOR_URL, json=payload, timeout=2)
    response.raise_for_status()


def read_door_status_from_api() -> dict:
    response = requests.get(DOOR_URL, timeout=2)
    response.raise_for_status()
    data = response.json()
    return data if isinstance(data, dict) else {}


def read_door_status_from_arduino(arduino) -> dict | None:
    if arduino.in_waiting <= 0:
        return None
    incoming = arduino.readline().decode("utf-8").strip()
    if not incoming:
        return None
    print(f"Arduino Event <- {incoming}")
    event = json.loads(incoming)
    door_data = event.get("door")
    if isinstance(door_data, dict) and "isOpen" in door_data and "RFIDaccess" in door_data:
        return {
            "isOpen": bool(door_data["isOpen"]),
            "RFIDaccess": str(door_data["RFIDaccess"]),
        }
    return None


def send_door_state_to_arduino(arduino, is_open: bool, last_is_open: bool | None):
    if is_open != last_is_open:
        message = (json.dumps({"door": {"isOpen": is_open}}) + "\n").encode("utf-8")
        arduino.write(message)
        arduino.flush()
        reply = arduino.readline().decode("utf-8").strip()
        print(f"Sent -> {message.decode('utf-8').strip()} | Recv <- {reply}")
    return is_open


def read_leds_status_from_api() -> dict:
    response = requests.get(LEDS_URL, timeout=2)
    response.raise_for_status()
    data = response.json()
    return data if isinstance(data, dict) else {}


def send_led_state_to_arduino(arduino, led_name: str, led_state, last_state):
    if isinstance(led_state, bool) and led_state != last_state:
        message = (json.dumps({"led": led_name, "state": led_state}) + "\n").encode("utf-8")
        arduino.write(message)
        arduino.flush()

        reply = arduino.readline().decode("utf-8").strip()
        print(f"Sent -> {message.decode('utf-8').strip()} | Recv <- {reply}")

    return led_state


def main():
    arduino = serial.Serial(port=PORT, baudrate=BAUD_RATE, timeout=2)
    time.sleep(2)
    last_led_state = {"1": None, "2": None, "3": None, "4": None}
    last_is_open = None

    print("Bridge running. Watching", LEDS_URL, "and", DOOR_URL)
    try:
        while True:
            try:
                leds_data = read_leds_status_from_api()
                for key in ("1", "2", "3", "4"):
                    if key in leds_data:
                        last_led_state[key] = send_led_state_to_arduino(
                            arduino, key, leds_data[key], last_led_state[key]
                        )

                arduino_door = read_door_status_from_arduino(arduino)
                if arduino_door is not None:
                    effective_open = (
                        arduino_door["isOpen"]
                        if arduino_door["RFIDaccess"] == "haveAccess"
                        else False
                    )
                    update_door_in_api(effective_open, arduino_door["RFIDaccess"])

                api_door = read_door_status_from_api()
                rfid_access = str(api_door.get("RFIDaccess", "noAccess"))
                is_open = bool(api_door.get("isOpen", False))

                # أولاً: فحص صلاحية RFID؛ ثانياً: فحص isOpen
                if rfid_access == "haveAccess":
                    last_is_open = send_door_state_to_arduino(arduino, is_open, last_is_open)
                else:
                    if is_open:
                        update_door_in_api(False, "noAccess")
                    last_is_open = send_door_state_to_arduino(arduino, False, last_is_open)

            except (requests.RequestException, json.JSONDecodeError) as exc:
                print(f"Error: {exc}")

            time.sleep(0.5)
    finally:
        arduino.close()


if __name__ == "__main__":
    main()
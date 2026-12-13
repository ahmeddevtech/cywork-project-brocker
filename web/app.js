const API_URL = "http://localhost:3001/led";
const statusText = document.getElementById("status-text");
const btnOn = document.getElementById("btn-on");
const btnOff = document.getElementById("btn-off");

function renderState(state) {
  statusText.textContent = `Status: ${state ? "ON" : "OFF"}`;
}

async function loadInitialState() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    renderState(Boolean(data.state));
  } catch (err) {
    statusText.textContent = "Status: API unreachable";
    console.error(err);
  }
}

async function updateLedState(nextState) {
  try {
    const res = await fetch(API_URL, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state: nextState }),
    });
    const data = await res.json();
    renderState(Boolean(data.state));
  } catch (err) {
    console.error("Failed to update state:", err);
  }
}

btnOn.addEventListener("click", () => updateLedState(true));
btnOff.addEventListener("click", () => updateLedState(false));

loadInitialState();

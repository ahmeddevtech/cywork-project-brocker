const LEDS_URL = "http://localhost:3001/leds";
const DOOR_URL = "http://localhost:3001/door";

const roomButtons = document.querySelectorAll(".room-btn");
const doorStatusDiv = document.getElementById("door-status");
const accessStatusDiv = document.getElementById("access-status");

let currentLeds = { 1: false, 2: false, 3: false, 4: false };

function renderLeds(leds) {
  currentLeds = { ...currentLeds, ...leds };
  roomButtons.forEach((btn) => {
    const roomId = btn.dataset.room;
    const isOn = Boolean(currentLeds[roomId]);
    btn.textContent = `Room ${roomId}: ${isOn ? "ON" : "OFF"}`;
    btn.classList.toggle("on", isOn);
  });
}

function renderDoor(door) {
  const isOpen = Boolean(door.isOpen);
  const access = door.RFIDaccess || "noAccess";

  doorStatusDiv.textContent = `Door: ${isOpen ? "Open" : "Closed"}`;
  doorStatusDiv.className = `status-box ${isOpen ? "open" : "closed"}`;

  const hasAccess = access === "haveAccess";
  accessStatusDiv.textContent = `Access: ${access}`;
  accessStatusDiv.className = `status-box ${hasAccess ? "granted" : "denied"}`;
}

async function fetchStatus() {
  try {
    const [ledsRes, doorRes] = await Promise.all([
      fetch(LEDS_URL),
      fetch(DOOR_URL),
    ]);
    const ledsData = await ledsRes.json();
    const doorData = await doorRes.json();

    renderLeds(ledsData);
    renderDoor(doorData);
  } catch (err) {
    console.error("Failed to fetch status:", err);
  }
}

async function toggleRoom(roomId) {
  const nextState = !currentLeds[roomId];
  try {
    const res = await fetch(LEDS_URL, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [roomId]: nextState }),
    });
    const updatedLeds = await res.json();
    renderLeds(updatedLeds);
  } catch (err) {
    console.error(`Failed to toggle room ${roomId}:`, err);
  }
}

roomButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    toggleRoom(btn.dataset.room);
  });
});

fetchStatus();
setInterval(fetchStatus, 1000);

const API_BASE = "https://mobrob-backend.onrender.com";

document.getElementById("hamburger").addEventListener("click", async () => {
   location = ".views/analitics.html";
});

async function sendCommand(command) {
   const data = {
      command: command,
      robotId: document.getElementById("robot-selector").value
   }
   const res = await fetch(`${API_BASE}/commands/send-command`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
   });
   const obj = await res.json();
   if(res.status !== 201) alert(obj.message);
}

let robotId = document.getElementById("robot-selector").value;

async function getTelemetry() {
   const res = await fetch(`${API_BASE}/telemetry/get-latest?robotId=${encodeURIComponent(robotId)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
   });
   const obj = await res.json();
   if(res.status !== 200) console.error("Error fetching telemetry:", obj.message);
   else {
      document.getElementById("humidity-value").textContent = obj.humidity;
      document.getElementById("temperature-value").textContent = obj.temperature;
      document.getElementById("distance-value").textContent = obj.distance;
   } 
}

async function getState() {
   const res = await fetch(`${API_BASE}/state/get-latest?robotId=${encodeURIComponent(robotId)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
   });
   const obj = await res.json();
   if(res.status !== 200) console.error("Error fetching state:", obj.message);
   else {
      const modeText = obj.autoPilot === 1 ? "Auto Pilot" : "Manual Control";
      document.getElementById("mode-value").textContent = modeText;
      document.getElementById("speed-value").textContent = obj.speed;
      document.querySelector('input[type="range"]').value = obj.speed;
   }
}

getTelemetry();
getState();
setInterval(getTelemetry, 2000);

const rangeInput = document.querySelector('input[type="range"]');
rangeInput.addEventListener("input", async () => {
   document.getElementById("speed-value").textContent = rangeInput.value;
   await sendCommand(`set_speed:${rangeInput.value}`);
});

document.querySelectorAll("[data-dir-input]").forEach(button => {
   button.addEventListener("mousedown", async () => {
      document.getElementById("direction-value").textContent = button.dataset.text;
      await sendCommand(`move:${button.dataset.dirInput}`);
   });
   button.addEventListener("mouseup", async () => {
      document.getElementById("direction-value").textContent = "Idle";
      await sendCommand("move:stop");
   });
});

document.querySelectorAll("[data-op-input]").forEach(button => {
   button.addEventListener("click", async () => {
      document.getElementById("mode-value").textContent = button.dataset.text; 
      let autoPilot;
      if(button.dataset.opInput === "auto") autoPilot = 1;
      else if(button.dataset.opInput === "manual") autoPilot = 0;
      await sendCommand(`set_op_mode:${autoPilot}`);
   });
});
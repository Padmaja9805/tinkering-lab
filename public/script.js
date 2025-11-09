// ===== SOCKET.IO CONNECTION =====
const socket = io();

// ====== Initialize JustGage (for real-time gauge) ======
let gauge = new JustGage({
  id: "gauge-container",
  value: 0,
  min: 0,
  max: 120,
  title: "Noise Level (dB)",
  label: "dB",
  pointer: true,
  gaugeWidthScale: 0.6,
  counter: true,
  customSectors: [
    { color: "#2ecc71", lo: 0, hi: 40 },   // Green: Safe
    { color: "#f1c40f", lo: 41, hi: 70 },  // Yellow: Moderate
    { color: "#e74c3c", lo: 71, hi: 120 }  // Red: High
  ]
});

// ====== Chart.js Setup ======
const ctx = document.getElementById("noiseChart").getContext("2d");
let noiseData = [];
let labels = [];
let chart = new Chart(ctx, {
  type: "line",
  data: {
    labels: labels,
    datasets: [{
      label: "Noise (dB)",
      data: noiseData,
      borderColor: "#259A98",
      borderWidth: 3,
      fill: false,
      tension: 0.3,
      pointRadius: 0
    }]
  },
  options: {
    responsive: true,
    scales: {
      x: { display: false },
      y: { beginAtZero: true, max: 120 }
    }
  }
});

let sum = 0, count = 0;

// ====== Receive Live Noise Data from Backend ======
socket.on("noiseData", (value) => {
  gauge.refresh(value);
  
  // Update Chart
  const time = new Date().toLocaleTimeString();
  labels.push(time);
  noiseData.push(value);
  if (labels.length > 20) { // keep last 20 readings
    labels.shift();
    noiseData.shift();
  }
  chart.update();

  // Average Calculation
  sum += value;
  count++;
  const avg = (sum / count).toFixed(1);
  document.getElementById("avgNoise").textContent = `Average: ${avg} dB`;

  // Alert if too loud
  if (value > 80) {
    toastr.warning(`⚠️ High noise detected: ${value} dB`);
    document.body.style.background = "linear-gradient(135deg, #ffcccc, #ff9999)";
  } else {
    document.body.style.background = "";
  }
});

// ====== Export CSV ======
document.getElementById("exportBtn").addEventListener("click", () => {
  let csv = "Time,Noise (dB)\n";
  for (let i = 0; i < labels.length; i++) {
    csv += `${labels[i]},${noiseData[i]}\n`;
  }
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "noise_data.csv";
  a.click();
});

// ====== Theme Toggle ======
const themeBtn = document.getElementById("theme-toggle");
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  if (document.body.classList.contains("dark")) {
    themeBtn.textContent = "🌙";
  } else {
    themeBtn.textContent = "☀️";
  }
});

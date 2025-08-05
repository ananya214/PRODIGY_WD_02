// Initial mode setup
let currentMode = "stopwatch";
document.body.setAttribute("data-mode", currentMode);

// DOM elements
const modeButtons = document.querySelectorAll(".mode");
const timeDisplay = document.querySelector(".time");
const startBtn = document.getElementById("start");
const pauseBtn = document.getElementById("pause");
const resetBtn = document.getElementById("reset");
const lapBtn = document.getElementById("lap");
const lapsList = document.querySelector(".laps");

// Timer state
let stopwatchTime = 0; // in milliseconds
let pomodoroTime = 25 * 60;
let cookingTime = 10 * 60;
let interval = null;

// Format time as hh:mm:ss.ms
function formatTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  const ms = String(Math.floor((milliseconds % 1000) / 10)).padStart(2, "0");
  return `${h}:${m}:${s}.${ms}`;
}

// Update the timer display
function updateDisplay() {
  if (currentMode === "stopwatch") {
    timeDisplay.textContent = formatTime(stopwatchTime);
  } else if (currentMode === "pomodoro") {
    timeDisplay.textContent = formatTime(pomodoroTime * 1000);
  } else if (currentMode === "cooking") {
    timeDisplay.textContent = formatTime(cookingTime * 1000);
  }
}

// Enable/disable lap button based on mode
function updateLapButtonState() {
  lapBtn.disabled = currentMode !== "stopwatch";
}

// Start the timer
function startTimer() {
  if (interval) return;

  interval = setInterval(() => {
    if (currentMode === "stopwatch") {
      stopwatchTime += 10;
    } else if (currentMode === "pomodoro") {
      if (pomodoroTime > 0) {
        pomodoroTime--;
      } else {
        clearInterval(interval);
        interval = null;
        alert("Pomodoro session complete! 🎉");
      }
    } else if (currentMode === "cooking") {
      if (cookingTime > 0) {
        cookingTime--;
      } else {
        clearInterval(interval);
        interval = null;
        alert("Cooking timer finished! 🍲");
      }
    }

    updateDisplay();
  }, 10); // every 10ms
}

// Pause the timer
function pauseTimer() {
  clearInterval(interval);
  interval = null;
}

// Reset the timer
function resetTimer() {
  clearInterval(interval);
  interval = null;

  if (currentMode === "stopwatch") {
    stopwatchTime = 0;
    lapsList.innerHTML = "";
    localStorage.removeItem("laps");
  } else if (currentMode === "pomodoro") {
    pomodoroTime = 25 * 60;
  } else if (currentMode === "cooking") {
    cookingTime = 10 * 60;
  }

  updateDisplay();
}

// Handle mode switching
modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.mode === currentMode) return;

    clearInterval(interval);
    interval = null;

    modeButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentMode = btn.dataset.mode;
    document.body.setAttribute("data-mode", currentMode);

    if (currentMode === "pomodoro") pomodoroTime = 25 * 60;
    if (currentMode === "cooking") cookingTime = 10 * 60;

    updateDisplay();
    updateLapButtonState();

    if (currentMode === "stopwatch") {
      loadLaps();
    } else {
      lapsList.innerHTML = "";
    }
  });
});

// Load laps from localStorage
function loadLaps() {
  const savedLaps = JSON.parse(localStorage.getItem("laps")) || [];
  lapsList.innerHTML = "";
  savedLaps.forEach((lapTime) => addLapItem(lapTime));
}

// Create a lap item
function addLapItem(timeString) {
  const li = document.createElement("li");
  li.textContent = timeString;

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "✖";
  deleteBtn.style.marginLeft = "10px";
  deleteBtn.style.border = "none";
  deleteBtn.style.background = "transparent";
  deleteBtn.style.cursor = "pointer";

  deleteBtn.onclick = () => {
    li.remove();
    removeLapFromStorage(timeString);
  };

  li.appendChild(deleteBtn);
  lapsList.prepend(li);
}

// Save a lap
lapBtn.addEventListener("click", () => {
  if (currentMode !== "stopwatch") return;

  const timeString = formatTime(stopwatchTime);
  addLapItem(timeString);

  let savedLaps = JSON.parse(localStorage.getItem("laps")) || [];
  savedLaps.push(timeString);
  localStorage.setItem("laps", JSON.stringify(savedLaps));
});

// Remove lap from storage
function removeLapFromStorage(timeToRemove) {
  let savedLaps = JSON.parse(localStorage.getItem("laps")) || [];
  savedLaps = savedLaps.filter((t) => t !== timeToRemove);
  localStorage.setItem("laps", JSON.stringify(savedLaps));
}

// Initial load
if (currentMode === "stopwatch") {
  loadLaps();
}
updateDisplay();
updateLapButtonState();

// Button events
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

let countdown;
let timeLeft = 0;
let isPaused = false;
let selectedEditIndex = null;

function enterApp() {
  localStorage.setItem("boggoEntered", "true");

  const splash = document.getElementById("splashScreen");
  const mainApp = document.getElementById("mainApp");

  splash.style.opacity = "0";

  setTimeout(() => {
    splash.style.display = "none";
    mainApp.classList.remove("hidden");
    mainApp.style.opacity = "0";
    mainApp.style.animation = "fadeInUp 0.7s ease";
    setTimeout(() => {
      mainApp.style.opacity = "1";
    }, 50);
  }, 500);
}
function summarizeNotes() {
  const notes = document.getElementById("notesInput").value.trim();
  const summaryOutput = document.getElementById("summaryOutput");

  if (notes === "") {
    summaryOutput.innerText = "Please enter some notes first.";
    return;
  }

  let sentences = notes.split(".");
  let shortSummary = sentences.slice(0, 3).join(".").trim();

  if (shortSummary !== "" && !shortSummary.endsWith(".")) {
    shortSummary += ".";
  }

  summaryOutput.innerText = shortSummary || "Could not generate summary.";
}

function generateQuestions() {
  const notes = document.getElementById("notesInput").value.trim();
  const questionsOutput = document.getElementById("questionsOutput");

  if (notes === "") {
    questionsOutput.innerText = "Please enter some notes first.";
    return;
  }

  const sentences = notes
    .split(".")
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 15);

  if (sentences.length === 0) {
    questionsOutput.innerText = "Could not generate questions.";
    return;
  }

  const starters = [
    "What is",
    "Explain",
    "What are the applications of",
    "Why is",
    "How does"
  ];

  let questions = [];

  for (let i = 0; i < sentences.length && questions.length < 5; i++) {
    let sentence = sentences[i];

    const words = sentence.split(" ");
    const topic = words.slice(0, 5).join(" ");

    let questionType = starters[questions.length % starters.length];

    if (questionType === "What is") {
      questions.push(`Q${questions.length + 1}. What is ${topic}?`);
    } else if (questionType === "Explain") {
      questions.push(`Q${questions.length + 1}. Explain ${topic}.`);
    } else if (questionType === "What are the applications of") {
      questions.push(`Q${questions.length + 1}. What are the applications of ${topic}?`);
    } else if (questionType === "Why is") {
      questions.push(`Q${questions.length + 1}. Why is ${topic} important?`);
    } else if (questionType === "How does") {
      questions.push(`Q${questions.length + 1}. How does ${topic} work?`);
    }
  }

  questionsOutput.innerText = questions.join("\n");
}

async function getRealAI() {
  const notes = document.getElementById("notesInput").value.trim();
  const summaryOutput = document.getElementById("summaryOutput");
  const questionsOutput = document.getElementById("questionsOutput");

  if (notes === "") {
    summaryOutput.innerText = "Please enter some notes first.";
    questionsOutput.innerText = "Please enter some notes first.";
    return;
  }

  summaryOutput.innerText = "Generating AI summary...";
  questionsOutput.innerText = "Generating AI questions...";

  try {
    const response = await fetch("http://localhost:3000/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ notes })
    });

    if (!response.ok) {
      throw new Error("AI request failed");
    }

    const data = await response.json();
    summaryOutput.innerText = data.summary || "No AI summary returned.";
    questionsOutput.innerText = data.questions?.join("\n") || "No AI questions returned.";
  } catch (error) {
    summaryOutput.innerText = "Real AI is not connected yet. Backend may not be running.";
    questionsOutput.innerText = "You can still use Quick Questions. Real AI needs server.js running.";
  }
}

function saveUserName() {
  const userName = document.getElementById("userName").value.trim();

  if (userName === "") {
    alert("Please enter your name.");
    return;
  }

  localStorage.setItem("boggoUserName", userName);
  document.getElementById("welcomeText").innerText = `Welcome, ${userName}!`;
}

function saveNotes() {
  const title = document.getElementById("noteTitle").value.trim();
  const notes = document.getElementById("notesInput").value.trim();

  if (title === "" || notes === "") {
    alert("Please enter both note title and notes.");
    return;
  }

  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  savedNotes.push({
    title: title,
    content: notes
  });

  localStorage.setItem("boggoSavedNotes", JSON.stringify(savedNotes));

  displaySavedNotes();
  document.getElementById("noteTitle").value = "";
  document.getElementById("notesInput").value = "";
  alert("Note saved successfully!");
}

function displaySavedNotes() {
  const dropdown = document.getElementById("savedNotesDropdown");
  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  dropdown.innerHTML = `<option value="">Select a saved note</option>`;

  savedNotes.forEach((note, index) => {
    dropdown.innerHTML += `<option value="${index}">${note.title}</option>`;
  });
}

function showSelectedNote() {
  const dropdown = document.getElementById("savedNotesDropdown");
  const selectedNoteDisplay = document.getElementById("selectedNoteDisplay");
  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  if (dropdown.value === "") {
    selectedNoteDisplay.innerText = "Selected note will appear here.";
    selectedEditIndex = null;
    return;
  }

  const selectedNote = savedNotes[dropdown.value];
  selectedNoteDisplay.innerText = selectedNote.content;
  selectedEditIndex = parseInt(dropdown.value);
}

function loadNoteForEdit() {
  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  if (selectedEditIndex === null || !savedNotes[selectedEditIndex]) {
    alert("Please select a note first.");
    return;
  }

  document.getElementById("noteTitle").value = savedNotes[selectedEditIndex].title;
  document.getElementById("notesInput").value = savedNotes[selectedEditIndex].content;
}

function showSelectedNote() {
  const dropdown = document.getElementById("savedNotesDropdown");
  const selectedNoteDisplay = document.getElementById("selectedNoteDisplay");
  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  if (dropdown.value === "") {
    selectedNoteDisplay.innerText = "Selected note will appear here.";
    selectedEditIndex = null;
    return;
  }

  const index = parseInt(dropdown.value);
  const selectedNote = savedNotes[index];

  if (!selectedNote) {
    selectedNoteDisplay.innerText = "Could not load selected note.";
    selectedEditIndex = null;
    return;
  }

  selectedNoteDisplay.innerText = selectedNote.content;
  selectedEditIndex = index;
}

function loadNoteForEdit() {
  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  if (selectedEditIndex === null) {
    alert("Please select a note first.");
    return;
  }

  const selectedNote = savedNotes[selectedEditIndex];

  if (!selectedNote) {
    alert("Selected note not found.");
    return;
  }

  document.getElementById("noteTitle").value = selectedNote.title;
  document.getElementById("notesInput").value = selectedNote.content;

  alert("Note loaded into the form. Now edit it and click Update Note.");
}

function updateSelectedNote() {
  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  if (selectedEditIndex === null) {
    alert("Please select a note first.");
    return;
  }

  const newTitle = document.getElementById("noteTitle").value.trim();
  const newContent = document.getElementById("notesInput").value.trim();

  if (newTitle === "" || newContent === "") {
    alert("Please enter both note title and note content.");
    return;
  }

  savedNotes[selectedEditIndex] = {
    title: newTitle,
    content: newContent
  };

  localStorage.setItem("boggoSavedNotes", JSON.stringify(savedNotes));
  displaySavedNotes();
  document.getElementById("savedNotesDropdown").value = selectedEditIndex;
  showSelectedNote();

  alert("Note updated successfully.");
}

function deleteSelectedNote() {
  let savedNotes = JSON.parse(localStorage.getItem("boggoSavedNotes")) || [];

  if (selectedEditIndex === null || !savedNotes[selectedEditIndex]) {
    alert("Please select a note first.");
    return;
  }

  savedNotes.splice(selectedEditIndex, 1);
  localStorage.setItem("boggoSavedNotes", JSON.stringify(savedNotes));

  selectedEditIndex = null;
  displaySavedNotes();
  document.getElementById("selectedNoteDisplay").innerText = "Selected note will appear here.";
  document.getElementById("noteTitle").value = "";
  document.getElementById("notesInput").value = "";
  alert("Note deleted successfully!");
}

function updatePerformanceLevel() {
  const totalMinutes = parseInt(localStorage.getItem("boggoTotalMinutes")) || 0;
  const performanceLevel = document.getElementById("performanceLevel");

  if (totalMinutes >= 60) {
    performanceLevel.innerText = "Excellent";
  } else if (totalMinutes >= 30) {
    performanceLevel.innerText = "Good";
  } else if (totalMinutes > 0) {
    performanceLevel.innerText = "Low";
  } else {
    performanceLevel.innerText = "Not started";
  }
}

function updatePerformanceUI() {
  const totalMinutes = parseInt(localStorage.getItem("boggoTotalMinutes")) || 0;
  const sessionsCompleted = parseInt(localStorage.getItem("boggoSessionsCompleted")) || 0;

  document.getElementById("totalMinutes").innerText = totalMinutes;
  document.getElementById("sessionsCompleted").innerText = sessionsCompleted;
  updatePerformanceLevel();
  drawStudyChart();
}

function startTimer() {
  const minutes = parseInt(document.getElementById("minutesInput").value);
  const timerDisplay = document.getElementById("timerDisplay");

  if (!minutes || minutes <= 0) {
    timerDisplay.innerText = "Please enter valid minutes.";
    return;
  }

  timeLeft = minutes * 60;
  isPaused = false;
  clearInterval(countdown);
  countdown = setInterval(runTimer, 1000);
}

function runTimer() {
  const timerDisplay = document.getElementById("timerDisplay");

  if (isPaused) return;

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  timerDisplay.innerText = `Time Left: ${mins}:${secs < 10 ? "0" : ""}${secs}`;

  if (timeLeft <= 0) {
    clearInterval(countdown);
    timerDisplay.innerText = "Time's up!";
    alert("Study session completed!");

    const enteredMinutes = parseInt(document.getElementById("minutesInput").value) || 0;

    let totalMinutes = parseInt(localStorage.getItem("boggoTotalMinutes")) || 0;
    let sessionsCompleted = parseInt(localStorage.getItem("boggoSessionsCompleted")) || 0;

    totalMinutes += enteredMinutes;
    sessionsCompleted += 1;

    localStorage.setItem("boggoTotalMinutes", totalMinutes);
    localStorage.setItem("boggoSessionsCompleted", sessionsCompleted);

    updateDailyStudyData(enteredMinutes);
    updatePerformanceUI();
    return;
  }

  timeLeft--;
}

function pauseTimer() {
  isPaused = true;
}

function resumeTimer() {
  if (timeLeft > 0) {
    isPaused = false;
  }
}

function resetTimer() {
  clearInterval(countdown);
  timeLeft = 0;
  isPaused = false;
  document.getElementById("timerDisplay").innerText = "Timer reset";
}

function getTodayKey() {
  const today = new Date();
  return today.toISOString().split("T")[0];
}

function updateDailyStudyData(minutes) {
  let weeklyData = JSON.parse(localStorage.getItem("boggoWeeklyData")) || {};
  const todayKey = getTodayKey();

  if (!weeklyData[todayKey]) {
    weeklyData[todayKey] = 0;
  }

  weeklyData[todayKey] += minutes;
  localStorage.setItem("boggoWeeklyData", JSON.stringify(weeklyData));
}

function drawStudyChart() {
  const canvas = document.getElementById("studyChart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const weeklyData = JSON.parse(localStorage.getItem("boggoWeeklyData")) || {};

  const days = [];
  const values = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = date.toISOString().split("T")[0];
    days.push(key.slice(5));
    values.push(weeklyData[key] || 0);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const padding = 40;
  const chartHeight = 200;
  const chartWidth = canvas.width - padding * 2;
  const maxValue = Math.max(...values, 10);
  const barWidth = chartWidth / values.length - 20;

  ctx.font = "14px Arial";
  ctx.fillStyle = "#111827";

  values.forEach((value, index) => {
    const x = padding + index * (barWidth + 20);
    const barHeight = (value / maxValue) * chartHeight;
    const y = canvas.height - padding - barHeight;

    ctx.fillStyle = "#2563eb";
    ctx.fillRect(x, y, barWidth, barHeight);

    ctx.fillStyle = "#111827";
    ctx.fillText(days[index], x, canvas.height - 15);
    ctx.fillText(value + "m", x, y - 8);
  });
}
function goToSplash() {
  localStorage.removeItem("boggoEntered");

  const splash = document.getElementById("splashScreen");
  const mainApp = document.getElementById("mainApp");

  mainApp.style.opacity = "0";

  setTimeout(() => {
    mainApp.classList.add("hidden");
    splash.style.display = "flex";
    splash.style.opacity = "0";
    setTimeout(() => {
      splash.style.opacity = "1";
    }, 50);
  }, 400);
}


window.onload = function () {
  const hasEntered = localStorage.getItem("boggoEntered");

  if (hasEntered === "true") {
    document.getElementById("splashScreen").style.display = "none";
    document.getElementById("mainApp").classList.remove("hidden");
  } else {
    document.getElementById("splashScreen").style.display = "flex";
    document.getElementById("mainApp").classList.add("hidden");
  }

  const savedName = localStorage.getItem("boggoUserName");
  if (savedName) {
    document.getElementById("userName").value = savedName;
    document.getElementById("welcomeText").innerText = `Welcome, ${savedName}!`;
  }

  displaySavedNotes();
  updatePerformanceUI();
};
document.getElementById("fileInput").addEventListener("change", function (event) {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function (e) {
    const content = e.target.result;
    document.getElementById("notesInput").value = content;
  };

  reader.readAsText(file);
});
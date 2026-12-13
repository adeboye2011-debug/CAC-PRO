
let isPro = false;
let expression = "";
let history = JSON.parse(localStorage.getItem("calcHistory") || "[]");

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

function login() {
  const name = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();

  if (!name || !/^[^\s@]+@gmail\.com$/i.test(email)) {
    alert("Enter your name and a valid Gmail address.");
    return;
  }

  localStorage.setItem("calcUser", JSON.stringify({name, email}));
  loadDashboard();
}

function loadDashboard() {
  const user = JSON.parse(localStorage.getItem("calcUser") || "{}");
  if (!user.name) return showScreen("welcome");

  document.getElementById("userName").textContent = user.name + " 👋";
  showScreen("dashboard");
}

function logout() {
  localStorage.removeItem("calcUser");
  showScreen("welcome");
}

function togglePro() {
  isPro = !isPro;
  alert(isPro ? "👑 PRO MODE ACTIVATED!" : "Standard mode activated.");
  document.getElementById("toolTitle").textContent =
    isPro ? "CACULATORY PRO ✦" : "CACULATORY";
}

function openTool(tool) {
  showScreen("tool");

  const content = document.getElementById("toolContent");
  const title = document.getElementById("toolTitle");

  expression = "";

  if (tool === "basic" || tool === "scientific") {
    title.textContent = tool === "basic" ? "Basic Calculator" : "Scientific Calculator";
    renderCalculator(tool === "scientific");
  }

  if (tool === "percentage") {
    title.textContent = "Percentage Calculator";
    content.innerHTML = `
      <div class="panel">
        <h3>Find a percentage</h3>
        <label class="field-label">Percentage (%)</label>
        <input id="percent" type="number" placeholder="e.g. 20">
        <label class="field-label">Number</label>
        <input id="percentNumber" type="number" placeholder="e.g. 500">
        <button onclick="calculatePercentage()">CALCULATE</button>
        <div id="percentResult" class="result"></div>
      </div>
    `;
  }

  if (tool === "bmi") {
    title.textContent = "BMI Calculator";
    content.innerHTML = `
      <div class="panel">
        <h3>Body Mass Index</h3>
        <label class="field-label">Weight (kg)</label>
        <input id="weight" type="number" placeholder="Weight in kg">
        <label class="field-label">Height (cm)</label>
        <input id="height" type="number" placeholder="Height in cm">
        <button onclick="calculateBMI()">CALCULATE BMI</button>
        <div id="bmiResult" class="result"></div>
      </div>
    `;
  }

  if (tool === "age") {
    title.textContent = "Age Calculator";
    content.innerHTML = `
      <div class="panel">
        <h3>How old are you?</h3>
        <label class="field-label">Your date of birth</label>
        <input id="birthDate" type="date">
        <button onclick="calculateAge()">CALCULATE AGE</button>
        <div id="ageResult" class="result"></div>
      </div>
    `;
  }

  if (tool === "currency") {
    title.textContent = "Currency Calculator";
    content.innerHTML = `
      <div class="panel">
        <h3>Quick currency converter</h3>
        <p>Demo rates only. Update rates before real-world use.</p>
        <input id="money" type="number" placeholder="Enter amount">
        <select id="currencyFrom">
          <option value="1">USD</option>
          <option value="1500">NGN</option>
          <option value="0.85">EUR</option>
          <option value="0.74">GBP</option>
        </select>
        <p>Convert to:</p>
        <select id="currencyTo">
          <option value="1500">NGN</option>
          <option value="1">USD</option>
          <option value="0.85">EUR</option>
          <option value="0.74">GBP</option>
        </select>
        <button onclick="convertCurrency()">CONVERT</button>
        <div id="currencyResult" class="result"></div>
      </div>
    `;
  }

  if (tool === "history") {
    title.textContent = "Calculation History";
    renderHistory();
  }

  if (tool === "pro") {
    title.textContent = "PRO MODE 👑";
    content.innerHTML = `
      <div class="panel">
        <h2>👑 CACULATORY PRO</h2>
        <p>Explore advanced calculation features.</p>
        <button onclick="openTool('scientific')">Scientific Calculator</button>
        <button onclick="openTool('percentage')">Percentage Tools</button>
        <button onclick="openTool('bmi')">Health Calculator</button>
        <button onclick="openTool('age')">Date & Age Tools</button>
        <p class="result">More powerful tools coming soon!</p>
      </div>
    `;
  }
}

function renderCalculator(scientific) {
  const content = document.getElementById("toolContent");

  const basicKeys = [
    "AC","DEL","%","/",
    "7","8","9","*",
    "4","5","6","-",
    "1","2","3","+",
    "0",".","(",")",
    "="
  ];

  const scientificKeys = [
    "sin(","cos(","tan(","sqrt(",
    "log(","ln(","pi","^",
    ...basicKeys
  ];

  const keys = scientific ? scientificKeys : basicKeys;

  content.innerHTML = `
    <div class="display" id="display">0</div>
    <div class="keys">
      ${keys.map(k => `
        <button class="${["/","*","-","+","^","="].includes(k) ? "operator" : ""} ${k === "=" ? "equal" : ""} ${k === "AC" ? "clear" : ""}"
        onclick="pressKey('${k}')">${k === "sqrt(" ? "√" : k === "pi" ? "π" : k}</button>
      `).join("")}
    </div>
  `;
}

function pressKey(key) {
  const display = document.getElementById("display");
  if (!display) return;

  if (key === "AC") {
    expression = "";
  } else if (key === "DEL") {
    expression = expression.slice(0, -1);
  } else if (key === "=") {
    try {
      const result = calculateExpression(expression);
      if (!Number.isFinite(result)) throw new Error();
      const answer = Number(result.toPrecision(12));
      history.unshift(`${expression} = ${answer}`);
      history = history.slice(0, 100);
      localStorage.setItem("calcHistory", JSON.stringify(history));
      expression = String(answer);
    } catch {
      expression = "";
      display.textContent = "Invalid expression";
      return;
    }
  } else if (key === "pi") {
    expression += "Math.PI";
  } else if (key === "sqrt(") {
    expression += "Math.sqrt(";
  } else if (["sin(","cos(","tan(","log(","ln("].includes(key)) {
    const functions = {
      "sin(": "Math.sin(",
      "cos(": "Math.cos(",
      "tan(": "Math.tan(",
      "log(": "Math.log10(",
      "ln(": "Math.log("
    };
    expression += functions[key];
  } else if (key === "^") {
    expression += "**";
  } else {
    expression += key;
  }

  display.textContent = expression || "0";
}

function calculateExpression(value) {
  if (!value || !/^[0-9+\-*/().%\sA-Za-z]*$/.test(value)) {
    throw new Error("Invalid");
  }

  if (/%/.test(value)) {
    value = value.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
  }

  if (/Math\.(?!PI|sqrt|sin|cos|tan|log10|log)/.test(value)) {
    throw new Error("Invalid");
  }

  return Function('"use strict"; return (' + value + ')')();
}

function calculatePercentage() {
  const p = Number(document.getElementById("percent").value);
  const n = Number(document.getElementById("percentNumber").value);

  if (!Number.isFinite(p) || !Number.isFinite(n) ||
      !document.getElementById("percent").value ||
      !document.getElementById("percentNumber").value) {
    return alert("Enter both numbers.");
  }

  document.getElementById("percentResult").textContent =
    `${p}% of ${n} = ${(p / 100 * n).toFixed(2)}`;
}

function calculateBMI() {
  const w = Number(document.getElementById("weight").value);
  const h = Number(document.getElementById("height").value);

  if (!(w > 0 && h > 0)) return alert("Enter valid weight and height.");

  const bmi = w / ((h / 100) ** 2);

  let category = "Obese";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Normal weight";
  else if (bmi < 30) category = "Overweight";

  document.getElementById("bmiResult").textContent =
    `BMI: ${bmi.toFixed(1)} — ${category}`;
}

function calculateAge() {
  const input = document.getElementById("birthDate").value;
  if (!input) return alert("Select your date of birth.");

  const birth = new Date(input + "T00:00:00");
  const today = new Date();

  if (birth > today) return alert("Date cannot be in the future.");

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  document.getElementById("ageResult").textContent =
    `${years} years, ${months} months and ${days} days old.`;
}

function convertCurrency() {
  const amount = Number(document.getElementById("money").value);
  const from = Number(document.getElementById("currencyFrom").value);
  const to = Number(document.getElementById("currencyTo").value);

  if (!(amount >= 0) || !document.getElementById("money").value) {
    return alert("Enter a valid amount.");
  }

  const result = amount / from * to;

  document.getElementById("currencyResult").textContent =
    `Converted amount: ${result.toLocaleString(undefined, {
      maximumFractionDigits: 2
    })}`;
}

function renderHistory() {
  const content = document.getElementById("toolContent");

  content.innerHTML = `
    <div class="panel">
      <h3>Recent calculations</h3>
      ${history.length ? history.map(item =>
        `<div class="history-item"></div>`
      ).join("") : "<p>No calculations yet.</p>"}
      <button onclick="clearHistory()">CLEAR HISTORY</button>
    </div>
  `;

  content.querySelectorAll(".history-item").forEach((element, index) => {
    element.textContent = history[index];
  });
}

function clearHistory() {
  if (!confirm("Delete all calculation history?")) return;
  history = [];
  localStorage.removeItem("calcHistory");
  renderHistory();
}

window.addEventListener("DOMContentLoaded", () => {
  loadDashboard();
});

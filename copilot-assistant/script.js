/**
 * Drone Copilot — a small, self-contained "chat then results" assistant
 * modeled after the Copilot interaction pattern: ask a short series of
 * guided questions (with quick-reply suggestions), then synthesize a
 * tailored result card at the end. Everything runs client-side.
 */

const PROJECT_FILES = [
  "BODY PDF.pdf",
  "Arm With Tolerance.pdf",
  "Motor with Tolerances.pdf",
  "Landing Gear.pdf",
  "Doors.pdf",
  "Connector with Tolerances.pdf",
  "Updated Propellor with Tolerance.pdf",
  "Drone Nut.pdf",
  "Drone Attachment.pdf",
];

const QUESTIONS = [
  {
    id: "mission",
    prompt:
      "Let's start with the big picture — what's the primary mission for this passenger drone?",
    options: [
      "Urban air taxi",
      "Cargo / logistics",
      "Personal recreational flight",
      "Emergency / medical transport",
    ],
  },
  {
    id: "capacity",
    prompt: "Got it. How many passengers (or how much payload) should it carry?",
    options: ["1 passenger", "2 passengers", "4 passengers", "Cargo only, no passengers"],
  },
  {
    id: "priority",
    prompt: "What matters most for this build?",
    options: [
      "Maximum safety margins",
      "Longest flight range",
      "Fastest cruise speed",
      "Lowest build cost",
    ],
  },
  {
    id: "material",
    prompt: "Which frame / body material are you considering?",
    options: ["Aluminum", "Carbon fiber composite", "Titanium alloy", "Mixed / hybrid"],
  },
  {
    id: "rotors",
    prompt: "What motor and rotor configuration are you leaning toward?",
    options: [
      "Quadcopter (4 motors)",
      "Hexacopter (6 motors)",
      "Octocopter (8 motors)",
      "Not sure — recommend one",
    ],
  },
  {
    id: "gear",
    prompt: "Last one — what landing gear style fits your use case?",
    options: ["Fixed skid gear", "Retractable gear", "Wheeled gear", "Not sure — recommend one"],
  },
];

const state = {
  step: -1, // -1 = greeting/not started
  answers: {},
  finished: false,
};

const els = {
  messages: document.getElementById("messages"),
  quickReplies: document.getElementById("quickReplies"),
  form: document.getElementById("composerForm"),
  input: document.getElementById("composerInput"),
  sendBtn: document.getElementById("sendBtn"),
  progressFill: document.getElementById("progressFill"),
  restartBtn: document.getElementById("restartBtn"),
  fileList: document.getElementById("fileList"),
};

function renderFileList() {
  els.fileList.innerHTML = PROJECT_FILES.map(
    (name) => `<li><span class="file-glyph">📄</span>${name}</li>`
  ).join("");
}

function scrollToBottom() {
  els.messages.scrollTop = els.messages.scrollHeight;
}

function addMessage(role, html) {
  const row = document.createElement("div");
  row.className = `msg-row ${role}`;

  const avatar = document.createElement("div");
  avatar.className = `avatar ${role}`;
  avatar.textContent = role === "bot" ? "✦" : "You";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = html;

  row.appendChild(avatar);
  row.appendChild(bubble);
  els.messages.appendChild(row);
  scrollToBottom();
  return bubble;
}

function showTyping() {
  const bubble = addMessage(
    "bot",
    '<span class="typing"><span></span><span></span><span></span></span>'
  );
  return bubble.closest(".msg-row");
}

function botSay(html, delay = 550) {
  return new Promise((resolve) => {
    const typingRow = showTyping();
    setTimeout(() => {
      typingRow.remove();
      addMessage("bot", html);
      resolve();
    }, delay);
  });
}

function setQuickReplies(options) {
  els.quickReplies.innerHTML = "";
  if (!options || !options.length) return;
  options.forEach((opt) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "quick-reply-chip";
    chip.textContent = opt;
    chip.addEventListener("click", () => handleUserInput(opt));
    els.quickReplies.appendChild(chip);
  });
}

function updateProgress() {
  const total = QUESTIONS.length;
  const done = Math.max(0, Math.min(state.step, total));
  els.progressFill.style.width = `${(done / total) * 100}%`;
}

async function askCurrentQuestion() {
  updateProgress();
  if (state.step >= QUESTIONS.length) {
    await presentResults();
    return;
  }
  const q = QUESTIONS[state.step];
  await botSay(q.prompt);
  setQuickReplies(q.options);
}

async function handleUserInput(rawText) {
  const text = rawText.trim();
  if (!text || state.finished) return;

  addMessage("user", escapeHtml(text));
  setQuickReplies([]);
  els.input.value = "";

  if (state.step === -1) {
    state.step = 0;
    await askCurrentQuestion();
    return;
  }

  const q = QUESTIONS[state.step];
  state.answers[q.id] = text;
  state.step += 1;
  await askCurrentQuestion();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Result synthesis ---------- */

function recommendRotors(answers) {
  if (answers.rotors && !/not sure/i.test(answers.rotors)) return answers.rotors;
  const capacity = (answers.capacity || "").toLowerCase();
  if (capacity.includes("4") || capacity.includes("cargo")) return "Octocopter (8 motors)";
  if (capacity.includes("2")) return "Hexacopter (6 motors)";
  return "Quadcopter (4 motors)";
}

function recommendGear(answers) {
  if (answers.gear && !/not sure/i.test(answers.gear)) return answers.gear;
  const priority = (answers.priority || "").toLowerCase();
  if (priority.includes("speed")) return "Retractable gear";
  if (priority.includes("cost")) return "Fixed skid gear";
  return "Fixed skid gear";
}

function buildBom(rotors) {
  const motorCount = rotors.includes("Octo")
    ? 8
    : rotors.includes("Hexa")
    ? 6
    : 4;
  return [
    { item: "Body / fuselage assembly", ref: "BODY PDF.pdf", qty: 1 },
    { item: "Arm assembly", ref: "Arm With Tolerance.pdf", qty: motorCount },
    { item: "Motor unit", ref: "Motor with Tolerances.pdf", qty: motorCount },
    { item: "Motor mounting bolts", ref: "BOLT FOR MOTOR.pdf", qty: motorCount * 4 },
    { item: "Propeller", ref: "Updated Propellor with Tolerance.pdf", qty: motorCount },
    { item: "Propeller retaining nut", ref: "Prop Nut with Tolerances (1).pdf", qty: motorCount },
    { item: "Arm-to-body connector", ref: "Connector with Tolerances.pdf", qty: motorCount },
    {
      item: "Connector / body bolts",
      ref: "BOLT FOR CONNECTOR and BODY.pdf",
      qty: motorCount * 2,
    },
    { item: "Landing gear leg", ref: "Landing Gear.pdf", qty: 4 },
    { item: "Landing gear bolts", ref: "BOLT for Landing Gear.pdf", qty: 8 },
    { item: "Cabin door", ref: "Doors.pdf", qty: 2 },
    { item: "External attachment hardware", ref: "Drone Attachment.pdf", qty: 1 },
    { item: "Body / motor retaining nut", ref: "Drone Nut.pdf", qty: motorCount },
  ];
}

function renderChip(text) {
  return `<span class="doc-chip">📎 ${escapeHtml(text)}</span>`;
}

async function presentResults() {
  state.finished = true;
  els.quickReplies.innerHTML = "";
  const a = state.answers;
  const rotors = recommendRotors(a);
  const gear = recommendGear(a);
  const bom = buildBom(rotors);

  await botSay(
    `Great — I have everything I need. Let me put together your build plan…`,
    600
  );

  const bomRows = bom
    .map(
      (row) =>
        `<li>${row.qty}× ${escapeHtml(row.item)} ${renderChip(row.ref)}</li>`
    )
    .join("");

  const html = `
    <div class="result-card">
      <h3>🚁 Build Plan Summary</h3>
      <ul>
        <li><strong>Mission:</strong> ${escapeHtml(a.mission)}</li>
        <li><strong>Capacity:</strong> ${escapeHtml(a.capacity)}</li>
        <li><strong>Priority:</strong> ${escapeHtml(a.priority)}</li>
        <li><strong>Frame material:</strong> ${escapeHtml(a.material)}</li>
        <li><strong>Recommended configuration:</strong> ${escapeHtml(rotors)}</li>
        <li><strong>Recommended landing gear:</strong> ${escapeHtml(gear)}</li>
      </ul>
      <div class="divider"></div>
      <h3>📋 Suggested bill of materials</h3>
      <ul>${bomRows}</ul>
      <div class="divider"></div>
      <h3>✅ Next steps</h3>
      <ul>
        <li>Review tolerance drawings for every ${renderChip("Connector with Tolerances.pdf")} and ${renderChip("Motor with Tolerances.pdf")} referenced above before ordering hardware.</li>
        <li>Cross-check the ${renderChip("Body and Motor Nut Tolerance.pdf")} fit against your chosen frame material (${escapeHtml(a.material)}).</li>
        <li>Validate the recommended configuration against the ${renderChip("Full Assembled Drone.f3d")} CAD model.</li>
        <li>Watch the included motion study video to confirm the assembly matches the animated reference.</li>
      </ul>
      <div class="divider"></div>
      <em>Want a different plan? Click "New conversation" to start over with different answers.</em>
    </div>
  `;

  await botSay(html, 700);
  updateProgress();
  els.progressFill.style.width = "100%";
}

/* ---------- Boot / restart ---------- */

async function start() {
  state.step = -1;
  state.answers = {};
  state.finished = false;
  els.messages.innerHTML = "";
  els.quickReplies.innerHTML = "";
  els.progressFill.style.width = "0%";

  await botSay(
    `Hi, I'm <strong>Drone Copilot</strong> 👋<br/>I'll ask a few quick questions about your passenger drone build, then generate a tailored build plan using this project's actual design files.`,
    500
  );
  setQuickReplies(["Let's get started"]);
}

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  handleUserInput(els.input.value);
});

els.restartBtn.addEventListener("click", () => {
  start();
});

renderFileList();
start();

(() => {
  "use strict";

  const chatScroll = document.getElementById("chatScroll");
  const suggestionsEl = document.getElementById("suggestions");
  const composer = document.getElementById("composer");
  const input = document.getElementById("input");
  const sendBtn = document.getElementById("sendBtn");
  const micBtn = document.getElementById("micBtn");
  const clearBtn = document.getElementById("clearBtn");
  const demoBtn = document.getElementById("demoBtn");
  const speakBtn = document.getElementById("speakBtn");
  const stopDemoBtn = document.getElementById("stopDemoBtn");
  const demoBanner = document.getElementById("demoBanner");
  const demoBannerText = document.getElementById("demoBannerText");
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");

  const state = {
    busy: false,
    speak: false,
    listening: false,
    demo: false,
    demoAbort: false,
    recognition: null,
  };

  const DEMO_SCRIPT = [
    "What is this passenger drone project?",
    "What inspired the design?",
    "How does a passenger get in and out?",
    "Summarize all major fits",
  ];

  /* ---------- helpers ---------- */

  function setStatus(mode, text) {
    statusDot.classList.remove("busy", "listening");
    if (mode === "busy") statusDot.classList.add("busy");
    if (mode === "listening") statusDot.classList.add("listening");
    statusText.textContent = text;
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      chatScroll.scrollTop = chatScroll.scrollHeight;
    });
  }

  function hideWelcome() {
    const el = document.getElementById("welcome");
    if (el) el.remove();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Lightweight markdown-ish → HTML for Copilot-style cards */
  function formatAnswer(md) {
    const lines = String(md).split("\n");
    const out = [];
    let inTable = false;
    let tableRows = [];

    const flushTable = () => {
      if (!tableRows.length) return;
      const rows = tableRows.filter((r) => !/^\s*\|?\s*-+/.test(r));
      if (!rows.length) {
        tableRows = [];
        inTable = false;
        return;
      }
      const parseRow = (row) =>
        row
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const header = parseRow(rows[0]);
      const body = rows.slice(1).map(parseRow);
      let html = "<table><thead><tr>";
      header.forEach((h) => {
        html += `<th>${inlineFormat(h)}</th>`;
      });
      html += "</tr></thead><tbody>";
      body.forEach((cols) => {
        html += "<tr>";
        cols.forEach((c) => {
          html += `<td>${inlineFormat(c)}</td>`;
        });
        html += "</tr>";
      });
      html += "</tbody></table>";
      out.push(html);
      tableRows = [];
      inTable = false;
    };

    const inlineFormat = (text) =>
      escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

    for (const line of lines) {
      if (line.trim().startsWith("|")) {
        inTable = true;
        tableRows.push(line);
        continue;
      }
      if (inTable) flushTable();

      if (!line.trim()) {
        out.push("");
        continue;
      }
      out.push(inlineFormat(line));
    }
    if (inTable) flushTable();

    return out.join("\n");
  }

  function createMessage(role, html, { streaming = false } = {}) {
    const row = document.createElement("div");
    row.className = `message-row ${role}`;

    const avatar = document.createElement("div");
    avatar.className = `avatar ${role}`;
    avatar.textContent = role === "bot" ? "PD" : "You";

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (streaming) {
      bubble.innerHTML = `<span class="typing" aria-label="Thinking"><i></i><i></i><i></i></span>`;
    } else {
      bubble.innerHTML = html;
    }

    row.append(avatar, bubble);
    chatScroll.appendChild(row);
    scrollToBottom();
    return { row, bubble };
  }

  function addFollowUps(questions) {
    if (!questions?.length) return;
    const wrap = document.createElement("div");
    wrap.className = "followups";
    questions.forEach((q) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "followup";
      btn.textContent = q;
      btn.addEventListener("click", () => ask(q));
      wrap.appendChild(btn);
    });
    chatScroll.appendChild(wrap);
    scrollToBottom();
  }

  function attachMedia(bubble, mediaKey) {
    if (mediaKey !== "motion") return;
    const fig = document.createElement("figure");
    fig.className = "media-card";
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.src = "../Motion_Study_Version_2018-Dec-11_03-48-39AM-000_CustomizedView1616170354_mp4.mp4";
    const cap = document.createElement("figcaption");
    cap.textContent = "Motion study · assembled passenger drone";
    fig.append(video, cap);
    bubble.appendChild(fig);
  }

  function speakText(text) {
    if (!state.speak || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      text.replace(/\*\*/g, "").replace(/\|/g, " ").replace(/#{1,6}\s?/g, "")
    );
    utter.rate = 1.02;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function streamInto(bubble, markdown, { media } = {}) {
    const html = formatAnswer(markdown);
    // Stream by characters on a plain text first, then swap to formatted HTML
    const plain = markdown.replace(/\*\*/g, "");
    bubble.textContent = "";
    const chunk = Math.max(2, Math.floor(plain.length / 80));
    for (let i = 0; i < plain.length; i += chunk) {
      if (state.demoAbort) break;
      bubble.textContent = plain.slice(0, i + chunk);
      scrollToBottom();
      await sleep(16 + Math.random() * 18);
    }
    bubble.innerHTML = html;
    if (media) attachMedia(bubble, media);
    scrollToBottom();
  }

  function buildResponse(question) {
    const topic = window.matchDroneTopic(question);
    if (topic) {
      return {
        answer: topic.answer,
        followUps: topic.followUps,
        media: topic.media,
        label: topic.title,
      };
    }
    return {
      answer: window.DRONE_KNOWLEDGE.fallback.answer,
      followUps: window.DRONE_KNOWLEDGE.fallback.followUps,
      media: null,
      label: "Suggestions",
    };
  }

  /* ---------- core ask loop ---------- */

  async function ask(question, { fromDemo = false } = {}) {
    const q = String(question || "").trim();
    if (!q || state.busy) return;

    state.busy = true;
    sendBtn.disabled = true;
    hideWelcome();
    setStatus("busy", fromDemo ? "Demo · reading question…" : "Reading your question…");

    createMessage("user", escapeHtml(q));
    await sleep(fromDemo ? 700 : 280);

    setStatus("busy", "Matching project materials…");
    const { bubble } = createMessage("bot", "", { streaming: true });
    await sleep(550 + Math.random() * 400);

    const result = buildResponse(q);
    setStatus("busy", `Producing answer · ${result.label}`);
    await streamInto(bubble, result.answer, { media: result.media });
    speakText(result.answer);
    addFollowUps(result.followUps);

    state.busy = false;
    updateSendEnabled();
    if (!state.demo) setStatus("ready", "Ready · ask a follow-up or try voice input");
  }

  /* ---------- demo: Copilot reads questions then answers ---------- */

  async function runDemo() {
    if (state.busy || state.demo) return;
    state.demo = true;
    state.demoAbort = false;
    demoBanner.classList.add("visible");
    demoBtn.classList.add("active");
    demoBtn.textContent = "Demo running";
    // Enable spoken narration for the demo experience
    if (!state.speak) toggleSpeak(true);

    hideWelcome();
    setStatus("busy", "Demo starting · Copilot will read each sample question");

    for (let i = 0; i < DEMO_SCRIPT.length; i++) {
      if (state.demoAbort) break;
      const q = DEMO_SCRIPT[i];
      demoBannerText.textContent = `Demo ${i + 1}/${DEMO_SCRIPT.length}: reading “${q}”`;
      setStatus("busy", `Reading question ${i + 1} of ${DEMO_SCRIPT.length}…`);

      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const intro = new SpeechSynthesisUtterance(`Question. ${q}`);
        intro.rate = 1;
        await new Promise((resolve) => {
          intro.onend = resolve;
          intro.onerror = resolve;
          window.speechSynthesis.speak(intro);
        });
      } else {
        await sleep(900);
      }

      if (state.demoAbort) break;
      await ask(q, { fromDemo: true });
      if (state.demoAbort) break;
      await sleep(900);
    }

    stopDemo(state.demoAbort ? "Demo stopped" : "Demo complete · ask your own question anytime");
  }

  function stopDemo(message) {
    state.demoAbort = true;
    state.demo = false;
    demoBanner.classList.remove("visible");
    demoBtn.classList.remove("active");
    demoBtn.textContent = "Run demo";
    if (!state.busy) setStatus("ready", message || "Ready");
  }

  /* ---------- voice input ---------- */

  function initSpeechRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      state.listening = true;
      micBtn.classList.add("listening");
      setStatus("listening", "Listening… speak your question");
    };

    recognition.onerror = () => {
      state.listening = false;
      micBtn.classList.remove("listening");
      setStatus("ready", "Voice input unavailable — type your question instead");
    };

    recognition.onend = () => {
      state.listening = false;
      micBtn.classList.remove("listening");
      if (!state.busy) setStatus("ready", "Ready");
    };

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      input.value = transcript.trim();
      autoResize();
      updateSendEnabled();
      if (event.results[event.results.length - 1].isFinal) {
        const finalQ = input.value.trim();
        if (finalQ) {
          input.value = "";
          autoResize();
          updateSendEnabled();
          ask(finalQ);
        }
      }
    };

    return recognition;
  }

  function toggleMic() {
    if (state.busy) return;
    if (!state.recognition) {
      state.recognition = initSpeechRecognition();
    }
    if (!state.recognition) {
      setStatus("ready", "This browser does not support speech recognition");
      return;
    }
    if (state.listening) {
      state.recognition.stop();
      return;
    }
    try {
      state.recognition.start();
    } catch {
      setStatus("ready", "Could not start microphone");
    }
  }

  function toggleSpeak(force) {
    state.speak = typeof force === "boolean" ? force : !state.speak;
    speakBtn.textContent = state.speak ? "Voice on" : "Voice off";
    speakBtn.classList.toggle("active", state.speak);
    if (!state.speak && window.speechSynthesis) window.speechSynthesis.cancel();
  }

  /* ---------- UI wiring ---------- */

  function renderSuggestions() {
    renderSuggestionButtons(suggestionsEl);
  }

  function updateSendEnabled() {
    sendBtn.disabled = state.busy || !input.value.trim();
  }

  function autoResize() {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
  }

  function renderSuggestionButtons(container) {
    const items = window.DRONE_KNOWLEDGE.suggestedQuestions.slice(0, 6);
    container.innerHTML = "";
    items.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "suggestion";
      btn.innerHTML = `<span>Ask ${idx + 1}</span>${escapeHtml(q)}`;
      btn.addEventListener("click", () => ask(q));
      container.appendChild(btn);
    });
  }

  function resetChat() {
    stopDemo();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    state.busy = false;
    chatScroll.innerHTML = "";
    const section = document.createElement("section");
    section.className = "welcome";
    section.id = "welcome";
    section.innerHTML = `
      <div class="welcome-orb" aria-hidden="true">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 12a8 8 0 0 1 8-8h1v2h-1a6 6 0 1 0 6 6v-1h2v1a8 8 0 1 1-16 0zm10-7 1.5 3H19l-2.7 2 1 3.2L12 11.5 7.7 13.2l1-3.2L6 8h3.5L11 5h3z"/>
        </svg>
      </div>
      <h2>Ask me about the passenger drone</h2>
      <p>
        I read your question, match it to the MEC 203 design package, then stream a
        structured answer—like Copilot—covering inspirations, boarding, materials, and ISO fits.
      </p>
      <div class="suggestions" id="suggestions"></div>
    `;
    chatScroll.appendChild(section);
    renderSuggestionButtons(section.querySelector("#suggestions"));
    updateSendEnabled();
    setStatus("ready", "New chat ready");
  }

  composer.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = "";
    autoResize();
    updateSendEnabled();
    ask(q);
  });

  input.addEventListener("input", () => {
    autoResize();
    updateSendEnabled();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      composer.requestSubmit();
    }
  });

  micBtn.addEventListener("click", toggleMic);
  speakBtn.addEventListener("click", () => toggleSpeak());
  demoBtn.addEventListener("click", () => {
    if (state.demo) stopDemo("Demo stopped");
    else runDemo();
  });
  stopDemoBtn.addEventListener("click", () => stopDemo("Demo stopped"));
  clearBtn.addEventListener("click", resetChat);

  renderSuggestions();
  updateSendEnabled();
  setStatus("ready", "Ready · ask a question or run the demo");
})();

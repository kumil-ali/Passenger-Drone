/**
 * app.js — wires the Drone Copilot UI to the DroneAssistant engine.
 * Handles rendering, the "typing"/streaming effect, suggestions, the sidebar,
 * and the optional live-model settings dialog.
 */

(function () {
  const $ = (sel) => document.querySelector(sel);

  const els = {
    messages: $("#messages"),
    form: $("#composerForm"),
    input: $("#input"),
    sendBtn: $("#sendBtn"),
    suggestions: $("#suggestions"),
    topicList: $("#topicList"),
    newChatBtn: $("#newChatBtn"),
    clearBtn: $("#clearBtn"),
    menuBtn: $("#menuBtn"),
    sidebar: $("#sidebar"),
    statusDot: $("#statusDot"),
    modeLabel: $("#modeLabel"),
    settingsBtn: $("#settingsBtn"),
    settingsModal: $("#settingsModal"),
    apiBase: $("#apiBase"),
    apiModel: $("#apiModel"),
    apiKey: $("#apiKey"),
    saveSettingsBtn: $("#saveSettingsBtn"),
    disconnectBtn: $("#disconnectBtn"),
  };

  const STORAGE_KEY = "drone-copilot-llm";
  let history = []; // [{role:'user'|'bot', text}]
  let busy = false;

  // ---- live model config ----------------------------------------------------
  function loadConfig() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch (_) {
      return null;
    }
  }

  function refreshModeIndicator() {
    const cfg = loadConfig();
    const online = !!(cfg && cfg.key && cfg.base && cfg.model);
    els.statusDot.classList.toggle("online", online);
    els.modeLabel.textContent = online
      ? `Live model · ${cfg.model}`
      : "Offline knowledge base";
    els.settingsBtn.textContent = online ? "Model connected ✓" : "Connect an AI model";
  }

  // ---- rendering helpers -----------------------------------------------------
  function scrollToBottom() {
    els.messages.scrollTop = els.messages.scrollHeight;
  }

  function renderEmptyState() {
    const cards = DroneAssistant.starterQuestions
      .map(
        (s) =>
          `<button class="starter-card" data-prompt="${encodeURIComponent(s.prompt)}">
            <strong>${s.title}</strong><span>${s.hint}</span>
          </button>`
      )
      .join("");

    els.messages.innerHTML = `
      <div class="empty">
        <div class="empty__logo">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none">
            <path d="M12 2 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h1>Drone Copilot</h1>
        <p>Ask me anything about the <strong>Passenger Drone</strong> project — the design,
        its parts, materials, and the engineering tolerances &amp; fits. I read your question
        and produce a grounded answer.</p>
        <div class="starter-grid">${cards}</div>
      </div>`;
  }

  function addMessage(role, html) {
    const wrap = document.createElement("div");
    wrap.className = "msg";
    const isBot = role === "bot";
    wrap.innerHTML = `
      <div class="msg__row">
        <div class="avatar ${isBot ? "avatar--bot" : "avatar--user"}">${isBot ? "◆" : "You"}</div>
        <div class="bubble">
          <div class="role">${isBot ? "Drone Copilot" : "You"}</div>
          <div class="bubble__body"></div>
        </div>
      </div>`;
    wrap.querySelector(".bubble__body").innerHTML = html;
    els.messages.appendChild(wrap);
    scrollToBottom();
    return wrap.querySelector(".bubble__body");
  }

  function showTyping() {
    const body = addMessage("bot", `<div class="typing"><span></span><span></span><span></span></div>`);
    return body.closest(".msg");
  }

  function renderFollowups(container, followups) {
    if (!followups || !followups.length) return;
    const wrap = document.createElement("div");
    wrap.className = "followups";
    wrap.innerHTML = followups
      .map((f) => `<button data-prompt="${encodeURIComponent(f)}">${f}</button>`)
      .join("");
    container.appendChild(wrap);
  }

  // Typewriter reveal that preserves HTML by revealing top-level nodes gradually.
  function streamHtml(container, html) {
    return new Promise((resolve) => {
      const temp = document.createElement("div");
      temp.innerHTML = html;
      const nodes = Array.from(temp.childNodes);
      container.innerHTML = "";
      let i = 0;

      function next() {
        if (i >= nodes.length) {
          resolve();
          return;
        }
        const node = nodes[i++];
        if (node.nodeType === Node.TEXT_NODE) {
          container.appendChild(node);
          next();
          return;
        }
        // Reveal element, then type out its text content for a live feel.
        const clone = node.cloneNode(true);
        const fullText = clone.textContent;
        // For short/structural nodes just drop them in.
        if (fullText.length < 3 || node.querySelector?.("ul, .fit-card, .spec-chip")) {
          container.appendChild(clone);
          scrollToBottom();
          setTimeout(next, 90);
          return;
        }
        container.appendChild(clone);
        scrollToBottom();
        setTimeout(next, 55);
      }
      next();
    });
  }

  // ---- main send flow --------------------------------------------------------
  async function send(text) {
    const query = (text || "").trim();
    if (!query || busy) return;

    busy = true;
    els.sendBtn.disabled = true;

    // Clear empty state on first message.
    if (els.messages.querySelector(".empty")) els.messages.innerHTML = "";

    addMessage("user", `<p>${escapeHtml(query)}</p>`);
    history.push({ role: "user", text: query });
    els.input.value = "";
    autoresize();

    const typingEl = showTyping();

    // Minimum visible delay so the typing indicator reads naturally.
    const cfg = loadConfig();
    const [result] = await Promise.all([
      DroneAssistant.respond(query, history, cfg),
      new Promise((r) => setTimeout(r, 450)),
    ]);

    typingEl.remove();
    const body = addMessage("bot", "");
    await streamHtml(body, result.html);
    renderFollowups(body, result.followups);
    scrollToBottom();

    history.push({ role: "bot", text: stripHtml(result.html) });

    busy = false;
    els.sendBtn.disabled = false;
    els.input.focus();
  }

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function stripHtml(s) {
    const d = document.createElement("div");
    d.innerHTML = s;
    return d.textContent || "";
  }

  // ---- suggestions & topics --------------------------------------------------
  function renderSuggestions() {
    const picks = ["List all the parts", "Show me all the fits", "What inspired the design?", "Tell me about the propeller"];
    els.suggestions.innerHTML = picks
      .map((p) => `<button data-prompt="${encodeURIComponent(p)}">${p}</button>`)
      .join("");
  }

  function renderTopics() {
    els.topicList.innerHTML = DroneAssistant.topics
      .map(
        (t) =>
          `<li><button data-prompt="${encodeURIComponent(t.prompt)}">
            <span class="topic-emoji">${t.emoji}</span> ${t.label}
          </button></li>`
      )
      .join("");
  }

  // ---- input autoresize ------------------------------------------------------
  function autoresize() {
    els.input.style.height = "auto";
    els.input.style.height = Math.min(els.input.scrollHeight, 180) + "px";
  }

  // ---- events ----------------------------------------------------------------
  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    send(els.input.value);
  });

  els.input.addEventListener("input", autoresize);
  els.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(els.input.value);
    }
  });

  // Delegated clicks for any [data-prompt] button.
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-prompt]");
    if (btn) {
      send(decodeURIComponent(btn.getAttribute("data-prompt")));
      els.sidebar.classList.remove("open");
    }
  });

  els.newChatBtn.addEventListener("click", resetChat);
  els.clearBtn.addEventListener("click", resetChat);

  function resetChat() {
    history = [];
    renderEmptyState();
    els.input.focus();
  }

  els.menuBtn.addEventListener("click", () => els.sidebar.classList.toggle("open"));

  // ---- settings modal --------------------------------------------------------
  function openSettings() {
    const cfg = loadConfig() || {};
    els.apiBase.value = cfg.base || "https://api.openai.com/v1";
    els.apiModel.value = cfg.model || "gpt-4o-mini";
    els.apiKey.value = cfg.key || "";
    els.settingsModal.hidden = false;
  }
  function closeSettings() {
    els.settingsModal.hidden = true;
  }

  els.settingsBtn.addEventListener("click", openSettings);
  els.settingsModal.addEventListener("click", (e) => {
    if (e.target.dataset.close === "settings") closeSettings();
  });
  els.saveSettingsBtn.addEventListener("click", () => {
    const cfg = {
      base: els.apiBase.value.trim(),
      model: els.apiModel.value.trim(),
      key: els.apiKey.value.trim(),
    };
    if (cfg.key && cfg.base && cfg.model) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    refreshModeIndicator();
    closeSettings();
  });
  els.disconnectBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    refreshModeIndicator();
    closeSettings();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.settingsModal.hidden) closeSettings();
  });

  // ---- init ------------------------------------------------------------------
  renderTopics();
  renderSuggestions();
  renderEmptyState();
  refreshModeIndicator();
  els.input.focus();
})();

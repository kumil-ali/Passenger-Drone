/*
 * Drone Copilot — a Microsoft-Copilot-style chat assistant.
 * It "reads" the user's question, searches the local knowledge base,
 * shows its working steps, then streams the answer word by word with
 * cited sources and suggested follow-up questions.
 */

(() => {
  const messagesEl = document.getElementById("messages");
  const heroEl = document.getElementById("hero");
  const promptCardsEl = document.getElementById("promptCards");
  const suggestionsEl = document.getElementById("suggestions");
  const formEl = document.getElementById("chatForm");
  const inputEl = document.getElementById("chatInput");
  const sendBtn = document.getElementById("sendBtn");
  const topicListEl = document.getElementById("topicList");
  const kbCountEl = document.getElementById("kbCount");
  const newChatBtn = document.getElementById("newChatBtn");
  const clearBtn = document.getElementById("clearBtn");

  let busy = false;

  /* ---------- Markdown-lite renderer (bold, italics, lists, tables) ---------- */

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function inlineMd(s) {
    return s
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  }

  function renderMarkdown(text) {
    const lines = escapeHtml(text).split("\n");
    const out = [];
    let list = null; // "ul" | "ol"
    let tableRows = null;

    const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
    const closeTable = () => {
      if (!tableRows) return;
      const [head, ...body] = tableRows;
      out.push('<table><thead><tr>' + head.map((c) => `<th>${inlineMd(c)}</th>`).join("") + "</tr></thead><tbody>");
      body.forEach((row) => out.push("<tr>" + row.map((c) => `<td>${inlineMd(c)}</td>`).join("") + "</tr>"));
      out.push("</tbody></table>");
      tableRows = null;
    };

    for (const raw of lines) {
      const line = raw.trimEnd();

      if (/^\|.*\|$/.test(line.trim())) {
        const cells = line.trim().slice(1, -1).split("|").map((c) => c.trim());
        if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue; // separator row
        (tableRows ||= []).push(cells);
        continue;
      }
      closeTable();

      const ulMatch = line.match(/^[-•]\s+(.*)/);
      const olMatch = line.match(/^(\d+)[.)]\s+(.*)/);
      if (ulMatch) {
        if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; }
        out.push(`<li>${inlineMd(ulMatch[1])}</li>`);
      } else if (olMatch) {
        if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; }
        out.push(`<li>${inlineMd(olMatch[2])}</li>`);
      } else if (line.trim() === "") {
        closeList();
      } else {
        closeList();
        out.push(`<p>${inlineMd(line)}</p>`);
      }
    }
    closeList();
    closeTable();
    return out.join("");
  }

  /* ---------- Knowledge-base search ---------- */

  const STOP_WORDS = new Set([
    "the", "a", "an", "is", "are", "was", "were", "do", "does", "did", "of",
    "to", "in", "on", "for", "and", "or", "it", "its", "this", "that", "me",
    "my", "you", "your", "i", "we", "us", "can", "could", "would", "please",
    "tell", "about", "with", "have", "has",
  ]);

  function tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s/]/g, " ")
      .split(/\s+/)
      .filter((w) => w && !STOP_WORDS.has(w));
  }

  function scoreEntry(entry, query, tokens) {
    let score = 0;
    const q = query.toLowerCase();

    if (entry.question.toLowerCase().replace(/[?.]/g, "") === q.replace(/[?.]/g, "")) {
      score += 100; // exact question match (e.g. clicked suggestion)
    }
    for (const kw of entry.keywords) {
      if (kw.includes(" ")) {
        if (q.includes(kw)) score += 6;
      } else if (tokens.includes(kw)) {
        score += 3;
      }
    }
    for (const t of tokens) {
      if (entry.answer.toLowerCase().includes(t)) score += 0.5;
      if (entry.topic.toLowerCase().includes(t)) score += 1;
    }
    return score;
  }

  function search(query) {
    const tokens = tokenize(query);
    return KNOWLEDGE_BASE
      .map((entry) => ({ entry, score: scoreEntry(entry, query, tokens) }))
      .filter((r) => r.score >= 3)
      .sort((a, b) => b.score - a.score);
  }

  /* ---------- Message rendering ---------- */

  function scrollToBottom() {
    messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: "smooth" });
  }

  function addUserMessage(text) {
    const el = document.createElement("div");
    el.className = "msg user";
    el.innerHTML = `<div class="bubble">${escapeHtml(text)}</div>`;
    messagesEl.appendChild(el);
    scrollToBottom();
  }

  function createBotMessage() {
    const el = document.createElement("div");
    el.className = "msg bot";
    el.innerHTML = `
      <div class="avatar">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <circle cx="5" cy="5" r="2.2"/><circle cx="19" cy="5" r="2.2"/>
          <circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/>
          <rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1.2"/>
        </svg>
      </div>
      <div class="bubble"><div class="content"></div></div>`;
    messagesEl.appendChild(el);
    scrollToBottom();
    return el.querySelector(".content");
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* Copilot-style "reading / searching / composing" steps before answering. */
  async function showThinkingSteps(contentEl, results) {
    const steps = [
      "Reading your question…",
      results.length
        ? `Searching project documents… found ${results.length} relevant ${results.length === 1 ? "entry" : "entries"}`
        : "Searching project documents…",
      "Composing answer…",
    ];
    const stepsEl = document.createElement("div");
    stepsEl.className = "thinking";
    contentEl.appendChild(stepsEl);

    for (const step of steps) {
      const row = document.createElement("div");
      row.className = "thinking-step";
      row.innerHTML = `<span class="spinner"></span><span>${step}</span>`;
      stepsEl.appendChild(row);
      scrollToBottom();
      await sleep(420 + Math.random() * 380);
      row.querySelector(".spinner").outerHTML =
        '<svg class="check" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
    }
    await sleep(220);
    stepsEl.remove();
  }

  /* Stream text word-by-word into the bubble, then swap in rich markdown. */
  async function streamAnswer(contentEl, markdown) {
    const streamEl = document.createElement("div");
    streamEl.className = "stream";
    contentEl.appendChild(streamEl);

    const plain = markdown
      .replace(/\|/g, " ")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "");
    const words = plain.split(/(\s+)/);
    const cursor = '<span class="cursor"></span>';

    let shown = "";
    for (let i = 0; i < words.length; i += 3) {
      shown += words.slice(i, i + 3).join("");
      streamEl.innerHTML = escapeHtml(shown) + cursor;
      scrollToBottom();
      await sleep(24);
    }
    streamEl.remove();
    const rich = document.createElement("div");
    rich.className = "rich";
    rich.innerHTML = renderMarkdown(markdown);
    contentEl.appendChild(rich);
    scrollToBottom();
  }

  function addSources(contentEl, sources) {
    if (!sources || !sources.length) return;
    const el = document.createElement("div");
    el.className = "sources";
    el.innerHTML =
      '<span class="sources-label">Sources:</span>' +
      sources.map((s) => `<span class="source-chip">${escapeHtml(s)}</span>`).join("");
    contentEl.appendChild(el);
  }

  function setSuggestions(prompts) {
    suggestionsEl.innerHTML = "";
    (prompts || []).forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "suggestion-chip";
      btn.textContent = p;
      btn.addEventListener("click", () => ask(p));
      suggestionsEl.appendChild(btn);
    });
  }

  /* ---------- Answer composition ---------- */

  function smallTalkReply(query) {
    for (const st of SMALL_TALK) {
      if (st.match.test(query.trim())) return st.reply();
    }
    return null;
  }

  function fallbackAnswer() {
    const topics = [...new Set(KNOWLEDGE_BASE.map((e) => e.topic))];
    return (
      "I couldn't find anything in the project documents that matches that question. " +
      "I can help with these areas:\n\n" +
      topics.map((t) => `- **${t}**`).join("\n") +
      "\n\nTry rephrasing, or pick one of the suggestions below."
    );
  }

  async function respond(query) {
    const contentEl = createBotMessage();

    const small = smallTalkReply(query);
    if (small) {
      await showThinkingSteps(contentEl, []);
      await streamAnswer(contentEl, small);
      setSuggestions(STARTER_PROMPTS.map((p) => p.prompt).slice(0, 3));
      return;
    }

    const results = search(query);
    await showThinkingSteps(contentEl, results);

    if (!results.length) {
      await streamAnswer(contentEl, fallbackAnswer());
      setSuggestions(STARTER_PROMPTS.map((p) => p.prompt).slice(0, 3));
      return;
    }

    const best = results[0].entry;
    await streamAnswer(contentEl, best.answer);
    addSources(contentEl, best.sources);

    // Offer a closely-related second hit plus the entry's own follow-ups.
    const related = results
      .slice(1, 2)
      .map((r) => r.entry.question)
      .filter((q) => !(best.followUps || []).includes(q));
    setSuggestions([...(best.followUps || []), ...related].slice(0, 3));
    scrollToBottom();
  }

  /* ---------- Interaction wiring ---------- */

  async function ask(text) {
    const query = text.trim();
    if (!query || busy) return;
    busy = true;
    sendBtn.disabled = true;
    inputEl.value = "";
    if (heroEl) heroEl.classList.add("hidden");
    suggestionsEl.innerHTML = "";
    addUserMessage(query);
    try {
      await respond(query);
    } finally {
      busy = false;
      sendBtn.disabled = inputEl.value.trim() === "";
      inputEl.focus();
    }
  }

  function resetChat() {
    messagesEl.querySelectorAll(".msg").forEach((m) => m.remove());
    suggestionsEl.innerHTML = "";
    heroEl.classList.remove("hidden");
    inputEl.value = "";
    sendBtn.disabled = true;
    inputEl.focus();
  }

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    ask(inputEl.value);
  });

  inputEl.addEventListener("input", () => {
    sendBtn.disabled = busy || inputEl.value.trim() === "";
  });

  newChatBtn.addEventListener("click", resetChat);
  clearBtn.addEventListener("click", resetChat);

  /* Sidebar topics — click a topic to ask its lead question. */
  function buildSidebar() {
    const byTopic = new Map();
    for (const entry of KNOWLEDGE_BASE) {
      if (!byTopic.has(entry.topic)) byTopic.set(entry.topic, entry);
    }
    for (const [topic, entry] of byTopic) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = topic;
      btn.addEventListener("click", () => ask(entry.question));
      li.appendChild(btn);
      topicListEl.appendChild(li);
    }
    kbCountEl.textContent = String(KNOWLEDGE_BASE.length);
  }

  /* Welcome-screen prompt cards. */
  function buildPromptCards() {
    for (const card of STARTER_PROMPTS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "prompt-card";
      btn.innerHTML = `<span class="card-icon">${card.icon}</span><span class="card-title">${card.title}</span><span class="card-prompt">${card.prompt}</span>`;
      btn.addEventListener("click", () => ask(card.prompt));
      promptCardsEl.appendChild(btn);
    }
  }

  buildSidebar();
  buildPromptCards();
  inputEl.focus();
})();

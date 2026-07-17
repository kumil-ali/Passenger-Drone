/**
 * DroneAssistant — the "brain" behind Drone Copilot.
 *
 * It answers questions in two ways:
 *   1. Offline (default): an intent + keyword matcher over DRONE_KB. No network,
 *      no keys, works instantly.
 *   2. Live model (optional): if the user connects an OpenAI-compatible endpoint,
 *      the knowledge base is injected as context and the model answers freely.
 *
 * Answers are returned as HTML strings plus a list of suggested follow-up
 * questions so the conversation feels like a real copilot.
 */

(function (global) {
  const KB = global.DRONE_KB;

  // ---- small text utilities -------------------------------------------------
  const STOPWORDS = new Set(
    ("the a an of to for and or is are be do does what which how why when who tell me " +
      "about show give please can you it its this that on in with use used using i")
      .split(" ")
  );

  function normalize(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9°/ ]+/g, " ");
  }

  function tokens(text) {
    return normalize(text)
      .split(/\s+/)
      .filter((t) => t && !STOPWORDS.has(t));
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function specChip(spec) {
    return `<span class="spec-chip">⚙ ${esc(spec)}</span>`;
  }

  function fitCard(fit) {
    return `<div class="fit-card">
        <div class="fit-head">${esc(fit.spec)} · ${esc(fit.type)} (${esc(fit.basis)})</div>
        <div class="fit-reason">${esc(fit.reason)}</div>
      </div>`;
  }

  // ---- component rendering --------------------------------------------------
  function componentAnswer(c) {
    let html = `<p>Here's what the project specifies for the <strong>${esc(c.name)}</strong>:</p>`;
    html += `<p><strong>Material:</strong> ${esc(c.material)}</p>`;
    if (c.features && c.features.length) {
      html += `<h4>Design features</h4><ul>${c.features
        .map((f) => `<li>${esc(f)}</li>`)
        .join("")}</ul>`;
    }
    if (c.fits && c.fits.length) {
      html += `<h4>Tolerances &amp; fits</h4>`;
      html += c.fits.map(fitCard).join("");
    } else {
      html += `<p class="fit-reason">No specific tolerance callouts were captured for this part in the report.</p>`;
    }
    return html;
  }

  function findComponent(qTokens, query) {
    const q = normalize(query);
    let best = null;
    let bestScore = 0;
    for (const c of KB.components) {
      const nameTokens = tokens(c.name).concat(c.id.split("-"));
      let score = 0;
      for (const t of qTokens) {
        if (nameTokens.includes(t)) score += 3;
      }
      // whole-name phrase bonus
      const bare = c.name.toLowerCase().replace(/^the /, "");
      if (q.includes(bare)) score += 4;
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return bestScore >= 3 ? best : null;
  }

  // ---- intent handlers ------------------------------------------------------
  // Each intent: { test(query, t), answer() -> {html, followups} }
  const INTENTS = [
    {
      id: "greeting",
      test: (q, t) =>
        /^(hi|hey|hello|yo|greetings|good (morning|afternoon|evening))\b/.test(q) ||
        (t.length <= 2 && /\b(hi|hey|hello|help)\b/.test(q)),
      answer: () => ({
        html:
          `<p>Hi! I'm <strong>Drone Copilot</strong>, your assistant for the ` +
          `${esc(KB.project.team)} <strong>${esc(KB.project.name)}</strong> project ` +
          `(${esc(KB.project.course)}).</p>` +
          `<p>I can explain the design, the parts, and the engineering tolerances &amp; fits. ` +
          `What would you like to explore?</p>`,
        followups: [
          "Give me an overview of the project",
          "List all the parts",
          "What tolerances does the motor use?",
        ],
      }),
    },
    {
      id: "overview",
      test: (q) =>
        /(overview|summary|about the project|what is (this|the drone)|describe the (project|drone)|tell me about the (project|drone))/.test(
          q
        ),
      answer: () => ({
        html:
          `<h4>${esc(KB.project.name)} — ${esc(KB.project.course)}, ${esc(KB.project.team)}</h4>` +
          `<p>${esc(KB.project.summary)}</p>` +
          `<p><strong>Configuration:</strong> ${esc(KB.project.configuration)}</p>` +
          `<p>The design was inspired by the <strong>${esc(KB.inspirations[0].name)}</strong> and ` +
          `<strong>${esc(KB.inspirations[1].name)}</strong>, and includes a curved body, four propeller ` +
          `arms, landing gear, and passenger doors.</p>`,
        followups: [
          "What inspired the design?",
          "How does a passenger get in?",
          "List all the parts",
        ],
      }),
    },
    {
      id: "inspiration",
      test: (q) => /(inspir|ehang|airbus|reference|based on|why quadcopter|why a quad)/.test(q),
      answer: () => ({
        html:
          `<p>Two aircraft inspired the design:</p>` +
          `<ul>${KB.inspirations
            .map((i) => `<li><strong>${esc(i.name)}</strong> — ${esc(i.note)}</li>`)
            .join("")}</ul>` +
          `<p>Ultimately the team chose a <strong>traditional quadcopter</strong> layout to keep the ` +
          `weight-to-lift ratio favorable.</p>`,
        followups: ["Give me an overview of the project", "Tell me about the propeller"],
      }),
    },
    {
      id: "doors",
      test: (q) => /(door|entry|entrance|exit|get in|passenger enter|emergency)/.test(q),
      answer: () => ({
        html:
          `<h4>Passenger access</h4>` +
          `<p><strong>Main door:</strong> ${esc(KB.doors.main)}</p>` +
          `<p><strong>Emergency exits:</strong> ${esc(KB.doors.emergency)}</p>`,
        followups: ["Tell me about the body", "Give me an overview of the project"],
      }),
    },
    {
      id: "views",
      test: (q) => /(view|drawing|sketch|render|isometric|orthographic|motion study|animation|video)/.test(q),
      answer: () => ({
        html:
          `<p>${esc(KB.design.initial)}</p>` +
          `<h4>Included views</h4><ul>${KB.design.views
            .map((v) => `<li>${esc(v)}</li>`)
            .join("")}</ul>` +
          `<p>${esc(KB.design.motionStudy)}</p>`,
        followups: ["List all the parts", "What tolerances does the arm use?"],
      }),
    },
    {
      id: "parts",
      test: (q) =>
        /(list|all|every|which|what).*(part|component|piece|drawing)|parts list|bill of materials|\bbom\b|components/.test(
          q
        ),
      answer: () => ({
        html:
          `<p>The drone is built from these core components:</p>` +
          `<ul>${KB.components.map((c) => `<li><strong>${esc(c.name)}</strong> — ${esc(c.material)}</li>`).join("")}</ul>` +
          `<h4>Full engineering drawing package (${KB.drawingPackage.length} drawings)</h4>` +
          `<ul>${KB.drawingPackage.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` +
          `<p>Ask me about any one of them for its material, features, and fits.</p>`,
        followups: [
          "Tell me about the arm",
          "Tell me about the propeller",
          "What tolerances does the motor use?",
        ],
      }),
    },
    {
      id: "all-fits",
      test: (q) =>
        /(all|list|every|summar|table|compare).*(fit|tolerance)|which parts.*(fit|tolerance)|tolerances? (used|overview)/.test(
          q
        ),
      answer: () => {
        const withFits = KB.components.filter((c) => c.fits && c.fits.length);
        let html = `<p>Here is every tolerance &amp; fit callout across the assembly:</p>`;
        for (const c of withFits) {
          html += `<h4>${esc(c.name)}</h4>`;
          html += c.fits.map(fitCard).join("");
        }
        return {
          html,
          followups: [
            "What is a clearance fit?",
            "What is an interference fit?",
            "Explain hole basis vs shaft basis",
          ],
        };
      },
    },
    {
      id: "glossary",
      test: (q) =>
        /(what is|what's|explain|define|meaning of|difference between).*(clearance|interference|hole basis|shaft basis|quadcopter|tolerance|fit)/.test(
          q
        ) || /\b(clearance fit|interference fit|hole basis|shaft basis)\b/.test(q),
      answer: (q) => {
        const hits = Object.keys(KB.glossary).filter((k) => q.includes(k));
        const keys = hits.length ? hits : ["clearance fit", "interference fit"];
        const html =
          `<p>Definitions from an engineering-fits perspective:</p>` +
          keys
            .map(
              (k) =>
                `<h4>${esc(k.replace(/\b\w/g, (m) => m.toUpperCase()))}</h4><p>${esc(
                  KB.glossary[k]
                )}</p>`
            )
            .join("");
        return {
          html,
          followups: ["Show me all the fits", "What tolerances does the motor use?"],
        };
      },
    },
    {
      id: "propeller-angle",
      test: (q) => /(angle|degree|25|35|blade|pitch|lift).*(propeller|blade|prop)|propeller.*(angle|degree|blade|pitch)/.test(q),
      answer: () => {
        const prop = KB.components.find((c) => c.id === "propeller");
        return {
          html:
            `<p>The <strong>propeller</strong> blades are created at <strong>25° and 35°</strong> for easy lift, ` +
            `made from durable carbon alloy with edges curved to reduce drag and external wind forces.</p>` +
            fitCard(prop.fits[0]),
          followups: ["Tell me about the motor", "What is a clearance fit?"],
        };
      },
    },
    {
      id: "capabilities",
      test: (q) => /(what can you (do|help)|help me|your capabilities|how (do|does) (you|this) work)/.test(q),
      answer: () => ({
        html:
          `<p>I'm grounded in the ${esc(KB.project.name)} report and drawing package. I can:</p>` +
          `<ul>` +
          `<li>Summarize the <strong>project</strong> and its design inspirations</li>` +
          `<li>Describe any <strong>part</strong> — material, features, and fits</li>` +
          `<li>Explain <strong>tolerances &amp; fits</strong> (clearance vs interference, hole vs shaft basis)</li>` +
          `<li>Explain <strong>passenger access</strong>, views, and the motion study</li>` +
          `</ul>` +
          `<p>You can also connect a live AI model from the sidebar for free-form answers.</p>`,
        followups: ["Give me an overview of the project", "Show me all the fits"],
      }),
    },
  ];

  function offlineAnswer(query) {
    const q = normalize(query);
    const t = tokens(query);

    // 1) explicit intents
    for (const intent of INTENTS) {
      try {
        if (intent.test(q, t)) return intent.answer(q, t);
      } catch (_) {
        /* keep matching */
      }
    }

    // 2) direct component lookup
    const comp = findComponent(t, query);
    if (comp) {
      const others = KB.components
        .filter((c) => c.id !== comp.id)
        .slice(0, 3)
        .map((c) => `Tell me about the ${c.name.toLowerCase().replace(/^the /, "")}`);
      return { html: componentAnswer(comp), followups: others };
    }

    // 3) fallback — helpful, not a dead end
    return {
      html:
        `<p>I couldn't map that to something in the ${esc(KB.project.name)} documentation, ` +
        `but I can definitely help with the design, parts, or engineering fits.</p>` +
        `<p>Try one of these:</p>`,
      followups: [
        "Give me an overview of the project",
        "List all the parts",
        "Show me all the fits",
        "How does a passenger get in?",
      ],
    };
  }

  // ---- optional live model --------------------------------------------------
  function buildContext() {
    const lines = [];
    lines.push(`Project: ${KB.project.name} (${KB.project.course}, ${KB.project.team}).`);
    lines.push(`Summary: ${KB.project.summary}`);
    lines.push(`Configuration: ${KB.project.configuration}`);
    lines.push(
      `Inspirations: ${KB.inspirations.map((i) => `${i.name} — ${i.note}`).join(" | ")}`
    );
    lines.push(`Doors: main — ${KB.doors.main} Emergency — ${KB.doors.emergency}`);
    lines.push(`Views: ${KB.design.views.join(", ")}. ${KB.design.motionStudy}`);
    for (const c of KB.components) {
      const fits = c.fits
        .map((f) => `${f.spec} ${f.type} (${f.basis}): ${f.reason}`)
        .join("; ");
      lines.push(
        `Component ${c.name}: material ${c.material}. Features: ${
          c.features.join("; ") || "n/a"
        }. Fits: ${fits || "none"}.`
      );
    }
    lines.push(`Drawing package: ${KB.drawingPackage.join(", ")}.`);
    lines.push(
      `Glossary: ${Object.entries(KB.glossary)
        .map(([k, v]) => `${k} = ${v}`)
        .join(" | ")}`
    );
    return lines.join("\n");
  }

  async function liveAnswer(query, history, cfg) {
    const system =
      "You are Drone Copilot, an assistant for a Passenger Drone engineering project. " +
      "Answer using ONLY the provided project context. If something isn't in the context, " +
      "say so briefly. Be concise and use simple HTML (<p>, <ul>, <li>, <strong>, <h4>) " +
      "for structure. Do not invent measurements.\n\nPROJECT CONTEXT:\n" +
      buildContext();

    const messages = [{ role: "system", content: system }];
    for (const m of history.slice(-6)) {
      messages.push({ role: m.role === "bot" ? "assistant" : "user", content: m.text });
    }
    messages.push({ role: "user", content: query });

    const base = cfg.base.replace(/\/$/, "");
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.key}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        messages,
        temperature: 0.3,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Model request failed (${res.status}). ${detail.slice(0, 200)}`);
    }

    const data = await res.json();
    const content =
      data?.choices?.[0]?.message?.content?.trim() || "(The model returned an empty response.)";
    // Wrap plain text in a paragraph if it doesn't already look like HTML.
    const html = /<\/?[a-z]/i.test(content) ? content : `<p>${esc(content)}</p>`;
    return { html, followups: [] };
  }

  // ---- public API -----------------------------------------------------------
  const DroneAssistant = {
    /**
     * @param {string} query
     * @param {Array} history  [{role:'user'|'bot', text}]
     * @param {object|null} liveConfig  {base, model, key} or null for offline
     * @returns {Promise<{html:string, followups:string[]}>}
     */
    async respond(query, history, liveConfig) {
      if (liveConfig && liveConfig.key && liveConfig.base && liveConfig.model) {
        try {
          const out = await liveAnswer(query, history, liveConfig);
          // Always attach a few offline follow-ups to keep things interactive.
          if (!out.followups || !out.followups.length) {
            out.followups = ["Show me all the fits", "List all the parts"];
          }
          return out;
        } catch (err) {
          const fallback = offlineAnswer(query);
          fallback.html =
            `<p><em>Live model unavailable (${esc(err.message)}). Answering from the ` +
            `offline knowledge base instead.</em></p>` +
            fallback.html;
          return fallback;
        }
      }
      return offlineAnswer(query);
    },

    // Exposed for the UI (starter cards, topics).
    starterQuestions: [
      {
        title: "Project overview",
        prompt: "Give me an overview of the project",
        hint: "The design, goals, and configuration at a glance.",
      },
      {
        title: "Parts & drawings",
        prompt: "List all the parts",
        hint: "Every component and the 14-drawing package.",
      },
      {
        title: "Tolerances & fits",
        prompt: "Show me all the fits",
        hint: "Clearance vs interference across the assembly.",
      },
      {
        title: "Passenger access",
        prompt: "How does a passenger get in?",
        hint: "Main door and emergency exits.",
      },
    ],

    topics: [
      { emoji: "🚁", label: "Project overview", prompt: "Give me an overview of the project" },
      { emoji: "🧩", label: "All parts", prompt: "List all the parts" },
      { emoji: "📐", label: "Tolerances & fits", prompt: "Show me all the fits" },
      { emoji: "🦾", label: "The Arm", prompt: "Tell me about the arm" },
      { emoji: "⚡", label: "The Motor", prompt: "What tolerances does the motor use?" },
      { emoji: "🌀", label: "Propeller", prompt: "Tell me about the propeller" },
      { emoji: "🚪", label: "Doors & access", prompt: "How does a passenger get in?" },
      { emoji: "💡", label: "Inspirations", prompt: "What inspired the design?" },
      { emoji: "📖", label: "Fit glossary", prompt: "What is a clearance fit?" },
    ],
  };

  global.DroneAssistant = DroneAssistant;
})(typeof window !== "undefined" ? window : this);

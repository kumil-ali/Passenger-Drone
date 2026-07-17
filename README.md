# Passenger-Drone

A single-passenger electric **quadcopter (drone taxi)** designed for **MEC 203, Group 12**.
This repository contains the engineering deliverables **and** an interactive
**Drone Copilot** web assistant that answers questions about the project.

## Contents

| File / folder | What it is |
| --- | --- |
| `app/` | **Drone Copilot** — an interactive, Copilot-style web assistant (see below) |
| `Drone Project.pdf` | The full project report (design, inspirations, tolerances & fits) |
| `Full Assembled Drone.f3d` | Fusion 360 model of the complete assembly |
| `drive-download-…​.zip` | The 14-drawing engineering package (parts + tolerances) |
| `Motion_Study_…​.mp4` | Motion-study animation of the assembled drone |

## Drone Copilot (interactive assistant)

`app/` is a modern, Microsoft-Copilot–style chat app that **reads your questions
and produces grounded answers** about the drone. It knows the design story, every
part, and all of the engineering tolerances & fits, straight from the project
report and drawing package.

### Features

- **Conversational chat UI** with a typing indicator and streamed responses.
- **Grounded answers** — the built-in knowledge base is derived from the project
  report and the 14 part drawings, so answers are accurate to the project.
- **Suggested prompts & topics** so you always know what to ask next.
- **Interactive follow-ups** after every answer.
- **Zero setup / fully offline** by default — no API key required.
- **Optional live AI model** — connect any OpenAI-compatible endpoint from the
  sidebar for free-form answers; the project context is injected automatically.
  Your key stays in your browser (`localStorage`) and is only sent to the
  endpoint you configure.

### Run it

It's a static site — no build step. From the repo root:

```bash
cd app
python3 -m http.server 8000
```

Then open <http://localhost:8000> and start asking questions like:

- "Give me an overview of the project"
- "List all the parts"
- "What tolerances does the motor use?"
- "What is a clearance fit?"
- "How does a passenger get in?"

(You can also just open `app/index.html` directly in a browser.)

### Project structure

```
app/
├── index.html                 # Layout & markup
└── assets/
    ├── css/styles.css          # Modern dark Copilot-style theme
    └── js/
        ├── knowledge-base.js   # Facts grounded in the report & drawings
        ├── assistant.js        # Intent matching + optional live-model calls
        └── app.js              # UI wiring, streaming, suggestions, settings
```

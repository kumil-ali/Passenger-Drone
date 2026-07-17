# Passenger Drone

MEC 203 · Group 12 — a single-passenger quadcopter design project, now with an
interactive **Drone Copilot** assistant.

## Drone Copilot

`index.html` is a Microsoft-Copilot-style chat assistant that has "read" the
project documents in this repository. Ask it a question and it will show its
working steps (reading → searching → composing), stream the answer word by
word, cite the source documents, and suggest follow-up questions.

It can answer questions about:

- **Components** — body, arms, connectors, motors, propellers, landing gear, doors
- **Materials** — aluminum arms, carbon-alloy propellers, and more
- **Tolerances & ISO fits** — H7/p6, H7/h6, H9/d9, H7/g6, P7/h6 and what each is for
- **Design decisions** — EHang 184 and City Airbus inspirations, why a quadcopter layout
- **Repository files** — the 14 engineering drawings, the Fusion 360 model, the motion study

### Running it

No build step or dependencies — it's plain HTML/CSS/JavaScript. Serve the
folder with any static server and open it in a browser:

```bash
python3 -m http.server 8080
# then visit http://localhost:8080/
```

(Opening `index.html` directly also works.)

### How it works

- `knowledge.js` — a knowledge base of 22 entries extracted from
  *Drone Project.pdf* and the engineering drawings, each with keywords,
  a rich answer, cited sources, and follow-up prompts.
- `app.js` — keyword/phrase scoring search over the knowledge base, the
  Copilot-style thinking steps, word-by-word answer streaming, a
  markdown-lite renderer (bold, lists, tables), and suggestion chips.
- `styles.css` — dark, Copilot-inspired UI with a sidebar of project topics.

## Project files

- `Drone Project.pdf` — the full project presentation
- `Full Assembled Drone.f3d` — Autodesk Fusion 360 assembly
- `Motion_Study_...mp4` — motion-study animation of the assembly
- `drive-download-20210303T220719Z-001.zip` — 14 toleranced engineering drawings

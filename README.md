# Passenger-Drone

MEC 203 · Group 12 design package for a single-passenger urban drone, plus an interactive **Passenger Drone Copilot** that answers questions from the project materials.

## Passenger Drone Copilot

Open the chat assistant:

```bash
# from the repo root
python3 -m http.server 8080
```

Then visit [http://localhost:8080/copilot/](http://localhost:8080/copilot/).

### What it does

- **Reads your question** (typed or spoken) and matches it to the design package
- **Streams Copilot-style answers** on inspirations, boarding, materials, motion study, and ISO fits
- **Run demo** narrates sample questions aloud, then produces answers one by one
- **Follow-up chips** and optional spoken responses

### Project files

| File | Description |
|---|---|
| `Drone Project.pdf` | Full presentation |
| `Full Assembled Drone.f3d` | Fusion 360 assembly |
| `Motion_Study_*.mp4` | Motion study video |
| `drive-download-*.zip` | Part drawings with tolerances |
| `copilot/` | Interactive Q&A assistant |

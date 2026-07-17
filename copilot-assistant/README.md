# Drone Copilot

An interactive, Copilot-style assistant for the Passenger-Drone project. It asks
a short series of guided questions about the drone you want to build, then
synthesizes a tailored build plan and bill of materials that references the
actual design files in this repository (body, arms, motors, landing gear,
connectors, propellers, etc.).

## How it works

- The assistant greets you and asks one question at a time, just like
  Microsoft Copilot's chat experience.
- Each question comes with quick-reply suggestion chips, but you can also
  type a free-form answer in the composer.
- A progress bar at the top fills in as you answer questions.
- Once all questions are answered, it generates a result card with:
  - A summary of your choices
  - A recommended motor/rotor configuration and landing gear (filled in
    automatically if you weren't sure)
  - A suggested bill of materials, with each line tagged to the relevant
    project document
  - Next steps (things to double check against the CAD model, tolerance
    drawings, and the motion study video)
- Click **New conversation** at any time to restart with different answers.

## Running it

No build step or server-side code is required — it's a static HTML/CSS/JS
app. From this folder, serve it with any static file server, for example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser. You can also open
`index.html` directly in a browser.

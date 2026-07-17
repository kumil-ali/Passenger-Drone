/**
 * Passenger Drone project knowledge base (MEC 203 · Group 12)
 * Powers Copilot-style Q&A from the course design materials.
 */
window.DRONE_KNOWLEDGE = {
  project: {
    title: "Passenger Drone",
    course: "MEC 203",
    group: "Group 12",
    summary:
      "A single-passenger quadcopter designed for short urban hops. The frame draws from the EHang 184 body layout, uses a traditional open quadcopter propulsion layout instead of City Airbus-style propeller guards, and documents ISO hole/shaft fits for every major assembly.",
  },

  topics: [
    {
      id: "overview",
      title: "Project overview",
      keywords: [
        "overview",
        "summary",
        "about",
        "project",
        "what is",
        "passenger drone",
        "mec 203",
        "group",
        "describe",
        "introduce",
      ],
      answer: `**Passenger Drone** is a MEC 203 Group 12 design study for a sole-passenger urban aircraft.

**Core idea**
- One passenger, quadcopter layout, curved body, landing gear, and four propellers
- Inspired by the **EHang 184** frame/body language
- Rejected full **City Airbus** propeller guards to keep a better weight-to-lift ratio

**What the package covers**
- Initial sketches → orthographic CAD views → motion study
- Entrance/exit strategy (rear main door + side emergency exits)
- Tolerance & fit callouts for the arm, connector, motor, prop nut, and propeller`,
      followUps: [
        "What inspired the design?",
        "How does a passenger get in and out?",
        "Explain the arm tolerances",
      ],
    },
    {
      id: "inspirations",
      title: "Design inspirations",
      keywords: [
        "inspiration",
        "inspired",
        "ehang",
        "airbus",
        "city airbus",
        "reference",
        "basis",
        "influence",
      ],
      answer: `Two production concepts shaped the design:

**EHang 184**
- Provided in the project brief
- Basis for the **frame and body** silhouette
- Reinforced the curved cabin and compact passenger envelope

**City Airbus**
- Suggested using **propeller guards**
- Team decided against them: guards hurt the **weight-to-lift** ratio
- Final direction stayed a **traditional quadcopter** with open props

**Design takeaway:** borrow cabin language from EHang, keep propulsion simple and light.`,
      followUps: [
        "Show the initial design sketches",
        "What materials are used?",
        "Tell me about the propeller design",
      ],
    },
    {
      id: "initial-design",
      title: "Initial designs & views",
      keywords: [
        "sketch",
        "initial",
        "design",
        "top view",
        "front view",
        "side view",
        "isometric",
        "cad",
        "layout",
        "frame look",
      ],
      answer: `Early work started with **rough side and top sketches**, then moved into CAD orthographics.

**Kept from the first sketches**
- Curved body
- Landing gear
- Four propellers
- Quadcopter frame

**Documented views**
- Top view
- Front view
- Right side view
- Isometric view

Those views lock the passenger cabin, boom layout, and landing stance before detailing fits and motion.`,
      followUps: [
        "What is in the motion study?",
        "Describe the doors and exits",
        "What is the arm made of?",
      ],
    },
    {
      id: "motion",
      title: "Motion study",
      keywords: [
        "motion",
        "study",
        "animation",
        "move",
        "assembly",
        "video",
        "how it moves",
        "mechanism",
      ],
      answer: `The package includes a **motion study** of the assembled passenger drone.

It demonstrates how major assemblies relate in motion—especially entry hardware, rotating props, and the overall vehicle stance—after the static orthographic views are locked.

Use the on-page **motion study** clip for the visual walkthrough that accompanies the CAD model (\`Full Assembled Drone.f3d\`).`,
      followUps: [
        "How does boarding work?",
        "Explain motor fits",
        "What fits are used on the propeller?",
      ],
      media: "motion",
    },
    {
      id: "doors",
      title: "Entrance & exit points",
      keywords: [
        "door",
        "entrance",
        "exit",
        "entry",
        "boarding",
        "passenger",
        "emergency",
        "back",
        "rear",
        "get in",
        "get out",
      ],
      answer: `Boarding is designed around one primary path plus emergency options.

**Main entry**
- Rear attachment opens for a **sole passenger**
- This is the primary door / entry point

**Emergency exits**
- Black doors on the sides act as **emergency exits**
- Used if the rear main door fails to open

That split keeps everyday boarding simple while meeting a basic egress backup requirement.`,
      followUps: [
        "Summarize the whole project",
        "What about landing gear?",
        "Explain arm connector fits",
      ],
    },
    {
      id: "arm",
      title: "The arm",
      keywords: [
        "arm",
        "boom",
        "aluminum",
        "wing",
        "h7/p6",
        "h7/h6",
        "interference",
        "propeller arm",
        "frame arm",
      ],
      answer: `**The Arm** is a light structural boom for the propulsion outboard.

**Materials & form**
- Light-weight **aluminum** frame
- Curved edges for design flexibility

**Fits**
- **H7/p6 interference (hole basis)** — shaft on the wing seats rigidly without deformation under external loads
- **H7/h6 clearance (shaft basis)** — snug propeller-arm fit, limited play, still serviceable (assemble / disassemble)

Documented orthographics: top, side, and front of the arm.`,
      followUps: [
        "What is the arm connector?",
        "Explain the motor tolerances",
        "What is a clearance fit vs interference fit?",
      ],
    },
    {
      id: "connector",
      title: "Arm connector",
      keywords: [
        "connector",
        "truss",
        "carbon alloy",
        "plastic",
        "nuts",
        "bolts",
        "stability",
        "support",
      ],
      answer: `**Arm Connector** joins boom structure into the airframe with extra bracing.

**Build**
- Durable **carbon alloy and plastic** frame
- Connecting **trusses** for stability and support

**Fit**
- **H7/p6 interference (hole basis)** — nuts/bolts lock rigidly without deforming the drone structure

Goal: stiff load path from prop arm into the body without crushing the connector during fastener install.`,
      followUps: [
        "Tell me about the motor",
        "Describe the propeller",
        "What materials are used overall?",
      ],
    },
    {
      id: "motor",
      title: "The motor",
      keywords: [
        "motor",
        "h9/d9",
        "h7/g6",
        "p7/h6",
        "shaft",
        "friction",
        "spin",
        "alignment",
        "propulsion",
      ],
      answer: `Motor interfaces are specified so the drive can spin freely where needed and stay rigid where alignment matters.

**Fits**
1. **H9/d9 clearance (hole basis)** — motor moves freely without extra friction from the propeller frame
2. **H7/g6 clearance (hole basis)** — propeller seats comfortably on the shaft yet can spin without restriction
3. **P7/h6 (shaft basis)** — motor mounts with rigidity and alignment to withstand propeller motion

Net effect: free rotation at the spinning interfaces, locked geometry at the structural motor mount.`,
      followUps: [
        "What about the prop nut?",
        "Explain propeller blade angles",
        "How does the arm attach?",
      ],
    },
    {
      id: "prop-nut",
      title: "Prop nut",
      keywords: ["prop nut", "nut", "propeller nut", "retainer", "fastener"],
      answer: `**Prop Nut** retains the propeller on the spinning shaft while protecting free rotation.

**Fit**
- **H9/d9 clearance (hole basis)** — propeller shaft can move freely without added friction

It is a lightweight retention detail: hold the prop stack without binding the shaft.`,
      followUps: [
        "Describe the propeller design",
        "Explain motor fits again",
        "What inspired the design?",
      ],
    },
    {
      id: "propeller",
      title: "Propeller",
      keywords: [
        "propeller",
        "prop",
        "blade",
        "25",
        "35",
        "drag",
        "lift",
        "carbon",
        "angle",
        "pitch",
      ],
      answer: `**Propellers** are tuned for durable lift with lower drag.

**Design**
- Durable **carbon alloy**
- Curved edges to reduce drag and external wind loads
- Blade geometry at **25° and 35°** for easy lift

**Fit**
- **H7/g6 clearance (hole basis)** — snug on the shaft, free to spin

Together with the motor and prop-nut fits, the prop can spin cleanly while staying centered on the shaft.`,
      followUps: [
        "Summarize all major fits",
        "What materials are used?",
        "How does a passenger exit in an emergency?",
      ],
    },
    {
      id: "tolerances",
      title: "Tolerance & fits summary",
      keywords: [
        "tolerance",
        "fit",
        "fits",
        "iso",
        "clearance",
        "interference",
        "h7",
        "h9",
        "p6",
        "g6",
        "d9",
        "basis",
      ],
      answer: `Here is the fit map used across the assemblies:

| Assembly | Fit | Intent |
|---|---|---|
| Arm ↔ wing shaft | **H7/p6** interference (hole) | Rigid, no deformation |
| Propeller arm | **H7/h6** clearance (shaft) | Snug, serviceable |
| Connector fasteners | **H7/p6** interference (hole) | Rigid nuts/bolts |
| Motor in prop frame | **H9/d9** clearance (hole) | Free motion, low friction |
| Prop on shaft | **H7/g6** clearance (hole) | Snug + free spin |
| Motor mount | **P7/h6** (shaft) | Rigidity + alignment |
| Prop nut | **H9/d9** clearance (hole) | Free shaft motion |

**Rule of thumb in this project:** interference where structure must not slip; clearance where parts must rotate or be removable.`,
      followUps: [
        "Explain the arm in detail",
        "Explain the motor in detail",
        "What is the propeller made of?",
      ],
    },
    {
      id: "materials",
      title: "Materials",
      keywords: [
        "material",
        "materials",
        "aluminum",
        "carbon",
        "plastic",
        "made of",
        "alloy",
        "weight",
      ],
      answer: `Material choices track weight, stiffness, and spinning durability:

- **Arm:** light-weight **aluminum**
- **Arm connector:** **carbon alloy + plastic**, with trusses
- **Propellers:** durable **carbon alloy**, curved edges, 25° / 35° blade angles

Guards from the City Airbus concept were dropped specifically to protect the **weight-to-lift** ratio.`,
      followUps: [
        "Why skip propeller guards?",
        "Tell me about the arm",
        "Describe the propeller",
      ],
    },
  ],

  suggestedQuestions: [
    "What is this passenger drone project?",
    "What inspired the design?",
    "How does a passenger get in and out?",
    "Explain the arm tolerances",
    "How is the motor fitted?",
    "Describe the propeller design",
    "Summarize all major fits",
    "What materials are used?",
  ],

  fallback: {
    answer: `I can answer questions about this **MEC 203 Passenger Drone** package—overview, inspirations (EHang 184 / City Airbus), boarding doors, motion study, materials, and the ISO fits on the arm, connector, motor, prop nut, and propeller.

Try one of these:
- “What inspired the design?”
- “How does boarding work?”
- “Summarize all major fits”
- “Describe the propeller design”`,
    followUps: [
      "What is this passenger drone project?",
      "What inspired the design?",
      "Summarize all major fits",
    ],
  },
};

/**
 * Score a user question against topic keywords and return the best match.
 */
window.matchDroneTopic = function matchDroneTopic(question) {
  const q = String(question || "")
    .toLowerCase()
    .replace(/[^\w\s°./-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!q) return null;

  let best = null;
  let bestScore = 0;

  for (const topic of window.DRONE_KNOWLEDGE.topics) {
    let score = 0;
    for (const kw of topic.keywords) {
      if (q.includes(kw.toLowerCase())) {
        score += kw.length > 8 ? 3 : kw.length > 4 ? 2 : 1;
      }
    }
    // Light title boost
    if (q.includes(topic.title.toLowerCase())) score += 4;
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }

  return bestScore >= 2 ? best : null;
};

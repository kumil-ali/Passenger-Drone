/*
 * Knowledge base for the Drone Copilot assistant.
 * Every entry is sourced from the MEC 203 Passenger Drone project
 * documents included in this repository ("Drone Project.pdf" and the
 * engineering drawings inside drive-download-20210303T220719Z-001.zip).
 */

const KNOWLEDGE_BASE = [
  {
    id: "overview",
    topic: "Project Overview",
    keywords: ["overview", "project", "about", "summary", "passenger", "drone", "what", "mec", "203", "group", "12", "describe", "introduction"],
    question: "What is this project about?",
    answer:
      "This is the **Passenger Drone** project built by **Group 12 for MEC 203**. " +
      "It is a single-passenger quadcopter design featuring a curved body, four propellers, " +
      "landing gear, and a quadcopter frame. The repository contains the full presentation " +
      "(*Drone Project.pdf*), a Fusion 360 assembly (*Full Assembled Drone.f3d*), a motion study " +
      "video, and 14 engineering drawings with tolerances for every component.",
    sources: ["Drone Project.pdf (pages 1–4)"],
    followUps: ["What inspired the design?", "What components make up the drone?", "How does a passenger get in?"],
  },
  {
    id: "inspiration",
    topic: "Design Inspiration",
    keywords: ["inspiration", "inspired", "ehang", "184", "airbus", "city", "cityairbus", "influence", "basis", "reference", "why", "design", "idea"],
    question: "What inspired the design?",
    answer:
      "Two existing aircraft inspired the design:\n\n" +
      "1. **EHang 184** — given in the project proposal, it served as the basis for the frame and body.\n" +
      "2. **City Airbus** — its propeller guards were considered, but the team found they hurt the " +
      "weight-to-lift ratio, so a **traditional quadcopter layout** was chosen instead.",
    sources: ["Drone Project.pdf (pages 2–3)"],
    followUps: ["What components make up the drone?", "Why a quadcopter layout?"],
  },
  {
    id: "quadcopter",
    topic: "Design Inspiration",
    keywords: ["quadcopter", "layout", "guards", "propeller guards", "weight", "lift", "ratio", "traditional", "why"],
    question: "Why a quadcopter layout?",
    answer:
      "The team evaluated the **City Airbus** propeller-guard approach but concluded the guards added " +
      "too much weight relative to the lift produced, worsening the **weight-to-lift ratio**. They kept " +
      "the essential elements from their sketches — curved body, landing gear, four propellers, and a " +
      "quadcopter frame — and went with a **traditional quadcopter** configuration.",
    sources: ["Drone Project.pdf (pages 3–4)"],
    followUps: ["What is the arm made of?", "Tell me about the propeller."],
  },
  {
    id: "components",
    topic: "Components",
    keywords: ["components", "parts", "made", "consist", "assembly", "list", "structure", "include", "pieces"],
    question: "What components make up the drone?",
    answer:
      "The drone assembly includes these major components, each with its own toleranced drawing:\n\n" +
      "- **Body** (curved, single-passenger cabin)\n" +
      "- **Arm** (×4, lightweight aluminum)\n" +
      "- **Arm Connector** (carbon alloy + plastic, with trusses)\n" +
      "- **Motor** (×4)\n" +
      "- **Propeller** (×4, carbon alloy) with **Prop Nut**\n" +
      "- **Landing Gear**\n" +
      "- **Doors** (side emergency exits) and **Drone Attachment** (rear main door)\n" +
      "- Fasteners: **Drone Nut**, motor bolts, connector/body bolts, and landing-gear bolts",
    sources: ["Engineering drawings (zip archive)", "Drone Project.pdf"],
    followUps: ["Tell me about the arm.", "Tell me about the motor.", "Which drawings are in the zip file?"],
  },
  {
    id: "arm",
    topic: "Components",
    keywords: ["arm", "aluminum", "aluminium", "wing", "frame", "curved", "edges", "flexibility"],
    question: "Tell me about the arm.",
    answer:
      "**The Arm** connects each motor/propeller unit to the body:\n\n" +
      "- Built as a **light-weight aluminum frame**\n" +
      "- **Curved edges** allow flexibility in the design\n" +
      "- **H7/p6 interference fit (hole basis):** ensures the shaft on the wing fits rigidly without deforming under external forces\n" +
      "- **H7/h6 clearance fit (shaft basis):** gives a snug fit for the propeller arm, restricts movement, and still allows assembly/disassembly",
    sources: ["Drone Project.pdf (page 10)", "Arm With Tolerance.pdf"],
    followUps: ["Tell me about the arm connector.", "What tolerance fits are used?"],
  },
  {
    id: "connector",
    topic: "Components",
    keywords: ["connector", "arm connector", "truss", "trusses", "carbon", "plastic", "stability", "support"],
    question: "Tell me about the arm connector.",
    answer:
      "**The Arm Connector** joins the arms to the body:\n\n" +
      "- Made from a **durable carbon alloy and plastic frame**\n" +
      "- **Connecting trusses** were added for extra stability and support\n" +
      "- **H7/p6 interference fit (hole basis):** ensures the nuts and bolts fit rigidly without deforming the drone",
    sources: ["Drone Project.pdf (page 11)", "Connector with Tolerances.pdf"],
    followUps: ["Tell me about the motor.", "What fasteners are used?"],
  },
  {
    id: "motor",
    topic: "Components",
    keywords: ["motor", "shaft", "spin", "friction", "alignment", "rotate"],
    question: "Tell me about the motor.",
    answer:
      "**The Motor** drives each propeller and uses three different fits:\n\n" +
      "- **H9/d9 clearance fit (hole basis):** allows free movement of the motor without added friction from the propeller frame\n" +
      "- **H7/g6 clearance fit (hole basis):** the propeller sits comfortably around the shaft yet spins without restriction\n" +
      "- **P7/h6 fit (shaft basis):** seats the motor with rigidity and alignment so it withstands propeller movement",
    sources: ["Drone Project.pdf (page 12)", "Motor with Tolerances.pdf"],
    followUps: ["Tell me about the propeller.", "Tell me about the prop nut."],
  },
  {
    id: "propeller",
    topic: "Components",
    keywords: ["propeller", "prop", "blade", "blades", "drag", "wind", "25", "35", "angle", "carbon alloy"],
    question: "Tell me about the propeller.",
    answer:
      "**The Propeller** design focuses on lift and durability:\n\n" +
      "- Made from **durable carbon alloy**\n" +
      "- **Curved edges** reduce drag and external wind forces\n" +
      "- Blades are angled at **25° and 35°** for easy lift\n" +
      "- **H7/g6 clearance fit (hole basis):** the propeller fits snugly around the shaft but spins freely",
    sources: ["Drone Project.pdf (page 14)", "Updated Propellor with Tolerance.pdf"],
    followUps: ["Tell me about the prop nut.", "What materials are used?"],
  },
  {
    id: "propnut",
    topic: "Components",
    keywords: ["prop nut", "propnut", "nut", "secure", "retainer"],
    question: "Tell me about the prop nut.",
    answer:
      "**The Prop Nut** secures each propeller to its motor shaft:\n\n" +
      "- **H9/d9 clearance fit (hole basis):** ensures the propeller shaft can move freely without any added friction",
    sources: ["Drone Project.pdf (page 13)", "Prop Nut with Tolerances (1).pdf"],
    followUps: ["What fasteners are used?", "Tell me about the motor."],
  },
  {
    id: "doors",
    topic: "Passenger Access",
    keywords: ["door", "doors", "entrance", "exit", "entry", "emergency", "passenger", "get in", "board", "boarding", "attachment", "back", "rear", "access", "inside"],
    question: "How does a passenger get in?",
    answer:
      "The drone has two access systems:\n\n" +
      "- **Main door:** the **back attachment** of the drone opens up to let a **sole passenger** inside — this is the primary entry point.\n" +
      "- **Emergency exits:** the **black doors on the sides** serve as emergency exit areas in case the main rear door fails to open.",
    sources: ["Drone Project.pdf (page 8)", "Doors.pdf", "Drone Attachment.pdf"],
    followUps: ["How many passengers can it carry?", "What components make up the drone?"],
  },
  {
    id: "capacity",
    topic: "Passenger Access",
    keywords: ["how many", "capacity", "passengers", "people", "seats", "carry", "sole"],
    question: "How many passengers can it carry?",
    answer:
      "The drone is designed to carry a **single (sole) passenger**, who enters through the main door " +
      "at the back of the drone. This mirrors the **EHang 184**, the single-passenger autonomous aerial " +
      "vehicle the design was based on.",
    sources: ["Drone Project.pdf (pages 2, 8)"],
    followUps: ["How does a passenger get in?", "What inspired the design?"],
  },
  {
    id: "fits",
    topic: "Tolerances & Fits",
    keywords: ["tolerance", "tolerances", "fit", "fits", "h7", "p6", "h6", "h9", "d9", "g6", "p7", "interference", "clearance", "hole basis", "shaft basis", "iso"],
    question: "What tolerance fits are used?",
    answer:
      "The project uses ISO limit-and-fit designations throughout:\n\n" +
      "| Fit | Type | Basis | Used on | Purpose |\n" +
      "|---|---|---|---|---|\n" +
      "| **H7/p6** | Interference | Hole | Arm, Arm Connector | Rigid seating of shafts/bolts without deformation |\n" +
      "| **H7/h6** | Clearance | Shaft | Arm | Snug propeller-arm fit; restricts movement; still serviceable |\n" +
      "| **H9/d9** | Clearance | Hole | Motor, Prop Nut | Free movement with no added friction |\n" +
      "| **H7/g6** | Clearance | Hole | Motor, Propeller | Snug on the shaft yet free to spin |\n" +
      "| **P7/h6** | — | Shaft | Motor | Rigid, aligned seating that withstands propeller movement |",
    sources: ["Drone Project.pdf (pages 9–14)", "All toleranced drawings in the zip"],
    followUps: ["What is an interference fit?", "What is hole basis vs shaft basis?"],
  },
  {
    id: "interference",
    topic: "Tolerances & Fits",
    keywords: ["interference fit", "what is interference", "press fit", "explain interference"],
    question: "What is an interference fit?",
    answer:
      "An **interference fit** (like the **H7/p6** used on the Arm and Arm Connector) is a fit where the " +
      "shaft is slightly *larger* than the hole, so the parts must be pressed together. Once assembled the " +
      "joint is rigid and resists movement. In this project it ensures shafts and bolts seat rigidly " +
      "**without deforming under external forces** — exactly what you want where the arms meet the body.",
    sources: ["Drone Project.pdf (pages 10–11)"],
    followUps: ["What is a clearance fit?", "What is hole basis vs shaft basis?"],
  },
  {
    id: "clearance",
    topic: "Tolerances & Fits",
    keywords: ["clearance fit", "what is clearance", "explain clearance", "free movement", "loose"],
    question: "What is a clearance fit?",
    answer:
      "A **clearance fit** is a fit where the hole is always *larger* than the shaft, guaranteeing a gap so " +
      "parts can move or be assembled easily. This project uses several grades:\n\n" +
      "- **H9/d9** (motor, prop nut): a loose running fit — free movement, no added friction\n" +
      "- **H7/g6** (propeller on shaft): a close sliding fit — snug but free to spin\n" +
      "- **H7/h6** (propeller arm): a locational fit — snug, restricts movement, yet can still be assembled and disassembled",
    sources: ["Drone Project.pdf (pages 10–14)"],
    followUps: ["What is an interference fit?", "What tolerance fits are used?"],
  },
  {
    id: "basis",
    topic: "Tolerances & Fits",
    keywords: ["hole basis", "shaft basis", "basis", "difference between hole and shaft"],
    question: "What is hole basis vs shaft basis?",
    answer:
      "In ISO fits, one part is kept at a standard tolerance and the other is varied to achieve the fit:\n\n" +
      "- **Hole basis** (capital H, e.g. **H7/p6**, **H9/d9**, **H7/g6**): the hole is standard and the shaft is sized to create the fit. Used on the arm shaft seat, motor, propeller, and prop nut.\n" +
      "- **Shaft basis** (lowercase h, e.g. **H7/h6**, **P7/h6**): the shaft is standard and the hole is sized to create the fit. Used on the propeller-arm fit and the motor seating.",
    sources: ["Drone Project.pdf (pages 10–12)"],
    followUps: ["What tolerance fits are used?", "Tell me about the motor."],
  },
  {
    id: "materials",
    topic: "Materials",
    keywords: ["material", "materials", "aluminum", "aluminium", "carbon", "alloy", "plastic", "durable", "lightweight", "made of", "made from"],
    question: "What materials are used?",
    answer:
      "Materials were chosen to balance strength and weight:\n\n" +
      "- **Arm:** light-weight **aluminum** frame\n" +
      "- **Arm Connector:** durable **carbon alloy and plastic** frame with connecting trusses\n" +
      "- **Propellers:** durable **carbon alloy** with curved edges to reduce drag",
    sources: ["Drone Project.pdf (pages 10, 11, 14)"],
    followUps: ["Tell me about the arm.", "Tell me about the propeller."],
  },
  {
    id: "fasteners",
    topic: "Fasteners",
    keywords: ["bolt", "bolts", "nut", "nuts", "fastener", "fasteners", "screw", "hardware"],
    question: "What fasteners are used?",
    answer:
      "The assembly uses dedicated fasteners, each with its own drawing:\n\n" +
      "- **Drone Nut** (*Drone Nut.pdf*)\n" +
      "- **Bolt for Motor** (*BOLT FOR MOTOR.pdf*)\n" +
      "- **Bolt for Connector and Body** (*BOLT FOR CONNECTOR and BODY.pdf*)\n" +
      "- **Bolt for Landing Gear** (*BOLT for Landing Gear.pdf*)\n" +
      "- **Prop Nut** (*Prop Nut with Tolerances (1).pdf*)\n" +
      "- **Body and Motor Nut** (*Body and Motor Nut Tolerance.pdf*)\n\n" +
      "The **H7/p6 interference fit** on the connector ensures nuts and bolts seat rigidly without deforming the drone.",
    sources: ["Engineering drawings (zip archive)", "Drone Project.pdf (page 11)"],
    followUps: ["Which drawings are in the zip file?", "What tolerance fits are used?"],
  },
  {
    id: "drawings",
    topic: "Repository Files",
    keywords: ["drawings", "drawing", "zip", "files", "pdf", "pdfs", "archive", "documents", "cad", "which", "contain", "repository", "repo"],
    question: "Which drawings are in the zip file?",
    answer:
      "The archive *drive-download-20210303T220719Z-001.zip* contains **14 engineering drawings**:\n\n" +
      "1. BODY PDF.pdf\n2. Arm With Tolerance.pdf\n3. Connector with Tolerances.pdf\n4. Motor with Tolerances.pdf\n" +
      "5. Updated Propellor with Tolerance.pdf\n6. Prop Nut with Tolerances (1).pdf\n7. Body and Motor Nut Tolerance.pdf\n" +
      "8. Drone Nut.pdf\n9. Doors.pdf\n10. Drone Attachment.pdf\n11. Landing Gear.pdf\n12. BOLT FOR MOTOR.pdf\n" +
      "13. BOLT FOR CONNECTOR and BODY.pdf\n14. BOLT for Landing Gear.pdf\n\n" +
      "The repo also holds *Drone Project.pdf* (the presentation), *Full Assembled Drone.f3d* (Fusion 360 model), and a motion-study video.",
    sources: ["drive-download-20210303T220719Z-001.zip", "repository root"],
    followUps: ["What is the .f3d file?", "What is the motion study?"],
  },
  {
    id: "f3d",
    topic: "Repository Files",
    keywords: ["f3d", "fusion", "fusion 360", "cad", "model", "3d", "assembled", "assembly file"],
    question: "What is the .f3d file?",
    answer:
      "*Full Assembled Drone.f3d* is the **Autodesk Fusion 360** archive of the complete drone assembly. " +
      "Open it in Fusion 360 to inspect the full 3D model — body, arms, connectors, motors, propellers, " +
      "landing gear, and doors — exactly as shown in the presentation's top, front, right-side, and isometric views.",
    sources: ["Full Assembled Drone.f3d", "Drone Project.pdf (page 5)"],
    followUps: ["What is the motion study?", "What components make up the drone?"],
  },
  {
    id: "motion",
    topic: "Repository Files",
    keywords: ["motion", "study", "video", "mp4", "animation", "simulation", "moving"],
    question: "What is the motion study?",
    answer:
      "The **motion study** is an animation of the drone assembly, exported from the CAD model on " +
      "**December 11, 2018**. It is included in the repo as an *.mp4* file " +
      "(*Motion_Study_Version_2018-Dec-11...mp4*) and appears on page 6 of the presentation. It demonstrates " +
      "how the assembled components move together — most notably the spinning propellers.",
    sources: ["Motion study .mp4", "Drone Project.pdf (page 6)"],
    followUps: ["What is the .f3d file?", "Tell me about the propeller."],
  },
  {
    id: "landing",
    topic: "Components",
    keywords: ["landing", "gear", "landing gear", "legs", "ground", "land"],
    question: "Tell me about the landing gear.",
    answer:
      "The **Landing Gear** is one of the core components kept from the team's initial sketches, alongside " +
      "the curved body, the four propellers, and the quadcopter frame. It has its own toleranced drawing " +
      "(*Landing Gear.pdf*) and a dedicated fastener (*BOLT for Landing Gear.pdf*).",
    sources: ["Drone Project.pdf (page 4)", "Landing Gear.pdf"],
    followUps: ["What fasteners are used?", "What components make up the drone?"],
  },
  {
    id: "body",
    topic: "Components",
    keywords: ["body", "cabin", "fuselage", "curved body", "hull"],
    question: "Tell me about the body.",
    answer:
      "The **Body** is the curved central cabin that houses the sole passenger. Its shape was carried over " +
      "from the team's initial sketches and inspired by the **EHang 184**. It connects to the four arms via " +
      "the arm connectors, holds the rear main-door attachment and the side emergency doors, and has its own " +
      "drawing (*BODY PDF.pdf*) plus a shared nut tolerance drawing (*Body and Motor Nut Tolerance.pdf*).",
    sources: ["Drone Project.pdf (pages 2–4, 8)", "BODY PDF.pdf"],
    followUps: ["How does a passenger get in?", "Tell me about the arm connector."],
  },
];

/* Prompt-card suggestions shown on the welcome screen. */
const STARTER_PROMPTS = [
  { icon: "🚁", title: "Project overview", prompt: "What is this project about?" },
  { icon: "⚙️", title: "Tolerances & fits", prompt: "What tolerance fits are used?" },
  { icon: "🧩", title: "Components", prompt: "What components make up the drone?" },
  { icon: "🚪", title: "Passenger access", prompt: "How does a passenger get in?" },
];

/* Small-talk responses so the assistant feels conversational. */
const SMALL_TALK = [
  {
    match: /^(hi|hello|hey|yo|hiya|good (morning|afternoon|evening))\b/i,
    reply: () =>
      "Hello! I'm **Drone Copilot**, your assistant for the MEC 203 Passenger Drone project. " +
      "Ask me about components, materials, tolerance fits, or the files in this repository — " +
      "or pick one of the suggestions below.",
  },
  {
    match: /^(thanks|thank you|thx|ty)\b/i,
    reply: () => "You're welcome! Anything else you'd like to know about the passenger drone?",
  },
  {
    match: /^(bye|goodbye|see you|later)\b/i,
    reply: () => "Goodbye! Come back anytime you need details on the drone project. Safe flying! 🚁",
  },
  {
    match: /\b(who|what) are you\b|\byour name\b|\bwhat can you do\b|\bhelp\b/i,
    reply: () =>
      "I'm **Drone Copilot** — a Microsoft-Copilot-style assistant for this repository. I read the " +
      "project presentation and the 14 engineering drawings, and I answer questions about:\n\n" +
      "- The drone's **components** (arm, motor, propeller, body, doors…)\n" +
      "- **Materials** and design decisions\n" +
      "- **Tolerances and ISO fits** (H7/p6, H9/d9, and friends)\n" +
      "- The **files** in this repository\n\n" +
      "Try asking: *\"What tolerance fits are used?\"*",
  },
];

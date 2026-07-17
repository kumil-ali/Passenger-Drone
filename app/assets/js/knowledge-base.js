/**
 * Knowledge base for the Passenger Drone project (MEC 203, Group 12).
 *
 * The content here is grounded in the project report ("Drone Project.pdf")
 * and the engineering drawing package (the 14 part PDFs). It powers the
 * offline "Drone Copilot" assistant so the app works with zero configuration.
 */

const DRONE_KB = {
  project: {
    name: "Passenger Drone",
    course: "MEC 203",
    team: "Group 12",
    summary:
      "A single-passenger electric quadcopter (drone taxi) designed as a mechanical " +
      "engineering project. The design focuses on a lightweight curved body, four " +
      "propeller arms, retractable-style landing gear, and carefully specified " +
      "tolerances and fits so the assembly can be manufactured and assembled reliably.",
    configuration: "Traditional quadcopter (four propellers / four arms).",
  },

  // Design story and inspirations
  inspirations: [
    {
      name: "EHang 184",
      note:
        "Given in the project proposal, it was the starting point for the frame and " +
        "body design.",
    },
    {
      name: "City Airbus",
      note:
        "Inspired the idea of propeller guards, but the team decided they added too " +
        "much weight to the weight-to-lift ratio, so they went with a traditional " +
        "quadcopter route instead.",
    },
  ],

  design: {
    initial:
      "Rough sketches of side and top views defined the frame. The team kept the core " +
      "components: the curved body, landing gear, four propellers, and the quadcopter " +
      "frame.",
    views: ["Isometric View", "Top View", "Front View", "Right Side View"],
    motionStudy:
      "A motion study animation (see the included .mp4) demonstrates the assembly and " +
      "propeller motion of the fully assembled drone.",
  },

  // Passenger access
  doors: {
    main:
      "The main door and entry point is at the back of the drone; the rear attachment " +
      "opens up to allow a sole passenger inside.",
    emergency:
      "The black doors on the sides are the emergency exit areas, used if the main rear " +
      "door does not open.",
  },

  // Core components. Each entry is used both for lookups and for the parts list.
  components: [
    {
      id: "arm",
      name: "The Arm",
      material: "Light-weight aluminum frame",
      features: [
        "Curved edges to allow flexibility in design",
      ],
      fits: [
        {
          spec: "H7/p6",
          type: "Interference fit",
          basis: "Hole basis",
          reason:
            "Ensures the shaft on the wing fits rigidly without any deformation from " +
            "external forces.",
        },
        {
          spec: "H7/h6",
          type: "Clearance fit",
          basis: "Shaft basis",
          reason:
            "Allows a snug fit of the propeller arm, restricts movement, and lets it be " +
            "assembled and disassembled.",
        },
      ],
    },
    {
      id: "arm-connector",
      name: "Arm Connector",
      material: "Durable carbon alloy and plastic frame",
      features: [
        "Connecting trusses added for extra stability and support",
      ],
      fits: [
        {
          spec: "H7/p6",
          type: "Interference fit",
          basis: "Hole basis",
          reason:
            "Ensures the nuts and bolts fit rigidly without causing any deformation to " +
            "the drone.",
        },
      ],
    },
    {
      id: "motor",
      name: "The Motor",
      material: "Electric motor mounted to the arm/propeller assembly",
      features: [],
      fits: [
        {
          spec: "H9/d9",
          type: "Clearance fit",
          basis: "Hole basis",
          reason:
            "Allows free movement of the motor without added friction from the propeller " +
            "frame.",
        },
        {
          spec: "H7/g6",
          type: "Clearance fit",
          basis: "Hole basis",
          reason:
            "Ensures the propeller fits comfortably around the shaft but is allowed to " +
            "spin without restriction.",
        },
        {
          spec: "P7/h6",
          type: "Clearance fit",
          basis: "Shaft basis",
          reason:
            "Ensures the motor fits with rigidity and alignment so it can withstand the " +
            "movement of the propeller.",
        },
      ],
    },
    {
      id: "prop-nut",
      name: "Prop Nut",
      material: "Fastener securing the propeller to the shaft",
      features: [],
      fits: [
        {
          spec: "H9/d9",
          type: "Clearance fit",
          basis: "Hole basis",
          reason:
            "Ensures the propeller shaft is allowed to move freely without any added " +
            "friction.",
        },
      ],
    },
    {
      id: "propeller",
      name: "Propeller",
      material: "Durable carbon alloy",
      features: [
        "Edges curved to reduce drag and external wind forces",
        "Blades created at 25° and 35° for easy lift",
      ],
      fits: [
        {
          spec: "H7/g6",
          type: "Clearance fit",
          basis: "Hole basis",
          reason:
            "Ensures the propeller fits snugly around the shaft but is allowed to spin " +
            "freely.",
        },
      ],
    },
    {
      id: "body",
      name: "Body",
      material: "Curved lightweight body shell",
      features: [
        "Curved body kept from the initial design",
        "Houses a single passenger",
      ],
      fits: [],
    },
    {
      id: "landing-gear",
      name: "Landing Gear",
      material: "Support structure for takeoff and landing",
      features: ["One of the core components retained from the initial design"],
      fits: [],
    },
  ],

  // The full engineering drawing package (from the drawings ZIP).
  drawingPackage: [
    "Body",
    "Arm (Arm With Tolerance)",
    "Connector (Connector with Tolerances)",
    "Motor (Motor with Tolerances)",
    "Propeller (Updated Propellor with Tolerance)",
    "Prop Nut (Prop Nut with Tolerances)",
    "Drone Nut",
    "Body and Motor Nut Tolerance",
    "Doors",
    "Landing Gear",
    "Drone Attachment",
    "Bolt for Motor",
    "Bolt for Connector and Body",
    "Bolt for Landing Gear",
  ],

  // Quick glossary so the assistant can explain engineering terms.
  glossary: {
    "clearance fit":
      "A fit where there is always a gap between the hole and shaft, so parts can move " +
      "or rotate freely relative to each other.",
    "interference fit":
      "A fit where the shaft is slightly larger than the hole, so the parts are pressed " +
      "together tightly and held rigidly (no relative motion).",
    "hole basis":
      "A tolerancing system where the hole size is kept constant (lower limit at the " +
      "basic size) and the shaft is varied to obtain the desired fit.",
    "shaft basis":
      "A tolerancing system where the shaft size is kept constant (upper limit at the " +
      "basic size) and the hole is varied to obtain the desired fit.",
    "quadcopter":
      "A rotorcraft lifted and propelled by four rotors/propellers, one on each arm.",
    "tolerance":
      "The permissible limit of variation in a dimension of a manufactured part.",
  },
};

// Expose on the global object so sibling <script> files can read it reliably.
// (A top-level `const` does NOT become a property of `window`, so we assign it.)
if (typeof window !== "undefined") {
  window.DRONE_KB = DRONE_KB;
}
if (typeof module !== "undefined") {
  module.exports = DRONE_KB;
}

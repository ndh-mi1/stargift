export interface ZodiacNode {
  x: number;
  y: number;
}

export interface ZodiacShape {
  id: string; // IAU 3-letter code
  name: string; // Full name
  nodes: ZodiacNode[]; // Relative coordinates (-5 to 5 roughly)
  edges: [number, number][]; // Indices of connected nodes
}

export const ZODIACS: ZodiacShape[] = [
  {
    id: "Ari",
    name: "Aries",
    nodes: [
      { x: 2, y: 1 },
      { x: 0, y: 0.5 },
      { x: -1, y: 0 },
      { x: -2, y: -1.5 },
    ],
    edges: [[0, 1], [1, 2], [2, 3]]
  },
  {
    id: "Tau",
    name: "Taurus",
    nodes: [
      { x: -3, y: 3 },  // Horn tip L
      { x: 2, y: 3.5 }, // Horn tip R
      { x: -1, y: 1 },  // Base horn L
      { x: 1, y: 0.5 }, // Base horn R (Aldebaran)
      { x: 0, y: 0 },   // V point
      { x: 0, y: -2 },  // Body
      { x: -1, y: -3 }, // Leg
    ],
    edges: [[0, 2], [1, 3], [2, 4], [3, 4], [4, 5], [5, 6]]
  },
  {
    id: "Gem",
    name: "Gemini",
    nodes: [
      { x: -1, y: 3 },  // Castor head
      { x: 1, y: 3 },   // Pollux head
      { x: -1.5, y: 0 }, // Castor waist
      { x: 1.5, y: -0.5 }, // Pollux waist
      { x: -2, y: -3 }, // Castor foot
      { x: 1, y: -3 },  // Pollux foot
      { x: 2.5, y: -2.5 } // Pollux other foot
    ],
    edges: [[0, 2], [1, 3], [2, 4], [3, 5], [3, 6], [2, 3]]
  },
  {
    id: "Cnc",
    name: "Cancer",
    nodes: [
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: -1 },
      { x: 0, y: -2 },
      { x: -2, y: -1.5 }
    ],
    edges: [[0, 1], [1, 2], [2, 3], [1, 4]]
  },
  {
    id: "Leo",
    name: "Leo",
    nodes: [
      { x: -2, y: -1 }, // Regulus
      { x: -3, y: 1 },  // Sickle curve
      { x: -2, y: 2.5 },
      { x: -0.5, y: 2 },
      { x: 0, y: 0.5 },
      { x: 2, y: 0 },   // Back
      { x: 3, y: 1 },   // Tail (Denebola)
      { x: 2, y: -1.5 } // Hind leg
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [5, 7], [0, 7]]
  },
  {
    id: "Vir",
    name: "Virgo",
    nodes: [
      { x: 2, y: 3 },
      { x: 1, y: 1 },
      { x: 0, y: 0 },   // Spica
      { x: -1, y: 1 },
      { x: -2, y: 0 },
      { x: -3, y: 2 },
      { x: 0, y: -2 },
      { x: -1.5, y: -3 }
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7]]
  },
  {
    id: "Lib",
    name: "Libra",
    nodes: [
      { x: 0, y: 2 },   // Top point
      { x: -2, y: 0 },  // Left point
      { x: 2, y: -0.5 },// Right point
      { x: 0, y: -2 },  // Bottom point
      { x: -3, y: -2 }  // Extension
    ],
    edges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4]]
  },
  {
    id: "Sco",
    name: "Scorpius",
    nodes: [
      { x: 2, y: 3 },   // Claws
      { x: 1, y: 2 },
      { x: 3, y: 2 },
      { x: 0, y: 0 },   // Antares
      { x: -1, y: -1.5 },
      { x: -1.5, y: -3 },
      { x: -0.5, y: -4 }, // Stinger curve
      { x: 1, y: -3.5 },
      { x: 1.5, y: -2.5 } // Stinger tip
    ],
    edges: [[0, 1], [2, 1], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]]
  },
  {
    id: "Sgr",
    name: "Sagittarius",
    nodes: [
      { x: -2, y: 1 }, // Bow top
      { x: -1, y: 0 },
      { x: -2, y: -1 }, // Bow bottom
      { x: 0, y: 0 },   // Center
      { x: 2, y: 0.5 }, // Arrow tail
      { x: 1, y: -2 },  // Handle
      { x: 3, y: -2 }   // Base
    ],
    edges: [[0, 1], [2, 1], [1, 3], [3, 4], [3, 5], [5, 6], [4, 6]]
  },
  {
    id: "Cap",
    name: "Capricornus",
    nodes: [
      { x: -3, y: 2 },
      { x: -1, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 0 },
      { x: 0, y: -2 },
      { x: -2, y: -1 }
    ],
    edges: [[0, 1], [1, 5], [5, 4], [4, 3], [3, 2], [1, 3]]
  },
  {
    id: "Aqr",
    name: "Aquarius",
    nodes: [
      { x: -3, y: 1 },
      { x: -2, y: 2 },
      { x: -1, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 2 },
      { x: -2, y: -1 },
      { x: -1, y: 0 },
      { x: 0, y: -1 },
      { x: 1, y: 0 },
      { x: 2, y: -1 }
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [6, 7], [7, 8], [8, 9], [9, 10]]
  },
  {
    id: "Psc",
    name: "Pisces",
    nodes: [
      { x: -2, y: 3 },  // Top fish
      { x: -1, y: 2.5 },
      { x: 0, y: 3.5 },
      { x: -1, y: 1 },  // Cord
      { x: 0, y: -1 },  // Vertex
      { x: 2, y: -0.5 },// Cord to right
      { x: 3, y: 0 },   // Right fish
      { x: 4, y: -1 },
      { x: 3, y: -1.5 }
    ],
    edges: [[0, 1], [1, 2], [0, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 6]]
  },
  {
    id: "Ori",
    name: "Orion",
    nodes: [
      { x: -1, y: 3 }, // Betelgeuse
      { x: 1, y: 3 },  // Bellatrix
      { x: -0.5, y: 0 }, // Belt
      { x: 0, y: 0 },    // Belt
      { x: 0.5, y: 0 },  // Belt
      { x: -1, y: -3 },  // Saiph
      { x: 1, y: -3 }    // Rigel
    ],
    edges: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]]
  },
  {
    id: "UMa",
    name: "Ursa Major",
    nodes: [
      { x: -3, y: 2 },
      { x: -2, y: 1 },
      { x: -1, y: 1 },
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 2 },
      { x: 0, y: 2 }
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]
  },
  {
    id: "Cas",
    name: "Cassiopeia",
    nodes: [
      { x: -2, y: 1 },
      { x: -1, y: 0 },
      { x: 0, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 3 }
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
  },
  {
    id: "Cyg",
    name: "Cygnus",
    nodes: [
      { x: 0, y: 3 },    // Deneb (Tail)
      { x: 0, y: 1 },    // Sadr (Center)
      { x: 0, y: -3 },   // Albireo (Head)
      { x: -3, y: 2 },   // Left wing tip
      { x: -1.5, y: 1.5 }, // Left wing inner
      { x: 1.5, y: 1.5 },  // Right wing inner
      { x: 3, y: 2 }     // Right wing tip
    ],
    edges: [[0, 1], [1, 2], [1, 4], [4, 3], [1, 5], [5, 6]]
  },
  {
    id: "Lyr",
    name: "Lyra",
    nodes: [
      { x: 0, y: 3 },    // Vega
      { x: -1, y: 2 },
      { x: 1, y: 2 },
      { x: -1.5, y: 0 },
      { x: 1.5, y: 0 }
    ],
    edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]]
  },
  {
    id: "Peg",
    name: "Pegasus",
    nodes: [
      { x: -1, y: 1 },   // Top Left Square
      { x: 2, y: 1 },    // Top Right Square
      { x: 2, y: -2 },   // Bottom Right Square
      { x: -1, y: -2 },  // Bottom Left Square
      { x: -3, y: 2 },   // Neck
      { x: -4, y: 3 },   // Head
      { x: 3, y: 3 },    // Front leg
      { x: 4, y: 1 }     // Other front leg
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [1, 6], [1, 7]]
  },
  {
    id: "Dra",
    name: "Draco",
    nodes: [
      { x: -2, y: 3 },   // Head
      { x: -3, y: 2 },
      { x: -2, y: 1 },
      { x: -1, y: 2 },
      { x: 0, y: 2 },    // Body start
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
      { x: 1, y: -2 },
      { x: 3, y: -2 }    // Tail tip
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]]
  },
  {
    id: "Phe",
    name: "Phoenix",
    nodes: [
      { x: 0, y: 3 },    // Head
      { x: 0, y: 1 },    // Body
      { x: 0, y: -2 },   // Tail
      { x: -2, y: 2 },   // Left Wing
      { x: -3, y: 3 },   // Left Wing Tip
      { x: 2, y: 2 },    // Right Wing
      { x: 3, y: 3 }     // Right Wing Tip
    ],
    edges: [[0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6]]
  }
];

export const subjects = [
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    short: "DSA",
    tone: "blue",
    description:
      "Explore tree structures, hashing, and algorithm behavior through visual walkthroughs.",
    items: ["avl", "hashing"],
  },
  {
    id: "networks",
    title: "Computer Networks",
    short: "CN",
    tone: "teal",
    description:
      "Explore network addressing and subnet calculations interactively.",
    items: ["subnetting"],
  },
  {
    id: "utilities",
    title: "Utilities",
    short: "Utilities",
    tone: "violet",
    description:
      "Make a clean monthly or full-year calendar ready for your wall.",
    items: ["calendar"],
  },
];

export const practicals = [
  {
    id: "avl",
    title: "AVL Tree Rotations",
    subject: "dsa",
    category: "DSA",
    description:
      "Watch LL, RR, LR, and RL rotations step by step as an insertion restores balance.",
    keywords: ["avl", "tree", "rotation", "balance", "bst", "data structure"],
    path: "/visualizations/avl",
    featured: true,
    added: "Original practical",
  },
  {
    id: "hashing",
    title: "Hashing, Collisions & Rehashing",
    subject: "dsa",
    category: "DSA",
    description:
      "Compare hash functions, trace collision probing strategies, and step through dynamic rehashing.",
    keywords: [
      "hash",
      "hashing",
      "division",
      "multiplication",
      "mid-square",
      "folding",
      "polynomial",
      "collision",
      "chaining",
      "linear probing",
      "quadratic probing",
      "double hashing",
      "rehash",
      "load factor",
    ],
    path: "/visualizations/hashing",
    featured: true,
  },
  {
    id: "subnetting",
    title: "IPv4 Subnetting",
    subject: "networks",
    category: "Network fundamentals",
    description:
      "Change a CIDR prefix and explore address ranges, masks, borrowed bits, and usable hosts.",
    keywords: ["ip", "ipv4", "cidr", "subnet", "mask", "network"],
    path: "/visualizations/subnetting",
    featured: true,
    added: "Original practical",
  },
  {
    id: "calendar",
    title: "Printable Calendar",
    subject: "utilities",
    category: "Calendar Utilities",
    description:
      "Generate a month or year calendar and print it or save it as a PDF.",
    keywords: ["calendar", "date", "year", "month", "print"],
    path: "/calendar",
    featured: true,
  },
];

const SUBJECT_BADGE_CLASSES = {
  blue: "bg-[#edf2ff] text-[#4266bc]",
  teal: "bg-[#edf6f4] text-[#428474]",
  violet: "bg-[#f5f1ff] text-[#7962ba]",
};

export const subjectFor = (id) => subjects.find((subject) => subject.id === id);

export const practicalFor = (id) =>
  practicals.find((practical) => practical.id === id);

export const subjectBadgeClassFor = (tone) =>
  SUBJECT_BADGE_CLASSES[tone] ?? SUBJECT_BADGE_CLASSES.blue;

export const subjectPracticalCount = (subject) => subject.items.length;

export const subjectItems = (subject) =>
  subject.items.map((id) => practicalFor(id)).filter(Boolean);

export const subjects = [
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    short: "DSA",
    icon: "⌘",
    description:
      "Explore tree structures and algorithm behavior through visual walkthroughs.",
    groups: [{ name: "Trees", items: ["avl"] }],
  },
  {
    id: "networks",
    title: "Computer Networks",
    short: "Networks",
    icon: "◎",
    description:
      "Explore network addressing and subnet calculations interactively.",
    groups: [{ name: "Network fundamentals", items: ["subnetting"] }],
  },
];

export const practicals = [
  {
    id: "avl",
    title: "AVL Tree Rotations",
    subject: "dsa",
    category: "Trees",
    description:
      "Watch LL, RR, LR, and RL rotations step by step as an insertion restores balance.",
    keywords: ["avl", "tree", "rotation", "balance", "bst", "data structure"],
    path: "/visualizations/avl",
    legacy: "/legacy/dsa/index.html",
    featured: true,
    added: "Original practical",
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
    legacy: "/legacy/subnetting/index.html",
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

export const subjectFor = (id) => subjects.find((subject) => subject.id === id);
export const practicalFor = (id) =>
  practicals.find((practical) => practical.id === id);

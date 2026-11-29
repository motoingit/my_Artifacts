import { useRef, useState } from "react";
import HashFunctionsView from "./hashing/HashFunctionsView.jsx";
import CollisionsView from "./hashing/CollisionsView.jsx";
import RehashingView from "./hashing/RehashingView.jsx";

const TABS = [
  {
    id: "functions",
    label: "1. Hash Functions",
    subtitle: "Compare Division, Multiplication, Mid-Square, Folding & Polynomial",
  },
  {
    id: "collisions",
    label: "2. Collisions & Probing",
    subtitle: "Chaining, Linear, Quadratic & Double Hashing with probe trace",
  },
  {
    id: "rehashing",
    label: "3. Rehashing",
    subtitle: "Load factor threshold & step-by-step table expansion",
  },
];

export default function HashingPractical() {
  const [activeTab, setActiveTab] = useState("functions");
  const tabRefs = useRef([]);

  const selectTabByIndex = (index) => {
    const tab = TABS[index];
    if (!tab) return;
    setActiveTab(tab.id);
    tabRefs.current[index]?.focus();
  };

  return (
    <div className="p-4 sm:p-6 md:p-7 max-w-[1060px] mx-auto text-ink">
      <div
        role="tablist"
        aria-label="Hashing concepts"
        className="flex flex-nowrap overflow-x-auto gap-2 mb-5 pb-1 border-b border-line"
      >
        {TABS.map((tab, idx) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`hashing-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  selectTabByIndex((idx + 1) % TABS.length);
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  selectTabByIndex((idx - 1 + TABS.length) % TABS.length);
                }
              }}
              className={`relative shrink-0 px-3.5 py-2 rounded-t-lg text-xs font-bold transition-colors ${selected
                  ? "bg-[#eef3ff] text-[#254ec4] after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-brand"
                  : "text-[#65717e] hover:text-ink hover:bg-surface"
                }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-labelledby={`hashing-tab-${activeTab}`}
      >
        {activeTab === "functions" && <HashFunctionsView />}
        {activeTab === "collisions" && <CollisionsView />}
        {activeTab === "rehashing" && <RehashingView />}
      </div>
    </div>
  );
}


import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  buildRehashPlan,
  createEmptyTable,
  extractKeysFromTable,
  nextPrime,
  simulateInsert,
} from "./hashEngine.js";

const DEMO_KEYS = [12, 7, 17, 22, 31, 43, 55, 68, 82, 91];

function MiniTable({ title, size, slots, strategy, highlightSlot, accent }) {
  return (
    <div className="bg-white border border-line rounded-xl p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-[family-name:var(--font-display)] font-bold text-xs sm:text-sm m-0">
          {title}
        </h4>
        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-surface border border-line text-[#475668]">
          m = {size}
        </span>
      </div>

      {strategy === "chaining" ? (
        <div className="space-y-1.5">
          {slots.map((bucket, slot) => {
            const isActive = highlightSlot === slot;
            return (
              <div
                key={slot}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border text-xs ${isActive
                    ? accent === "new"
                      ? "bg-[#dcf5e3] border-[#16a34a]"
                      : "bg-[#eef3ff] border-brand"
                    : "bg-surface border-line/80"
                  }`}
              >
                <span className="font-mono text-[11px] font-bold text-[#6b7684] w-6">
                  [{slot}]
                </span>
                {bucket.length ? (
                  <div className="flex flex-wrap gap-1">
                    {bucket.map((entry) => (
                      <span
                        key={entry.raw}
                        className="px-1.5 py-0.5 rounded bg-white border border-[#cbd5e1] font-mono text-[11px] font-bold text-ink"
                      >
                        {entry.raw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="font-mono text-[11px] text-[#aab2bc]">
                    empty
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
          {slots.map((cell, slot) => {
            const isActive = highlightSlot === slot;
            const occupied = cell?.status === "occupied";
            return (
              <div
                key={slot}
                className={`rounded-lg border p-2 min-h-[52px] flex flex-col justify-between transition-colors ${isActive
                    ? accent === "new"
                      ? "bg-[#dcf5e3] border-[#16a34a]"
                      : "bg-[#eef3ff] border-brand"
                    : occupied
                      ? "bg-white border-[#cbd5e1]"
                      : "bg-surface border-line/80"
                  }`}
              >
                <span className="font-mono text-[9px] text-[#8b96a2]">
                  [{slot}]
                </span>
                <span className="font-mono text-xs font-bold text-ink truncate">
                  {occupied ? cell.raw : "·"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function RehashingView() {
  const [strategy, setStrategy] = useState("linear");
  const [tableSize, setTableSize] = useState(5);
  const [threshold, setThreshold] = useState(0.7);
  const [slots, setSlots] = useState(() => createEmptyTable(5, "linear"));
  const [keyInput, setKeyInput] = useState("12");
  const [demoCursor, setDemoCursor] = useState(0);
  const [rehashPlan, setRehashPlan] = useState(null);
  const [rehashStep, setRehashStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const activeEntries = useMemo(
    () => extractKeysFromTable(slots, strategy),
    [slots, strategy],
  );
  const loadFactor = activeEntries.length / tableSize;

  const commitRehash = (plan) => {
    const finalStep = plan.steps[plan.steps.length - 1];
    setSlots(finalStep.newSlots);
    setTableSize(plan.newSize);
    setRehashPlan(null);
    setRehashStep(0);
    setPlaying(false);
  };

  useEffect(() => {
    if (!playing || !rehashPlan) return;
    const id = window.setInterval(() => {
      setRehashStep((prev) => {
        if (prev >= rehashPlan.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, rehashPlan]);

  const resetAll = (nextStrategy = strategy) => {
    setPlaying(false);
    setRehashPlan(null);
    setRehashStep(0);
    setTableSize(5);
    setSlots(createEmptyTable(5, nextStrategy));
    setDemoCursor(0);
    setKeyInput(String(DEMO_KEYS[0]));
  };

  const insertKey = (rawVal) => {
    if (rehashPlan) return;
    const res = simulateInsert(slots, rawVal, tableSize, strategy, "division");
    if (!res) return;

    const updatedEntries = extractKeysFromTable(res.nextSlots, strategy);
    const nextAlpha = updatedEntries.length / tableSize;

    setSlots(res.nextSlots);

    if (nextAlpha > threshold || res.status === "full") {
      const plan = buildRehashPlan(
        res.nextSlots,
        tableSize,
        strategy,
        "division",
      );
      setRehashPlan(plan);
      setRehashStep(0);
      setPlaying(false);
    }
  };

  const insertNextDemo = () => {
    const val = String(DEMO_KEYS[demoCursor % DEMO_KEYS.length]);
    setDemoCursor((c) => c + 1);
    setKeyInput(String(DEMO_KEYS[(demoCursor + 1) % DEMO_KEYS.length]));
    insertKey(val);
  };

  const triggerManualRehash = () => {
    if (rehashPlan || activeEntries.length === 0) return;
    const plan = buildRehashPlan(slots, tableSize, strategy, "division");
    setRehashPlan(plan);
    setRehashStep(0);
  };

  const currentPlanStep = rehashPlan ? rehashPlan.steps[rehashStep] : null;
  const thresholdPercent = Math.min(100, Math.round(threshold * 100));
  const fillPercent = Math.min(100, Math.round(loadFactor * 100));

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="bg-surface border border-line rounded-xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1 flex-1 min-w-[140px]">
            <label
              htmlFor="reh-key"
              className="block text-xs font-semibold text-[#475668]"
            >
              Key to insert
            </label>
            <input
              id="reh-key"
              type="text"
              value={keyInput}
              disabled={Boolean(rehashPlan)}
              onChange={(event) => setKeyInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") insertKey(keyInput);
              }}
              className="w-full h-9 px-3 rounded-lg border border-[#d6dde6] bg-white text-sm font-mono text-ink disabled:opacity-50"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="reh-strategy"
              className="block text-xs font-semibold text-[#475668]"
            >
              Collision mode
            </label>
            <select
              id="reh-strategy"
              value={strategy}
              disabled={Boolean(rehashPlan)}
              onChange={(event) => {
                const next = event.target.value;
                setStrategy(next);
                resetAll(next);
              }}
              className="h-9 px-2.5 rounded-lg border border-[#d6dde6] bg-white text-xs font-semibold text-ink cursor-pointer disabled:opacity-50"
            >
              <option value="linear">Linear Probing</option>
              <option value="chaining">Separate Chaining</option>
            </select>
          </div>

          <div className="space-y-1 min-w-[165px]">
            <div className="flex justify-between text-xs font-semibold text-[#475668]">
              <label htmlFor="reh-threshold">Threshold α</label>
              <span className="font-mono tabular-nums">
                {threshold.toFixed(2)}
              </span>
            </div>
            <input
              id="reh-threshold"
              type="range"
              min="0.5"
              max="0.85"
              step="0.05"
              value={threshold}
              disabled={Boolean(rehashPlan)}
              onChange={(event) => setThreshold(Number(event.target.value))}
              className="w-full accent-brand cursor-pointer disabled:opacity-50"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={Boolean(rehashPlan)}
              onClick={() => insertKey(keyInput)}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-brand hover:bg-brand-dark disabled:opacity-45 text-white text-xs font-bold transition-colors"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>Insert</span>
            </button>
            <button
              type="button"
              disabled={Boolean(rehashPlan)}
              onClick={insertNextDemo}
              className="h-9 px-3 rounded-lg border border-brand/35 bg-[#eef3ff] hover:bg-[#dfe9ff] disabled:opacity-45 text-[#254ec4] text-xs font-bold transition-colors"
            >
              Insert next ({DEMO_KEYS[demoCursor % DEMO_KEYS.length]})
            </button>
          </div>
        </div>

        {/* Load factor gauge */}
        <div className="pt-2 border-t border-line/80 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#475668] font-medium">
              Load factor α = {activeEntries.length} / {tableSize} ={" "}
              <strong className="font-mono tabular-nums">
                {loadFactor.toFixed(2)}
              </strong>{" "}
              (triggers rehash above {threshold.toFixed(2)} → next prime{" "}
              {nextPrime(tableSize * 2)})
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={Boolean(rehashPlan) || activeEntries.length === 0}
                onClick={triggerManualRehash}
                className="px-2.5 py-1 rounded-md border border-line bg-white hover:border-brand disabled:opacity-45 text-[11px] font-semibold text-ink"
              >
                Rehash now
              </button>
              <button
                type="button"
                onClick={() => resetAll(strategy)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-line bg-white hover:border-[#b9c6db] text-[11px] font-semibold text-[#65717e]"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="relative h-3 rounded-full bg-white border border-line overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${loadFactor > threshold
                  ? "bg-[#dc2626]"
                  : loadFactor >= threshold * 0.8
                    ? "bg-[#d97706]"
                    : "bg-[#16a34a]"
                }`}
              style={{ width: `${fillPercent}%` }}
            />
            <div
              aria-hidden="true"
              title={`Rehash threshold ${threshold.toFixed(2)}`}
              className="absolute top-0 bottom-0 w-0.5 bg-[#1d2a39]"
              style={{ left: `${thresholdPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active view: either live single table OR side-by-side rehash walkthrough */}
      {rehashPlan && currentPlanStep ? (
        <section className="border-2 border-brand/40 bg-[#f8faff] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-brand">
                REHASHING IN PROGRESS · {rehashPlan.oldSize} →{" "}
                {rehashPlan.newSize} SLOTS
              </span>
              <p
                aria-live="polite"
                className="text-xs sm:text-sm font-medium text-ink mt-1 mb-0"
              >
                {currentPlanStep.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={() => commitRehash(rehashPlan)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-bold transition-colors shrink-0"
            >
              <span>Apply new table</span>
              <Check className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          {currentPlanStep.activeEntry && (
            <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg bg-white border border-brand/25 text-xs font-mono">
              <span className="font-bold text-ink">
                Moving key {currentPlanStep.activeEntry.raw}:
              </span>
              <span className="px-2 py-0.5 rounded bg-[#eef3ff] text-[#254ec4]">
                old slot {currentPlanStep.activeEntry.oldSlot} (mod{" "}
                {rehashPlan.oldSize})
              </span>
              <ArrowRight className="size-3.5 text-[#6b7684]" aria-hidden="true" />
              <span className="px-2 py-0.5 rounded bg-[#dcf5e3] text-[#15803d] font-bold">
                new slot {currentPlanStep.activeEntry.newSlot} (mod{" "}
                {rehashPlan.newSize})
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MiniTable
              title="Old Table (source)"
              size={rehashPlan.oldSize}
              slots={currentPlanStep.oldSlots}
              strategy={strategy}
              highlightSlot={currentPlanStep.activeEntry?.oldSlot}
              accent="old"
            />
            <MiniTable
              title={`New Table (${currentPlanStep.migratedCount} / ${rehashPlan.entries.length} moved)`}
              size={rehashPlan.newSize}
              slots={currentPlanStep.newSlots}
              strategy={strategy}
              highlightSlot={currentPlanStep.activeEntry?.newSlot}
              accent="new"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line">
            <button
              type="button"
              disabled={rehashStep === 0}
              onClick={() => {
                setPlaying(false);
                setRehashStep((s) => Math.max(0, s - 1));
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-white hover:border-brand disabled:opacity-45 text-xs font-medium"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (playing) {
                  setPlaying(false);
                  return;
                }
                if (rehashStep >= rehashPlan.steps.length - 1) setRehashStep(0);
                setPlaying(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-white hover:border-brand text-xs font-medium"
            >
              {playing ? (
                <Pause className="size-3.5" aria-hidden="true" />
              ) : (
                <Play className="size-3.5" aria-hidden="true" />
              )}
              <span>{playing ? "Pause" : "Play"}</span>
            </button>
            <button
              type="button"
              disabled={rehashStep >= rehashPlan.steps.length - 1}
              onClick={() => {
                setPlaying(false);
                setRehashStep((s) =>
                  Math.min(rehashPlan.steps.length - 1, s + 1),
                );
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-white hover:border-brand disabled:opacity-45 text-xs font-medium"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </button>
            <input
              type="range"
              min="0"
              max={rehashPlan.steps.length - 1}
              value={rehashStep}
              onChange={(event) => {
                setPlaying(false);
                setRehashStep(Number(event.target.value));
              }}
              aria-label="Rehash step"
              className="flex-1 min-w-[110px] accent-brand"
            />
            <span className="text-xs text-[#6b7280] tabular-nums">
              Step {rehashStep + 1} / {rehashPlan.steps.length}
            </span>
          </div>
        </section>
      ) : (
        <MiniTable
          title={`Current Hash Table (${activeEntries.length} item${activeEntries.length === 1 ? "" : "s"})`}
          size={tableSize}
          slots={slots}
          strategy={strategy}
          highlightSlot={null}
          accent="old"
        />
      )}
    </div>
  );
}


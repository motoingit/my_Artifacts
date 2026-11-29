import { ArrowRight, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  COLLISION_STRATEGIES,
  HASH_FUNCTIONS,
  createEmptyTable,
  normalizeKey,
  secondaryHash,
  simulateDelete,
  simulateInsert,
  simulateSearch,
} from "./hashEngine.js";

const TABLE_SIZES = [7, 11, 13];
const DEMO_SEQUENCE = ["12", "23", "34", "45", "1", "24", "56"];

const TRACE_BADGE = {
  placed: "bg-[#dcf5e3] text-[#15803d] border-[#86efac]",
  "collision-chained": "bg-[#fef0c7] text-[#b45309] border-[#fcd34d]",
  collision: "bg-[#fde2e2] text-[#b91c1c] border-[#fca5a5]",
  "reused-tombstone": "bg-[#dbe7ff] text-[#1d4ed8] border-[#93c5fd]",
  tombstone: "bg-[#f1f5f9] text-[#475569] border-[#cbd5e1]",
  found: "bg-[#dcf5e3] text-[#15803d] border-[#86efac]",
  "not-found": "bg-[#fde2e2] text-[#b91c1c] border-[#fca5a5]",
  deleted: "bg-[#fef0c7] text-[#b45309] border-[#fcd34d]",
  duplicate: "bg-[#dbe7ff] text-[#1d4ed8] border-[#93c5fd]",
};

export default function CollisionsView() {
  const [strategy, setStrategy] = useState("linear");
  const [tableSize, setTableSize] = useState(11);
  const [hashFnId, setHashFnId] = useState("division");
  const [slots, setSlots] = useState(() => createEmptyTable(11, "linear"));
  const [keyInput, setKeyInput] = useState("23");
  const [lastTrace, setLastTrace] = useState([]);
  const [statusMessage, setStatusMessage] = useState(
    "Insert keys or load the collision demo to watch how collisions are resolved.",
  );
  const [totalCollisions, setTotalCollisions] = useState(0);
  const [totalProbes, setTotalProbes] = useState(0);
  const [insertCount, setInsertCount] = useState(0);

  const strategyMeta =
    COLLISION_STRATEGIES.find((s) => s.id === strategy) ||
    COLLISION_STRATEGIES[0];

  const resetTable = (nextStrategy = strategy, nextSize = tableSize) => {
    setSlots(createEmptyTable(nextSize, nextStrategy));
    setLastTrace([]);
    setTotalCollisions(0);
    setTotalProbes(0);
    setInsertCount(0);
    setStatusMessage("Table cleared.");
  };

  const handleStrategyChange = (next) => {
    setStrategy(next);
    resetTable(next, tableSize);
  };

  const handleSizeChange = (nextSize) => {
    setTableSize(nextSize);
    resetTable(strategy, nextSize);
  };

  const runInsert = (value = keyInput) => {
    const res = simulateInsert(slots, value, tableSize, strategy, hashFnId);
    if (!res) return;

    setSlots(res.nextSlots);
    setLastTrace(res.trace);
    if (res.status === "inserted") {
      setTotalCollisions((c) => c + res.collisions);
      setTotalProbes((p) => p + res.probes);
      setInsertCount((n) => n + 1);
      setStatusMessage(
        `Inserted "${value.trim()}" at slot ${res.placedSlot} (${res.probes} probe${res.probes === 1 ? "" : "s"}, ${res.collisions} collision${res.collisions === 1 ? "" : "s"}).`,
      );
    } else if (res.status === "duplicate") {
      setStatusMessage(`Key "${value.trim()}" is already in the table at slot ${res.placedSlot}.`);
    } else {
      setStatusMessage(
        `Could not place "${value.trim()}": probe sequence failed or table is full! Try rehashing or using chaining.`,
      );
    }
  };

  const runSearch = () => {
    const res = simulateSearch(slots, keyInput, tableSize, strategy, hashFnId);
    if (!res) return;
    setLastTrace(res.trace);
    setStatusMessage(
      res.found
        ? `Found "${keyInput.trim()}" at slot ${res.foundSlot}.`
        : `"${keyInput.trim()}" was not found.`,
    );
  };

  const runDelete = () => {
    const res = simulateDelete(slots, keyInput, tableSize, strategy, hashFnId);
    if (!res) return;
    setSlots(res.nextSlots);
    setLastTrace(res.trace);
    setStatusMessage(
      res.deleted
        ? `Deleted "${keyInput.trim()}"${strategy !== "chaining" ? " (marked with tombstone)." : "."}`
        : `"${keyInput.trim()}" was not found.`,
    );
  };

  const loadDemo = () => {
    let working = createEmptyTable(tableSize, strategy);
    let colls = 0;
    let probes = 0;
    let inserted = 0;
    let finalTrace = [];

    DEMO_SEQUENCE.forEach((val) => {
      const res = simulateInsert(working, val, tableSize, strategy, hashFnId);
      if (res && res.status === "inserted") {
        working = res.nextSlots;
        colls += res.collisions;
        probes += res.probes;
        inserted += 1;
        finalTrace = res.trace;
      }
    });

    setSlots(working);
    setTotalCollisions(colls);
    setTotalProbes(probes);
    setInsertCount(inserted);
    setLastTrace(finalTrace);
    setStatusMessage(
      `Loaded colliding keys [${DEMO_SEQUENCE.join(", ")}] — ${colls} total collisions observed. Trace shows the final insertion (${DEMO_SEQUENCE[DEMO_SEQUENCE.length - 1]}).`,
    );
  };

  const itemCount = useMemo(() => {
    if (strategy === "chaining") {
      return slots.reduce((sum, bucket) => sum + bucket.length, 0);
    }
    return slots.filter((cell) => cell?.status === "occupied").length;
  }, [slots, strategy]);

  const highlightedBySlot = useMemo(() => {
    const map = {};
    lastTrace.forEach((step) => {
      map[step.slot] = step;
    });
    return map;
  }, [lastTrace]);

  const loadFactor = itemCount / tableSize;
  const avgProbes = insertCount ? (totalProbes / insertCount).toFixed(2) : "—";
  const normalizedHintKey = strategy === "double" ? normalizeKey(keyInput) : null;
  const doubleHashHint = normalizedHintKey
    ? secondaryHash(normalizedHintKey.numeric, tableSize)
    : null;

  return (
    <div className="space-y-5">
      {/* Strategy selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {COLLISION_STRATEGIES.map((item) => {
          const active = item.id === strategy;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleStrategyChange(item.id)}
              aria-pressed={active}
              className={`text-left p-3 rounded-xl border transition-all ${
                active
                  ? "bg-[#eef3ff] border-brand ring-1 ring-brand/25"
                  : "bg-white border-line hover:border-[#b9c6db]"
              }`}
            >
              <div
                className={`text-xs font-bold ${active ? "text-[#254ec4]" : "text-ink"}`}
              >
                {item.name}
              </div>
              <code className="block text-[10px] font-mono text-[#6b7684] mt-1">
                {item.formula}
              </code>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="bg-surface border border-line rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[160px] space-y-1">
            <label
              htmlFor="col-key-input"
              className="block text-xs font-semibold text-[#475668]"
            >
              Key (number or text)
            </label>
            <input
              id="col-key-input"
              type="text"
              value={keyInput}
              onChange={(event) => setKeyInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") runInsert();
              }}
              className="w-full h-9 px-3 rounded-lg border border-[#d6dde6] bg-white text-sm font-mono text-ink"
              placeholder="e.g. 23"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="col-hash-fn"
              className="block text-xs font-semibold text-[#475668]"
            >
              Base hash
            </label>
            <select
              id="col-hash-fn"
              value={hashFnId}
              onChange={(event) => {
                setHashFnId(event.target.value);
                resetTable(strategy, tableSize);
              }}
              className="h-9 px-2.5 rounded-lg border border-[#d6dde6] bg-white text-xs font-semibold text-ink cursor-pointer"
            >
              {HASH_FUNCTIONS.slice(0, 2).map((fn) => (
                <option key={fn.id} value={fn.id}>
                  {fn.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="col-size"
              className="block text-xs font-semibold text-[#475668]"
            >
              Slots (m)
            </label>
            <select
              id="col-size"
              value={tableSize}
              onChange={(event) => handleSizeChange(Number(event.target.value))}
              className="h-9 px-2.5 rounded-lg border border-[#d6dde6] bg-white text-xs font-semibold text-ink cursor-pointer"
            >
              {TABLE_SIZES.map((size) => (
                <option key={size} value={size}>
                  m = {size}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runInsert()}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-bold transition-colors"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>Insert</span>
            </button>
            <button
              type="button"
              onClick={runSearch}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-line bg-white hover:border-brand text-xs font-semibold text-ink transition-colors"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={runDelete}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-line bg-white hover:border-[#dc2626] text-xs font-semibold text-[#b91c1c] transition-colors"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/80 text-xs">
          <div className="text-[#6b7684]">
            {strategyMeta.summary}
            {doubleHashHint && normalizedHintKey && (
              <span className="ml-2 font-mono text-[#254ec4]">
                h₂({normalizedHintKey.numeric}) = {doubleHashHint.R} − (
                {normalizedHintKey.numeric} mod {doubleHashHint.R}) ={" "}
                {doubleHashHint.step}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={loadDemo}
              className="px-2.5 py-1 rounded-md border border-brand/30 bg-[#eef3ff] text-[#254ec4] text-[11px] font-bold hover:bg-[#dfe9ff]"
            >
              Load collision demo
            </button>
            <button
              type="button"
              onClick={() => resetTable()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-line bg-white text-[#65717e] text-[11px] font-semibold hover:border-[#b9c6db]"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white border border-line rounded-lg px-3.5 py-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#8b96a2]">
            Items / Slots
          </div>
          <div className="font-mono text-base font-bold text-ink tabular-nums">
            {itemCount} / {tableSize}
          </div>
        </div>
        <div className="bg-white border border-line rounded-lg px-3.5 py-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#8b96a2]">
            Load Factor (α)
          </div>
          <div className="font-mono text-base font-bold text-ink tabular-nums">
            {loadFactor.toFixed(2)}
          </div>
        </div>
        <div className="bg-white border border-line rounded-lg px-3.5 py-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#8b96a2]">
            Total Collisions
          </div>
          <div className="font-mono text-base font-bold text-[#b45309] tabular-nums">
            {totalCollisions}
          </div>
        </div>
        <div className="bg-white border border-line rounded-lg px-3.5 py-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#8b96a2]">
            Avg Probes / Insert
          </div>
          <div className="font-mono text-base font-bold text-ink tabular-nums">
            {avgProbes}
          </div>
        </div>
      </div>

      {/* Table visualization + trace */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,1fr)] gap-4 items-start">
        <div className="bg-white border border-line rounded-xl p-4">
          <div className="text-xs font-bold text-ink mb-3">
            Hash Table ({strategyMeta.name})
          </div>

          {strategy === "chaining" ? (
            <div className="space-y-2">
              {slots.map((bucket, slot) => {
                const traceHit = highlightedBySlot[slot];
                return (
                  <div
                    key={slot}
                    className={`flex items-center gap-2.5 p-2 rounded-lg border transition-colors ${
                      traceHit
                        ? "border-brand bg-[#f5f8ff]"
                        : "border-line/80 bg-surface"
                    }`}
                  >
                    <span className="w-8 h-7 rounded bg-white border border-line grid place-items-center font-mono text-xs font-bold text-[#475668] shrink-0">
                      {slot}
                    </span>
                    <ArrowRight
                      className="size-3.5 text-[#9aa3ad] shrink-0"
                      aria-hidden="true"
                    />
                    {bucket.length === 0 ? (
                      <span className="text-xs font-mono text-[#aab2bc]">
                        null
                      </span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {bucket.map((entry, idx) => (
                          <div
                            key={entry.raw}
                            className="inline-flex items-center gap-1.5"
                          >
                            <span className="px-2.5 py-1 rounded-md bg-white border border-[#c7d3ea] font-mono text-xs font-bold text-ink shadow-2xs">
                              {entry.raw}
                            </span>
                            {idx < bucket.length - 1 && (
                              <ArrowRight
                                className="size-3 text-[#9aa3ad] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {slots.map((cell, slot) => {
                const traceHit = highlightedBySlot[slot];
                const isOccupied = cell?.status === "occupied";
                const isDeleted = cell?.status === "deleted";
                const outcome = traceHit?.outcome;

                let slotRing = "border-line bg-surface";
                if (outcome === "placed" || outcome === "found" || outcome === "reused-tombstone") {
                  slotRing = "border-[#16a34a] bg-[#dcf5e3]";
                } else if (outcome === "collision") {
                  slotRing = "border-[#dc2626] bg-[#fde2e2]";
                } else if (outcome === "deleted" || outcome === "tombstone") {
                  slotRing = "border-[#d97706] bg-[#fef0c7]";
                } else if (isOccupied) {
                  slotRing = "border-[#cbd5e1] bg-white";
                }

                return (
                  <div
                    key={slot}
                    className={`rounded-lg border p-2.5 min-h-[70px] flex flex-col justify-between transition-colors ${slotRing}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-bold text-[#6b7684]">
                        slot {slot}
                      </span>
                      {traceHit && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/90 text-[#254ec4]">
                          #{traceHit.attempt}
                        </span>
                      )}
                    </div>

                    <div className="font-mono text-sm font-bold text-ink mt-1 truncate">
                      {isOccupied ? (
                        cell.raw
                      ) : isDeleted ? (
                        <span className="text-[10px] uppercase tracking-wider text-[#b45309]">
                          Tombstone
                        </span>
                      ) : (
                        <span className="text-xs font-normal text-[#aab2bc]">
                          empty
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Probe trace panel */}
        <aside className="bg-surface border border-line rounded-xl p-4 space-y-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8b96a2]">
              OPERATION TRACE
            </div>
            <p
              aria-live="polite"
              className="text-xs font-medium text-ink mt-1 mb-0 leading-relaxed"
            >
              {statusMessage}
            </p>
          </div>

          {lastTrace.length > 0 && (
            <ol className="list-none p-0 m-0 space-y-1.5">
              {lastTrace.map((step, idx) => (
                <li
                  key={idx}
                  className={`text-[11px] px-2.5 py-2 rounded-lg border font-mono leading-snug ${
                    TRACE_BADGE[step.outcome] || "bg-white border-line text-ink"
                  }`}
                >
                  {step.note}
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </div>
  );
}

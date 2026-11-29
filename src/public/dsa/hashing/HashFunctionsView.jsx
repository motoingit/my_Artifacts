import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import {
  HASH_FUNCTIONS,
  computeHashDetails,
  isPrime,
} from "./hashEngine.js";

const SAMPLE_KEYS = ["42", "105", "1993", "cat", "act"];
const TABLE_SIZES = [7, 10, 11, 13, 16];
const CLUSTER_DEMO = [10, 20, 30, 40, 50, 60];

export default function HashFunctionsView() {
  const [rawKey, setRawKey] = useState("105");
  const [tableSize, setTableSize] = useState(11);
  const [activeFn, setActiveFn] = useState("division");

  const activeMeta =
    HASH_FUNCTIONS.find((fn) => fn.id === activeFn) || HASH_FUNCTIONS[0];

  const allResults = useMemo(
    () =>
      HASH_FUNCTIONS.map((fn) => ({
        ...fn,
        result: computeHashDetails(rawKey, tableSize, fn.id),
      })),
    [rawKey, tableSize],
  );

  const activeResult =
    allResults.find((item) => item.id === activeFn)?.result ?? null;

  const clusterBuckets = useMemo(() => {
    const counts = Array.from({ length: tableSize }, () => []);
    CLUSTER_DEMO.forEach((k) => {
      const res = computeHashDetails(String(k), tableSize, activeFn);
      if (res) counts[res.index].push(k);
    });
    return counts;
  }, [tableSize, activeFn]);

  return (
    <div className="space-y-5">
      {/* Controls bar */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-3.5 items-end bg-surface border border-line rounded-xl p-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="hf-key-input"
              className="text-xs font-semibold text-[#475668]"
            >
              Key to hash (number or word)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_KEYS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setRawKey(sample)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-mono border transition-colors ${rawKey === sample
                      ? "bg-[#eef3ff] border-brand text-brand font-bold"
                      : "bg-white border-line text-[#65717e] hover:border-[#b9c6db]"
                    }`}
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
          <input
            id="hf-key-input"
            type="text"
            value={rawKey}
            onChange={(event) => setRawKey(event.target.value)}
            placeholder="Enter an integer (e.g. 105) or word (e.g. cat)"
            className="w-full h-9 px-3 rounded-lg border border-[#d6dde6] bg-white text-sm font-mono text-ink"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="hf-table-size"
            className="text-xs font-semibold text-[#475668]"
          >
            Table size (m)
          </label>
          <select
            id="hf-table-size"
            value={tableSize}
            onChange={(event) => setTableSize(Number(event.target.value))}
            className="h-9 px-2.5 rounded-lg border border-[#d6dde6] bg-white text-xs font-semibold text-ink cursor-pointer"
          >
            {TABLE_SIZES.map((size) => (
              <option key={size} value={size}>
                m = {size} {isPrime(size) ? "(prime)" : "(composite)"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Function selector cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {allResults.map((fn) => {
          const isSelected = fn.id === activeFn;
          return (
            <button
              key={fn.id}
              type="button"
              onClick={() => setActiveFn(fn.id)}
              aria-pressed={isSelected}
              className={`text-left p-3 rounded-xl border transition-all flex flex-col gap-1.5 ${isSelected
                  ? "bg-[#eef3ff] border-brand ring-1 ring-brand/25"
                  : "bg-white border-line hover:border-[#b9c6db]"
                }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold ${isSelected ? "text-[#254ec4]" : "text-ink"
                    }`}
                >
                  {fn.name}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-2 py-0.5 rounded-md tabular-nums ${isSelected
                      ? "bg-brand text-white"
                      : "bg-surface text-[#475668]"
                    }`}
                >
                  <ArrowRight className="size-3" aria-hidden="true" />
                  <span>{fn.result ? fn.result.index : "—"}</span>
                </span>
              </div>
              <code className="text-[10px] text-[#6b7684] font-mono leading-snug">
                {fn.formula}
              </code>
            </button>
          );
        })}
      </div>

      {/* Selected function breakdown + bucket strip */}
      <section className="border border-line rounded-xl bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#8b96a2]">
              SELECTED FUNCTION · {activeMeta.formula}
            </div>
            <h3 className="font-[family-name:var(--font-display)] font-bold text-base sm:text-lg m-0 mt-1">
              {activeMeta.name} Method
            </h3>
            <p className="text-xs text-[#6b7684] mt-1 mb-0">
              {activeMeta.summary}
            </p>
          </div>
          {activeResult && (
            <div className="px-3.5 py-2 rounded-lg bg-[#eef3ff] border border-brand/25 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#4969bd]">
                Mapped Bucket
              </div>
              <div className="font-mono text-xl font-extrabold text-brand tabular-nums">
                slot {activeResult.index}
              </div>
            </div>
          )}
        </div>

        {activeResult ? (
          <>
            {/* Step-by-step calculation */}
            <div className="bg-surface border border-line rounded-lg p-3.5 space-y-2">
              <div className="text-[11px] font-bold text-[#475668]">
                Step-by-step trace for key{" "}
                <span className="font-mono text-ink">
                  {activeResult.key.isNumeric
                    ? activeResult.key.raw
                    : `"${activeResult.key.raw}"`}
                </span>
              </div>

              {activeResult.highlightSquare && (
                <div className="font-mono text-sm bg-white border border-line rounded-md px-3 py-1.5 inline-flex items-center gap-1">
                  <span className="text-[#8b96a2]">k² =</span>
                  <span className="text-[#6b7684]">
                    {activeResult.highlightSquare.prefix}
                  </span>
                  <span className="bg-[#fef0c7] text-[#b45309] font-bold px-1 rounded">
                    {activeResult.highlightSquare.middle}
                  </span>
                  <span className="text-[#6b7684]">
                    {activeResult.highlightSquare.suffix}
                  </span>
                </div>
              )}

              {activeResult.chunks && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeResult.chunks.map((chunk, idx) => (
                    <span
                      key={idx}
                      className="font-mono text-xs bg-white border border-line rounded px-2 py-0.5 text-ink"
                    >
                      {chunk}
                    </span>
                  ))}
                </div>
              )}

              <ol className="list-decimal list-inside space-y-1 text-xs font-mono text-[#334155] m-0 p-0">
                {activeResult.steps.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ol>
            </div>

            {/* Visual Bucket Strip */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#6b7684] mb-2">
                <span>Hash Table Buckets (0 to {tableSize - 1})</span>
                {!isPrime(tableSize) && activeFn === "division" && (
                  <span className="text-[#b45309] font-medium">
                    Tip: Composite m={tableSize} can cluster multiples!
                  </span>
                )}
              </div>
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${tableSize}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: tableSize }, (_, slot) => {
                  const hit = slot === activeResult.index;
                  return (
                    <div
                      key={slot}
                      className={`rounded-lg border py-2 px-1 text-center transition-all ${hit
                          ? "bg-brand border-brand text-white shadow-sm -translate-y-0.5"
                          : "bg-surface border-line text-[#6b7684]"
                        }`}
                    >
                      <div className="text-[10px] font-mono opacity-80">
                        [{slot}]
                      </div>
                      <div className="text-[11px] font-mono font-bold truncate mt-0.5">
                        {hit ? activeResult.key.raw : "·"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <p className="text-xs text-[#78838f] m-0">
            Enter a key above to compute its hash value.
          </p>
        )}
      </section>

      {/* Spread test: Multiples of 10 */}
      <section className="border border-line rounded-xl bg-surface p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-[family-name:var(--font-display)] font-bold text-xs sm:text-sm m-0">
              Distribution check with keys [{CLUSTER_DEMO.join(", ")}]
            </h4>
            <p className="text-[11px] text-[#6b7684] m-0 mt-0.5">
              Watch how {activeMeta.name} with m = {tableSize} spreads multiples
              of 10 (try switching m = 10 vs m = 11 with Division!).
            </p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-line text-[#475668] tabular-nums">
            Used buckets: {clusterBuckets.filter((b) => b.length > 0).length} /{" "}
            {tableSize}
          </span>
        </div>

        <div
          className="grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${tableSize}, minmax(0, 1fr))`,
          }}
        >
          {clusterBuckets.map((items, slot) => (
            <div
              key={slot}
              className={`min-h-[54px] rounded-lg border p-1.5 flex flex-col items-center gap-1 ${items.length > 1
                  ? "bg-[#fde2e2] border-[#fca5a5]"
                  : items.length === 1
                    ? "bg-[#dcf5e3] border-[#86efac]"
                    : "bg-white border-line"
                }`}
            >
              <span className="text-[9px] font-mono text-[#6b7684]">
                {slot}
              </span>
              <div className="flex flex-col items-center gap-0.5 w-full">
                {items.map((val) => (
                  <span
                    key={val}
                    className="text-[10px] font-mono font-bold text-ink leading-tight"
                  >
                    {val}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


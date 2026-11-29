import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const PHASES = ["Before", "Insert", "Update", "Detect", "Rotate", "After"];
const NODE_RADIUS = 20;

const CASES = [
  {
    key: "LL",
    title: "LL case → one right rotation",
    base: [50, 30, 70, 20, 40],
    insertKey: 10,
    analogy:
      "A rope hanging heavy on the left: lift the middle knot (y) to the top and let the old top (z) hang down on the right.",
  },
  {
    key: "RR",
    title: "RR case → one left rotation",
    base: [30, 10, 50, 40, 60],
    insertKey: 70,
    analogy:
      "Mirror of LL: a rope hanging heavy on the right. Lift the middle knot (y) up and let the old top (z) hang down on the left.",
  },
  {
    key: "LR",
    title: "LR case → left rotation, then right rotation",
    base: [50, 30, 70, 20, 40],
    insertKey: 35,
    analogy:
      "A kinked pipe: one twist at the top can’t fix a zig-zag. Straighten the kink first (rotate y), then one more twist (rotate z) finishes the job.",
  },
  {
    key: "RL",
    title: "RL case → right rotation, then left rotation",
    base: [30, 10, 50, 40, 60],
    insertKey: 45,
    analogy:
      "Mirror of LR: straighten the kink at y first, then rotate z the other way.",
  },
];

const HIGHLIGHT_STYLES = {
  default: { fill: "#ffffff", stroke: "#1d2a39" },
  cmp: { fill: "#fef0c7", stroke: "#d97706" },
  new: { fill: "#dcf5e3", stroke: "#16a34a" },
  ok: { fill: "#dcf5e3", stroke: "#16a34a" },
  piv: { fill: "#dbe7ff", stroke: "#2563eb" },
  bad: { fill: "#fde2e2", stroke: "#dc2626" },
};

const makeNode = (k) => ({ k, l: null, r: null });

const insertBst = (node, k) => {
  if (!node) return makeNode(k);
  if (k < node.k) node.l = insertBst(node.l, k);
  else node.r = insertBst(node.r, k);
  return node;
};

const heightOf = (node) =>
  node ? 1 + Math.max(heightOf(node.l), heightOf(node.r)) : 0;

const balanceOf = (node) => heightOf(node.l) - heightOf(node.r);

const cloneTree = (node) =>
  node ? { k: node.k, l: cloneTree(node.l), r: cloneTree(node.r) } : null;

const signed = (bf) => (bf > 0 ? `+${bf}` : String(bf));

const subtreeLabel = (node) =>
  node ? `the subtree rooted at ${node.k}` : "an empty subtree";

function inorderTraversal(tree) {
  const out = [];
  (function walk(node) {
    if (!node) return;
    walk(node.l);
    out.push(node.k);
    walk(node.r);
  })(tree);
  return out;
}

function collectMetrics(tree) {
  const map = {};
  (function walk(node) {
    if (!node) return;
    walk(node.l);
    walk(node.r);
    map[node.k] = { h: heightOf(node), bf: balanceOf(node) };
  })(tree);
  return map;
}

function rotateAt(root, targetKey, dir) {
  const apply = (node) => {
    if (node.k === targetKey) {
      if (dir === "R") {
        const y = node.l;
        node.l = y.r;
        y.r = node;
        return y;
      }
      const y = node.r;
      node.r = y.l;
      y.l = node;
      return y;
    }
    if (targetKey < node.k) node.l = apply(node.l);
    else node.r = apply(node.r);
    return node;
  };
  return apply(root);
}

function buildFrames(scenario) {
  let root = null;
  scenario.base.forEach((k) => {
    root = insertBst(root, k);
  });

  const frames = [];
  const K = scenario.insertKey;
  let disp = collectMetrics(root);
  let roles = {};

  const pushFrame = (hl, phase, caption) => {
    frames.push({
      tree: cloneTree(root),
      disp: JSON.parse(JSON.stringify(disp)),
      hl,
      roles: { ...roles },
      phase,
      caption,
    });
  };

  pushFrame(
    {},
    0,
    <>
      <strong>A balanced tree.</strong> Every node has |BF| ≤ 1. We are about to
      insert <strong>{K}</strong>.
    </>,
  );

  const path = [];
  let cursor = root;
  while (cursor) {
    path.push(cursor);
    const goLeft = K < cursor.k;
    const next = goLeft ? cursor.l : cursor.r;
    pushFrame(
      { [cursor.k]: "cmp" },
      1,
      <>
        <strong>Insert {K}: walk down like a BST.</strong> {K}{" "}
        {goLeft ? "<" : ">"} {cursor.k}, so go {goLeft ? "left" : "right"}.
        {next ? "" : ` That slot is empty, so ${K} goes here.`}
      </>,
    );
    cursor = next;
  }

  root = insertBst(root, K);
  disp[K] = { h: 1, bf: 0 };
  pushFrame(
    { [K]: "new" },
    1,
    <>
      <strong>{K} is inserted</strong> as a new leaf under{" "}
      {path[path.length - 1].k}. It has h = 1 and BF 0, but the heights above it
      are now out of date.
    </>,
  );

  let z = null;
  for (let i = path.length - 1; i >= 0 && !z; i--) {
    const ancestor = path[i];
    const hl = heightOf(ancestor.l);
    const hr = heightOf(ancestor.r);
    const bf = hl - hr;
    disp[ancestor.k] = { h: heightOf(ancestor), bf };

    if (Math.abs(bf) > 1) {
      z = ancestor;
      pushFrame(
        { [ancestor.k]: "bad" },
        2,
        <>
          <strong>Update {ancestor.k}.</strong> Left height {hl}, right height{" "}
          {hr}, so BF = {hl} − {hr} = <strong>{bf}</strong>. |BF| &gt; 1: the AVL
          rule is broken here.
        </>,
      );
    } else {
      pushFrame(
        { [ancestor.k]: "piv" },
        2,
        <>
          <strong>Update {ancestor.k} on the way back up.</strong> Left height{" "}
          {hl}, right height {hr}, so h = {heightOf(ancestor)} and BF = {hl} −{" "}
          {hr} = {bf}. Still within ±1, keep climbing.
        </>,
      );
    }
  }

  const d1 = balanceOf(z) > 0 ? "left" : "right";
  const y = balanceOf(z) > 0 ? z.l : z.r;
  const d2 = balanceOf(y) > 0 ? "left" : "right";
  const x = balanceOf(y) > 0 ? y.l : y.r;
  const caseCode = (d1 === "left" ? "L" : "R") + (d2 === "left" ? "L" : "R");
  const fixText = {
    LL: "one right rotation at z",
    RR: "one left rotation at z",
    LR: "left-rotate y, then right-rotate z",
    RL: "right-rotate y, then left-rotate z",
  }[caseCode];

  roles = { [z.k]: "z", [y.k]: "y", [x.k]: "x" };
  pushFrame(
    { [z.k]: "bad", [y.k]: "piv", [x.k]: "piv" },
    3,
    <>
      <strong>Imbalance at z = {z.k}</strong> (the lowest unbalanced node).
      Follow the heavy side: y = {y.k} is z’s {d1} child, x = {x.k} is y’s {d2}{" "}
      child. {d1}, {d2} gives the <strong>{caseCode} case</strong>: {fixText}.
    </>,
  );

  let topKey;
  if (caseCode === "LL") {
    const moved = y.r;
    root = rotateAt(root, z.k, "R");
    disp = collectMetrics(root);
    topKey = y.k;
    pushFrame(
      { [y.k]: "ok", [z.k]: "piv" },
      4,
      <>
        <strong>
          Right-rotate around z ({z.k}).
        </strong>{" "}
        y ({y.k}) moves up into z’s place, z becomes y’s right child, and y’s
        old right child ({subtreeLabel(moved)}) is handed to z as its left
        child.
      </>,
    );
  } else if (caseCode === "RR") {
    const moved = y.l;
    root = rotateAt(root, z.k, "L");
    disp = collectMetrics(root);
    topKey = y.k;
    pushFrame(
      { [y.k]: "ok", [z.k]: "piv" },
      4,
      <>
        <strong>
          Left-rotate around z ({z.k}).
        </strong>{" "}
        y ({y.k}) moves up into z’s place, z becomes y’s left child, and y’s old
        left child ({subtreeLabel(moved)}) is handed to z as its right child.
      </>,
    );
  } else {
    const isLr = caseCode === "LR";
    const m1 = isLr ? x.l : x.r;
    root = rotateAt(root, y.k, isLr ? "L" : "R");
    disp = collectMetrics(root);
    topKey = x.k;
    pushFrame(
      { [x.k]: "piv", [y.k]: "piv", [z.k]: "bad" },
      4,
      <>
        <strong>
          Step 1: {isLr ? "left" : "right"}-rotate around y ({y.k}).
        </strong>{" "}
        x ({x.k}) moves above y, and x’s old {isLr ? "left" : "right"} child (
        {subtreeLabel(m1)}) becomes y’s {isLr ? "right" : "left"} child. The
        zig-zag is now a straight {isLr ? "LL" : "RR"} line, but z is still
        unbalanced.
      </>,
    );

    const m2 = isLr ? x.r : x.l;
    root = rotateAt(root, z.k, isLr ? "R" : "L");
    disp = collectMetrics(root);
    pushFrame(
      { [x.k]: "ok", [y.k]: "piv", [z.k]: "piv" },
      4,
      <>
        <strong>
          Step 2: {isLr ? "right" : "left"}-rotate around z ({z.k}).
        </strong>{" "}
        x ({x.k}) rises to the top of the subtree with y and z as its children,
        and x’s {isLr ? "right" : "left"} child ({subtreeLabel(m2)}) becomes z’s{" "}
        {isLr ? "left" : "right"} child.
      </>,
    );
  }

  pushFrame(
    { [topKey]: "ok" },
    5,
    <>
      <strong>Balanced again.</strong> {topKey} is the new root of this subtree
      and every BF is within ±1. The in-order sequence is still{" "}
      {inorderTraversal(root).join(", ")}: rotations change the shape, never the
      sorted order.
    </>,
  );

  return frames;
}

function layoutTree(tree) {
  const pos = {};
  const par = {};
  const edges = [];
  let index = 0;

  (function walk(node, depth, parentKey) {
    if (!node) return;
    walk(node.l, depth + 1, node.k);
    pos[node.k] = { x: 46 + index++ * 76, y: 40 + depth * 80 };
    par[node.k] = parentKey;
    if (parentKey != null) edges.push([parentKey, node.k]);
    walk(node.r, depth + 1, node.k);
  })(tree, 0, null);

  return { pos, par, edges };
}

const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutQuad = (t) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export default function AvlTreePractical() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const scenario = CASES[caseIndex];
  const frames = useMemo(() => buildFrames(scenario), [scenario]);
  const currentFrame = frames[step] || frames[0];
  const targetLayout = useMemo(
    () => layoutTree(currentFrame.tree),
    [currentFrame.tree],
  );

  const allKeys = useMemo(() => {
    const keys = new Set();
    frames.forEach((f) => {
      Object.keys(layoutTree(f.tree).pos).forEach((k) => keys.add(Number(k)));
    });
    return [...keys];
  }, [frames]);

  const [renderState, setRenderState] = useState(() => ({
    positions: targetLayout.pos,
    nodeOpacity: Object.fromEntries(
      allKeys.map((k) => [k, targetLayout.pos[k] ? 1 : 0]),
    ),
    edges: targetLayout.edges.map(([p, c]) => ({
      key: `${p}>${c}`,
      p,
      c,
      opacity: 1,
    })),
    disp: currentFrame.disp,
  }));

  const prevSnapshotRef = useRef({
    caseIndex,
    positions: targetLayout.pos,
    edges: targetLayout.edges,
    disp: currentFrame.disp,
  });
  const tabRefs = useRef([]);

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const sameCase = prevSnapshotRef.current.caseIndex === caseIndex;
    const prevPositions = sameCase
      ? prevSnapshotRef.current.positions
      : targetLayout.pos;
    const prevEdges = sameCase
      ? prevSnapshotRef.current.edges
      : targetLayout.edges;
    const prevDisp = sameCase
      ? prevSnapshotRef.current.disp
      : currentFrame.disp;

    const fromPos = {};
    for (const k of allKeys) {
      if (prevPositions[k]) {
        fromPos[k] = prevPositions[k];
      } else {
        const parent = targetLayout.par[k];
        fromPos[k] =
          (parent != null && (prevPositions[parent] || targetLayout.pos[parent])) ||
          targetLayout.pos[k] ||
          { x: 0, y: 0 };
      }
    }

    const edgeMap = {};
    prevEdges.forEach(([p, c]) => {
      edgeMap[`${p}>${c}`] = { p, c, from: 1, to: 0 };
    });
    targetLayout.edges.forEach(([p, c]) => {
      const id = `${p}>${c}`;
      edgeMap[id] = edgeMap[id]
        ? { p, c, from: 1, to: 1 }
        : { p, c, from: 0, to: 1 };
    });

    const duration = !sameCase || reducedMotion ? 0 : 750;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const raw = duration ? Math.min(1, (now - startTime) / duration) : 1;
      const e = easeInOutQuad(raw);

      const nextPositions = {};
      const nextOpacity = {};
      for (const k of allKeys) {
        const target = targetLayout.pos[k] || prevPositions[k] || { x: 0, y: 0 };
        const origin = fromPos[k] || target;
        nextPositions[k] = {
          x: lerp(origin.x, target.x, e),
          y: lerp(origin.y, target.y, e),
        };
        nextOpacity[k] = lerp(
          prevPositions[k] ? 1 : 0,
          targetLayout.pos[k] ? 1 : 0,
          e,
        );
      }

      const nextEdges = Object.entries(edgeMap)
        .filter(([, edge]) => edge.to === 1 || e < 1)
        .map(([key, edge]) => ({
          key,
          p: edge.p,
          c: edge.c,
          opacity: lerp(edge.from, edge.to, e),
        }));

      const nextDisp = e > 0.5 ? currentFrame.disp : prevDisp;

      prevSnapshotRef.current = {
        caseIndex,
        positions: nextPositions,
        edges: e >= 1 ? targetLayout.edges : prevEdges,
        disp: nextDisp,
      };

      setRenderState({
        positions: nextPositions,
        nodeOpacity: nextOpacity,
        edges: nextEdges,
        disp: nextDisp,
      });

      if (e < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [caseIndex, step, frames, allKeys, targetLayout, currentFrame]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= frames.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, [playing, frames.length]);

  const selectCase = useCallback((index) => {
    setPlaying(false);
    setCaseIndex(index);
    setStep(0);
  }, []);

  const stepBy = useCallback(
    (delta) => {
      setPlaying(false);
      setStep((prev) =>
        Math.max(0, Math.min(frames.length - 1, prev + delta)),
      );
    },
    [frames.length],
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = document.activeElement?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (document.activeElement?.getAttribute("role") === "tab") return;

      if (event.key === "ArrowRight") stepBy(1);
      else if (event.key === "ArrowLeft") stepBy(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepBy]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step >= frames.length - 1) setStep(0);
    setPlaying(true);
  };

  return (
    <div className="p-4 sm:p-6 md:p-7 max-w-[820px] mx-auto text-ink">
      <div className="mb-3.5">
        <p className="text-xs sm:text-[13px] text-[#6b7280] leading-relaxed m-0">
          Each case replays one real insertion with numbers: before, insert,
          update, detect, rotate, after. BF = height(left) − height(right), h =
          height of the subtree.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="AVL rotation cases"
        className="flex flex-nowrap overflow-x-auto gap-2 mb-3.5 pb-1"
      >
        {CASES.map((item, idx) => {
          const selected = idx === caseIndex;
          return (
            <button
              key={item.key}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectCase(idx)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  const nextIdx = (idx + 1) % CASES.length;
                  selectCase(nextIdx);
                  tabRefs.current[nextIdx]?.focus();
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  const nextIdx = (idx - 1 + CASES.length) % CASES.length;
                  selectCase(nextIdx);
                  tabRefs.current[nextIdx]?.focus();
                }
              }}
              className={`relative shrink-0 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                selected
                  ? "bg-brand border-brand text-white after:content-[''] after:absolute after:inset-x-2 after:bottom-0 after:border-b-2 after:border-white/90"
                  : "bg-white border-line text-[#475668] hover:border-brand"
              }`}
            >
              {item.key}
            </button>
          );
        })}
      </div>

      <section
        role="tabpanel"
        aria-label={scenario.title}
        className="bg-[#fafbfc] border border-line rounded-xl p-4 sm:p-5"
      >
        <h2 className="font-[family-name:var(--font-display)] font-bold text-base sm:text-lg m-0 mb-0.5">
          {scenario.title}
        </h2>
        <p className="text-xs text-[#6b7280] m-0">
          Start with keys {scenario.base.join(", ")} (inserted in that order),
          then insert {scenario.insertKey}.
        </p>

        <div className="my-2.5 px-3 py-2 border-l-[3px] border-brand bg-[#eef3ff] rounded-r-lg text-xs sm:text-[13px] text-[#1e3a8a]">
          <strong>Analogy:</strong> {scenario.analogy}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2.5 mb-1">
          {PHASES.map((phaseName, idx) => {
            const isDone = idx < currentFrame.phase;
            const isActive = idx === currentFrame.phase;
            return (
              <span
                key={phaseName}
                className={`text-[11px] px-2.5 py-0.5 rounded-full border font-medium ${
                  isActive
                    ? "bg-brand border-brand text-white"
                    : isDone
                      ? "border-[#16a34a] text-[#16a34a] bg-white"
                      : "border-line text-[#78838f] bg-white"
                }`}
              >
                {idx + 1}. {phaseName}
              </span>
            );
          })}
        </div>

        <div className="overflow-x-auto my-2 bg-white border border-line/80 rounded-lg p-2">
          <svg
            viewBox="0 0 540 330"
            role="img"
            aria-label="AVL tree walkthrough diagram"
            className="w-full min-w-[500px] h-auto block"
          >
            <g>
              {renderState.edges.map((edge) => {
                const p1 = renderState.positions[edge.p];
                const p2 = renderState.positions[edge.c];
                if (!p1 || !p2) return null;
                return (
                  <line
                    key={edge.key}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#1d2a39"
                    strokeWidth="2"
                    style={{ opacity: edge.opacity }}
                  />
                );
              })}
            </g>
            <g>
              {allKeys.map((k) => {
                const pos = renderState.positions[k] || { x: 0, y: 0 };
                const opacity = renderState.nodeOpacity[k] ?? 0;
                const hl = currentFrame.hl[k] || "default";
                const colors = HIGHLIGHT_STYLES[hl] || HIGHLIGHT_STYLES.default;
                const metrics = renderState.disp[k] || currentFrame.disp[k];
                const isBadBf = metrics && Math.abs(metrics.bf) > 1;
                const role = currentFrame.roles[k] || "";

                return (
                  <g
                    key={k}
                    transform={`translate(${pos.x},${pos.y})`}
                    style={{ opacity }}
                  >
                    <circle
                      r={NODE_RADIUS}
                      fill={colors.fill}
                      stroke={colors.stroke}
                      strokeWidth="2"
                      className="transition-colors duration-300"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#17212c"
                      fontSize="15"
                      fontWeight="700"
                    >
                      {k}
                    </text>
                    {role && (
                      <text
                        x={-NODE_RADIUS - 4}
                        y={-NODE_RADIUS + 4}
                        textAnchor="end"
                        fill="#2563eb"
                        fontSize="14"
                        fontStyle="italic"
                        fontWeight="700"
                      >
                        {role}
                      </text>
                    )}
                    {metrics && (
                      <text
                        x={NODE_RADIUS + 4}
                        y={-NODE_RADIUS + 2}
                        fontSize="11"
                        fontWeight="600"
                        fill={isBadBf ? "#dc2626" : "#2563eb"}
                        stroke="#ffffff"
                        strokeWidth="3"
                        style={{ paintOrder: "stroke" }}
                      >
                        {`BF ${signed(metrics.bf)} · h${metrics.h}`}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <p className="text-xs text-[#6b7280] tabular-nums m-0 mb-2">
          In-order: {inorderTraversal(currentFrame.tree).join("  ")}
        </p>

        <div
          aria-live="polite"
          className="min-h-[4.2em] text-[13px] sm:text-sm leading-relaxed text-ink"
        >
          {currentFrame.caption}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-line">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => stepBy(-1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-white hover:border-brand disabled:opacity-45 disabled:cursor-default text-xs font-medium"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={togglePlay}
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
            disabled={step >= frames.length - 1}
            onClick={() => stepBy(1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-white hover:border-brand disabled:opacity-45 disabled:cursor-default text-xs font-medium"
          >
            <span>Next</span>
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-white hover:border-brand text-xs font-medium"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <input
            type="range"
            min="0"
            max={frames.length - 1}
            value={step}
            onChange={(event) => {
              setPlaying(false);
              setStep(Number(event.target.value));
            }}
            aria-label="Step"
            className="flex-1 min-w-[110px] accent-brand"
          />
          <span className="text-xs text-[#6b7280] tabular-nums whitespace-nowrap">
            Step {step + 1} / {frames.length}
          </span>
        </div>
      </section>

      <p className="text-xs text-[#6b7280] mt-3 mb-0 leading-relaxed">
        Colors: amber = being compared, green = new or fixed, blue = being
        updated or part of the rotation, red = AVL rule broken (|BF| &gt; 1).
        Letters <em>z</em>, <em>y</em>, <em>x</em> name the unbalanced node and
        the two nodes below it on the heavy path. Arrow keys also step.
      </p>
    </div>
  );
}

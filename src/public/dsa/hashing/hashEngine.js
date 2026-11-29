export const KNUTH_A = 0.6180339887;

export const HASH_FUNCTIONS = [
  {
    id: "division",
    name: "Division",
    formula: "h(k) = k mod m",
    summary: "Fast and simple; works best when table size m is a prime number.",
  },
  {
    id: "multiplication",
    name: "Multiplication",
    formula: "h(k) = ⌊m · ((k · A) mod 1)⌋",
    summary:
      "Knuth’s constant A ≈ (√5 − 1)/2 spreads keys well even when m is not prime.",
  },
  {
    id: "midsquare",
    name: "Mid-Square",
    formula: "h(k) = middle_digits(k²) mod m",
    summary:
      "Squares the key so every digit influences the middle slice before taking mod m.",
  },
  {
    id: "folding",
    name: "Folding",
    formula: "h(k) = sum(chunks(k)) mod m",
    summary:
      "Splits the key into equal digit chunks, sums them, and reduces modulo m.",
  },
  {
    id: "polynomial",
    name: "Polynomial Rolling",
    formula: "h(s) = (∑ s[i] · 31^(L−1−i)) mod m",
    summary:
      "Standard string hash: position-weighted rolling sum prevents anagrams from colliding.",
  },
];

export const COLLISION_STRATEGIES = [
  {
    id: "chaining",
    name: "Separate Chaining",
    formula: "bucket[h(k)].append(k)",
    summary: "Each slot holds a chain of colliding keys; α can exceed 1.0.",
  },
  {
    id: "linear",
    name: "Linear Probing",
    formula: "(h(k) + i) mod m",
    summary: "Checks consecutive slots +1, +2, +3…; simple but causes primary clustering.",
  },
  {
    id: "quadratic",
    name: "Quadratic Probing",
    formula: "(h(k) + i²) mod m",
    summary: "Jumps by +1, +4, +9… to break primary clustering (best when α ≤ 0.5).",
  },
  {
    id: "double",
    name: "Double Hashing",
    formula: "(h₁(k) + i · h₂(k)) mod m",
    summary: "Uses a second hash h₂(k) = R − (k mod R) for a key-specific step size.",
  },
];

export function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

export function nextPrime(n) {
  let candidate = Math.max(2, Math.floor(n));
  while (!isPrime(candidate)) candidate += 1;
  return candidate;
}

export function prevPrime(n) {
  for (let candidate = n - 1; candidate >= 2; candidate -= 1) {
    if (isPrime(candidate)) return candidate;
  }
  return 2;
}

export function normalizeKey(rawInput) {
  const raw = String(rawInput ?? "").trim();
  if (!raw) return null;

  if (/^-?\d+$/.test(raw)) {
    const numeric = Math.abs(Number.parseInt(raw, 10));
    return {
      raw,
      isNumeric: true,
      numeric,
    };
  }

  let rolling = 0;
  for (let i = 0; i < raw.length; i += 1) {
    rolling = rolling * 31 + raw.charCodeAt(i);
  }
  return {
    raw,
    isNumeric: false,
    numeric: Math.abs(rolling),
  };
}

export function computeHashDetails(rawInput, tableSize, fnId) {
  const key = normalizeKey(rawInput);
  if (!key) return null;

  const m = Math.max(2, tableSize);
  const k = key.numeric;

  if (fnId === "division") {
    const index = ((k % m) + m) % m;
    return {
      index,
      key,
      steps: [
        key.isNumeric
          ? `Numeric key k = ${k}`
          : `Encoded "${key.raw}" → k = ${k}`,
        `${k} mod ${m} = ${index}`,
      ],
    };
  }

  if (fnId === "multiplication") {
    const product = k * KNUTH_A;
    const frac = product - Math.floor(product);
    const scaled = m * frac;
    const index = Math.floor(scaled) % m;
    return {
      index,
      key,
      steps: [
        `k · A = ${k} × ${KNUTH_A} = ${product.toFixed(4)}`,
        `Fractional part = ${frac.toFixed(4)}`,
        `⌊${m} × ${frac.toFixed(4)}⌋ = ⌊${scaled.toFixed(2)}⌋ = ${index}`,
      ],
    };
  }

  if (fnId === "midsquare") {
    const sq = String(k * k);
    const midLen = sq.length <= 2 ? 1 : 2;
    const start = Math.floor((sq.length - midLen) / 2);
    const prefix = sq.slice(0, start);
    const middle = sq.slice(start, start + midLen);
    const suffix = sq.slice(start + midLen);
    const midNum = Number.parseInt(middle, 10);
    const index = midNum % m;
    return {
      index,
      key,
      highlightSquare: { prefix, middle, suffix },
      steps: [
        `k² = ${k}² = ${sq}`,
        `Extract middle digits → ${middle}`,
        `${midNum} mod ${m} = ${index}`,
      ],
    };
  }

  if (fnId === "folding") {
    const digits = String(k);
    const chunks = [];
    for (let i = 0; i < digits.length; i += 2) {
      chunks.push(digits.slice(i, i + 2));
    }
    const sum = chunks.reduce((acc, c) => acc + Number.parseInt(c, 10), 0);
    const index = sum % m;
    return {
      index,
      key,
      chunks,
      steps: [
        `Split ${digits} into chunks: ${chunks.join(" + ")}`,
        `Chunk sum = ${sum}`,
        `${sum} mod ${m} = ${index}`,
      ],
    };
  }

  // Polynomial rolling hash over characters of the raw key
  let h = 0;
  const charSteps = [];
  for (let i = 0; i < key.raw.length; i += 1) {
    const code = key.raw.charCodeAt(i);
    const next = (h * 31 + code) % m;
    charSteps.push(`'${key.raw[i]}'(${code}): (${h}·31 + ${code}) mod ${m} = ${next}`);
    h = next;
  }
  return {
    index: h,
    key,
    steps: charSteps.length > 4
      ? [...charSteps.slice(0, 3), `… ${charSteps.length - 3} more chars → ${h}`]
      : charSteps,
  };
}

export function secondaryHash(k, tableSize) {
  const R = prevPrime(tableSize);
  return {
    R,
    step: R - (k % R),
  };
}

export function probeIndex(baseIndex, numericKey, attempt, tableSize, strategy) {
  if (strategy === "linear") {
    return (baseIndex + attempt) % tableSize;
  }
  if (strategy === "quadratic") {
    return (baseIndex + attempt * attempt) % tableSize;
  }
  if (strategy === "double") {
    const { step } = secondaryHash(numericKey, tableSize);
    return (baseIndex + attempt * step) % tableSize;
  }
  return baseIndex;
}

export function createEmptyTable(size, strategy) {
  if (strategy === "chaining") {
    return Array.from({ length: size }, () => []);
  }
  return Array.from({ length: size }, () => null);
}

export const TOMBSTONE = { status: "deleted" };

/** Insert a single key into a cloned table, returning the new table and detailed probe trace. */
export function simulateInsert(slots, rawInput, tableSize, strategy, hashFnId) {
  const details = computeHashDetails(rawInput, tableSize, hashFnId);
  if (!details) return null;

  const { index: homeSlot, key } = details;
  const trace = [];

  if (strategy === "chaining") {
    const nextSlots = slots.map((bucket) => [...bucket]);
    const bucket = nextSlots[homeSlot];
    const exists = bucket.some((entry) => entry.raw === key.raw);
    const hadCollision = bucket.length > 0 && !exists;

    trace.push({
      slot: homeSlot,
      attempt: 0,
      outcome: exists
        ? "duplicate"
        : hadCollision
          ? "collision-chained"
          : "placed",
      note: exists
        ? `Bucket ${homeSlot} already contains "${key.raw}".`
        : hadCollision
          ? `Bucket ${homeSlot} already has ${bucket.length} item(s) → append "${key.raw}" to chain.`
          : `Bucket ${homeSlot} is empty → place "${key.raw}".`,
    });

    if (!exists) {
      bucket.push({ raw: key.raw, numeric: key.numeric });
    }

    return {
      nextSlots,
      homeSlot,
      placedSlot: homeSlot,
      collisions: hadCollision ? 1 : 0,
      probes: 1,
      status: exists ? "duplicate" : "inserted",
      trace,
    };
  }

  // Open addressing
  const nextSlots = slots.map((cell) => (cell ? { ...cell } : null));
  let firstTombstone = -1;
  let collisions = 0;

  for (let i = 0; i < tableSize; i += 1) {
    const slot = probeIndex(homeSlot, key.numeric, i, tableSize, strategy);
    const cell = nextSlots[slot];

    if (cell === null) {
      const targetSlot = firstTombstone !== -1 ? firstTombstone : slot;
      nextSlots[targetSlot] = {
        status: "occupied",
        raw: key.raw,
        numeric: key.numeric,
      };
      trace.push({
        slot,
        attempt: i,
        outcome: firstTombstone !== -1 ? "reused-tombstone" : "placed",
        note:
          firstTombstone !== -1
            ? `Probe ${i}: slot ${slot} is empty → reuse earlier tombstone at slot ${firstTombstone}.`
            : `Probe ${i}: slot ${slot} is empty → insert "${key.raw}".`,
      });
      return {
        nextSlots,
        homeSlot,
        placedSlot: targetSlot,
        collisions,
        probes: i + 1,
        status: "inserted",
        trace,
      };
    }

    if (cell.status === "deleted") {
      if (firstTombstone === -1) firstTombstone = slot;
      trace.push({
        slot,
        attempt: i,
        outcome: "tombstone",
        note: `Probe ${i}: slot ${slot} has tombstone (keep probing for duplicates).`,
      });
      continue;
    }

    if (cell.raw === key.raw) {
      trace.push({
        slot,
        attempt: i,
        outcome: "duplicate",
        note: `Probe ${i}: slot ${slot} already holds "${key.raw}".`,
      });
      return {
        nextSlots,
        homeSlot,
        placedSlot: slot,
        collisions,
        probes: i + 1,
        status: "duplicate",
        trace,
      };
    }

    collisions += 1;
    trace.push({
      slot,
      attempt: i,
      outcome: "collision",
      note: `Probe ${i}: slot ${slot} occupied by "${cell.raw}" → collision!`,
    });
  }

  if (firstTombstone !== -1) {
    nextSlots[firstTombstone] = {
      status: "occupied",
      raw: key.raw,
      numeric: key.numeric,
    };
    trace.push({
      slot: firstTombstone,
      attempt: tableSize,
      outcome: "reused-tombstone",
      note: `Placed "${key.raw}" in tombstone slot ${firstTombstone}.`,
    });
    return {
      nextSlots,
      homeSlot,
      placedSlot: firstTombstone,
      collisions,
      probes: tableSize,
      status: "inserted",
      trace,
    };
  }

  return {
    nextSlots: slots,
    homeSlot,
    placedSlot: null,
    collisions,
    probes: tableSize,
    status: "full",
    trace,
  };
}

export function simulateSearch(slots, rawInput, tableSize, strategy, hashFnId) {
  const details = computeHashDetails(rawInput, tableSize, hashFnId);
  if (!details) return null;

  const { index: homeSlot, key } = details;
  const trace = [];

  if (strategy === "chaining") {
    const bucket = slots[homeSlot] || [];
    const found = bucket.some((entry) => entry.raw === key.raw);
    trace.push({
      slot: homeSlot,
      attempt: 0,
      outcome: found ? "found" : "not-found",
      note: found
        ? `Checked bucket ${homeSlot} (${bucket.length} node${bucket.length === 1 ? "" : "s"}) → found "${key.raw}"!`
        : `Checked bucket ${homeSlot} → "${key.raw}" not in chain.`,
    });
    return { found, homeSlot, foundSlot: found ? homeSlot : null, trace };
  }

  for (let i = 0; i < tableSize; i += 1) {
    const slot = probeIndex(homeSlot, key.numeric, i, tableSize, strategy);
    const cell = slots[slot];

    if (cell === null) {
      trace.push({
        slot,
        attempt: i,
        outcome: "not-found",
        note: `Probe ${i}: slot ${slot} is empty → stop, "${key.raw}" not found.`,
      });
      return { found: false, homeSlot, foundSlot: null, trace };
    }

    if (cell.status === "deleted") {
      trace.push({
        slot,
        attempt: i,
        outcome: "tombstone",
        note: `Probe ${i}: slot ${slot} is a tombstone → continue probing.`,
      });
      continue;
    }

    if (cell.raw === key.raw) {
      trace.push({
        slot,
        attempt: i,
        outcome: "found",
        note: `Probe ${i}: slot ${slot} matches "${key.raw}" → found!`,
      });
      return { found: true, homeSlot, foundSlot: slot, trace };
    }

    trace.push({
      slot,
      attempt: i,
      outcome: "collision",
      note: `Probe ${i}: slot ${slot} holds "${cell.raw}" ≠ "${key.raw}" → probe next.`,
    });
  }

  return { found: false, homeSlot, foundSlot: null, trace };
}

export function simulateDelete(slots, rawInput, tableSize, strategy, hashFnId) {
  const details = computeHashDetails(rawInput, tableSize, hashFnId);
  if (!details) return null;

  const { index: homeSlot, key } = details;
  const trace = [];

  if (strategy === "chaining") {
    const nextSlots = slots.map((bucket) => [...bucket]);
    const idx = nextSlots[homeSlot].findIndex((entry) => entry.raw === key.raw);
    if (idx !== -1) {
      nextSlots[homeSlot].splice(idx, 1);
      trace.push({
        slot: homeSlot,
        attempt: 0,
        outcome: "deleted",
        note: `Removed "${key.raw}" from bucket ${homeSlot}.`,
      });
      return { deleted: true, nextSlots, trace };
    }
    trace.push({
      slot: homeSlot,
      attempt: 0,
      outcome: "not-found",
      note: `"${key.raw}" was not found in bucket ${homeSlot}.`,
    });
    return { deleted: false, nextSlots: slots, trace };
  }

  const nextSlots = slots.map((cell) => (cell ? { ...cell } : null));
  for (let i = 0; i < tableSize; i += 1) {
    const slot = probeIndex(homeSlot, key.numeric, i, tableSize, strategy);
    const cell = nextSlots[slot];

    if (cell === null) {
      trace.push({
        slot,
        attempt: i,
        outcome: "not-found",
        note: `Probe ${i}: slot ${slot} is empty → "${key.raw}" not found.`,
      });
      return { deleted: false, nextSlots: slots, trace };
    }

    if (cell.status === "occupied" && cell.raw === key.raw) {
      nextSlots[slot] = { ...TOMBSTONE };
      trace.push({
        slot,
        attempt: i,
        outcome: "deleted",
        note: `Probe ${i}: replaced "${key.raw}" at slot ${slot} with a TOMBSTONE so probe chains stay intact.`,
      });
      return { deleted: true, nextSlots, trace };
    }

    trace.push({
      slot,
      attempt: i,
      outcome: cell.status === "deleted" ? "tombstone" : "collision",
      note: `Probe ${i}: slot ${slot} is ${cell.status === "deleted" ? "a tombstone" : `"${cell.raw}"`} → continue probing.`,
    });
  }

  return { deleted: false, nextSlots: slots, trace };
}

export function extractKeysFromTable(slots, strategy) {
  const keys = [];
  if (strategy === "chaining") {
    slots.forEach((bucket, slotIndex) => {
      bucket.forEach((entry) => {
        keys.push({ ...entry, oldSlot: slotIndex });
      });
    });
  } else {
    slots.forEach((cell, slotIndex) => {
      if (cell && cell.status === "occupied") {
        keys.push({ raw: cell.raw, numeric: cell.numeric, oldSlot: slotIndex });
      }
    });
  }
  return keys;
}

/** Build an animated step-by-step rehash plan from oldSlots -> newSlots of size nextPrime(2 * oldSize). */
export function buildRehashPlan(oldSlots, oldSize, strategy, hashFnId) {
  const newSize = nextPrime(oldSize * 2);
  const entries = extractKeysFromTable(oldSlots, strategy);
  const steps = [];

  let currentNew = createEmptyTable(newSize, strategy);
  const cloneSlots = (s) =>
    strategy === "chaining"
      ? s.map((b) => [...b])
      : s.map((c) => (c ? { ...c } : null));

  steps.push({
    phase: "allocate",
    oldSlots: cloneSlots(oldSlots),
    newSlots: cloneSlots(currentNew),
    migratedCount: 0,
    activeEntry: null,
    caption: `Load factor exceeded threshold! Allocate a new prime-sized table of ${newSize} slots (next prime ≥ 2 × ${oldSize}) and prepare to rehash ${entries.length} active key${entries.length === 1 ? "" : "s"}.`,
  });

  entries.forEach((entry, idx) => {
    const result = simulateInsert(
      currentNew,
      entry.raw,
      newSize,
      strategy,
      hashFnId,
    );
    if (result) {
      currentNew = result.nextSlots;
      steps.push({
        phase: "migrate",
        oldSlots: cloneSlots(oldSlots),
        newSlots: cloneSlots(currentNew),
        migratedCount: idx + 1,
        activeEntry: {
          raw: entry.raw,
          oldSlot: entry.oldSlot,
          homeSlot: result.homeSlot,
          newSlot: result.placedSlot,
          probes: result.probes,
        },
        caption: `Rehash key "${entry.raw}": old slot ${entry.oldSlot} (mod ${oldSize}) → new hash slot ${result.homeSlot} (mod ${newSize})${result.placedSlot !== result.homeSlot
            ? `, probed to slot ${result.placedSlot}`
            : ""
          }.`,
      });
    }
  });

  steps.push({
    phase: "complete",
    oldSlots: cloneSlots(oldSlots),
    newSlots: cloneSlots(currentNew),
    migratedCount: entries.length,
    activeEntry: null,
    caption: `Rehash complete! ${entries.length} key${entries.length === 1 ? "" : "s"} now sit in ${newSize} slots — load factor α dropped from ${(entries.length / oldSize).toFixed(2)} to ${(entries.length / newSize).toFixed(2)}.`,
  });

  return { oldSize, newSize, entries, steps };
}


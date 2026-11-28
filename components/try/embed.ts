/**
 * A toy, deterministic stand-in for the embedding model, small enough to run on every keystroke.
 * The real cache gets 768-d vectors from a model such as embeddinggemma. This one hashes word stems
 * and character trigrams into 64 signed buckets, which is enough to show the same behaviour:
 * paraphrases land near each other, and so, awkwardly, do hard negatives.
 */
export const DIM = 64;

const STOP = new Set(
  "a an the i me my you your we it its is are am be do does did can could would should will to of in on for with and or at by from as that this these those what whats which who how hows why when where there here im id ive need want please show tell give get make way best just so if then than into about up out me".split(
    " ",
  ),
);

function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** What llmcache does before the exact-match lookup: fold case and whitespace. */
export function normalize(prompt: string): string {
  return prompt.toLowerCase().replace(/\s+/g, " ").trim();
}

function stem(w: string): string {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

export function tokens(prompt: string): string[] {
  const words = normalize(prompt).replace(/['’]/g, "").match(/[a-z0-9+#]+/g) ?? [];
  return words.filter((w) => !STOP.has(w)).map(stem);
}

export function embed(prompt: string): Float32Array {
  const v = new Float32Array(DIM);
  const add = (key: string, weight: number) => {
    const h = fnv(key);
    v[h % DIM] += (h & 0x10000 ? 1 : -1) * weight;
  };
  for (const t of tokens(prompt)) {
    add(t, 1);
    const padded = `^${t}$`;
    for (let i = 0; i + 3 <= padded.length; i++) add("3:" + padded.slice(i, i + 3), 0.3);
  }
  let norm = 0;
  for (let i = 0; i < DIM; i++) norm += v[i] * v[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < DIM; i++) v[i] /= norm;
  return v;
}

/** The scalar kernel. The store's vectors are unit length, so the dot product is the cosine. */
export function dot(store: Float32Array, row: number, q: Float32Array): number {
  let sum = 0;
  const base = row * DIM;
  for (let i = 0; i < DIM; i++) sum += store[base + i] * q[i];
  return sum;
}

export function hash01(s: string, salt = ""): number {
  return fnv(salt + s) / 0xffffffff;
}

/**
 * Runs the trained Random Forest from Movie-Success-Prediction in the browser.
 * public/models/forest.bin holds the trees from movie_model.pkl, unchanged.
 */
export interface Film {
  genre: string;
  budget: number;
  runtime: number;
  year: number;
  cast: number;
  director: number;
  studio: number;
}
export interface ForestMeta {
  trees: number;
  nodes: number;
  mean: number[];
  scale: number[];
  genres: string[];
}

export class Forest {
  private offsets: Uint32Array;
  private threshold: Float32Array;
  private prob: Float32Array;
  private left: Uint16Array;
  private right: Uint16Array;
  private feature: Uint8Array;
  readonly meta: ForestMeta;

  constructor(meta: ForestMeta, bin: ArrayBuffer) {
    this.meta = meta;
    const { trees, nodes } = meta;
    let at = 0;
    const take = (bytes: number) => {
      const start = at;
      at += bytes;
      return start;
    };
    this.offsets = new Uint32Array(bin, take((trees + 1) * 4), trees + 1);
    this.threshold = new Float32Array(bin, take(nodes * 4), nodes);
    this.prob = new Float32Array(bin, take(nodes * 4), nodes);
    this.left = new Uint16Array(bin, take(nodes * 2), nodes);
    this.right = new Uint16Array(bin, take(nodes * 2), nodes);
    this.feature = new Uint8Array(bin, take(nodes), nodes);
  }

  run(raw: number[]) {
    const x = raw.map((v, i) => Math.fround((v - this.meta.mean[i]) / this.meta.scale[i]));
    const votes = new Float32Array(this.meta.trees);
    let sum = 0;
    for (let t = 0; t < votes.length; t++) {
      const base = this.offsets[t];
      let node = 0;
      while (this.feature[base + node] !== 255) {
        const i = base + node;
        node = x[this.feature[i]] <= this.threshold[i] ? this.left[i] : this.right[i];
      }
      votes[t] = this.prob[base + node];
      sum += votes[t];
    }
    return { hit: sum / votes.length, votes };
  }

  judge(f: Film) {
    const genre = Math.max(0, this.meta.genres.indexOf(f.genre));
    return this.run([genre, f.budget, f.runtime, f.year, f.cast, f.director, f.studio]);
  }
}

let pending: Promise<Forest> | null = null;
export function loadForest(): Promise<Forest> {
  pending ??= (async () => {
    const [meta, bin] = await Promise.all([fetch('/models/forest.json'), fetch('/models/forest.bin')]);
    if (!meta.ok || !bin.ok) throw new Error('Model files did not load');
    return new Forest(await meta.json(), await bin.arrayBuffer());
  })().catch((error) => {
    pending = null;
    throw error;
  });
  return pending;
}

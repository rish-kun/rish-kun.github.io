import * as THREE from "three";

export function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Layer = "solid" | "glow" | "vec";

export type Opt = {
  ry?: number;
  rx?: number;
  rz?: number;
  /** colour at the top of the shape (vertical gradient) */
  top?: number;
  flat?: boolean;
  smooth?: boolean;
  /** per-face brightness jitter */
  jit?: number;
  /** glow layer: 1 keeps the colour by day, 0 shows dark glass by day */
  keep?: number;
  /** darkening at the base (fake ambient occlusion) */
  ao?: number;
  L?: Layer;
  sx?: number;
  sy?: number;
  sz?: number;
  detail?: number;
  dz?: number;
};

type Buf = { pos: number[]; nor: number[]; col: number[] };
const newBuf = (): Buf => ({ pos: [], nor: [], col: [] });

const cache = new Map<string, THREE.BufferGeometry>();
function prim(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = cache.get(key);
  if (!g) {
    const src = make();
    g = src.index ? src.toNonIndexed() : src;
    g.computeBoundingBox();
    cache.set(key, g);
  }
  return g;
}

function gableGeo(): THREE.BufferGeometry {
  const p = [
    -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5,
    0.5, 0, -0.5, -0.5, 0, -0.5, 0, 1, -0.5,
    0.5, 0, 0.5, 0.5, 0, -0.5, 0, 1, -0.5,
    0.5, 0, 0.5, 0, 1, -0.5, 0, 1, 0.5,
    -0.5, 0, -0.5, -0.5, 0, 0.5, 0, 1, 0.5,
    -0.5, 0, -0.5, 0, 1, 0.5, 0, 1, -0.5,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

const _m = new THREE.Matrix4();
const _n3 = new THREE.Matrix3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
const _t = [0, 0, 0];
const _ab = new THREE.Vector3();
const _ac = new THREE.Vector3();
const _fn = new THREE.Vector3();
const _n = new THREE.Vector3();
const _ca = new THREE.Color();
const _cb = new THREE.Color();

export class Kit {
  solid = newBuf();
  glow = newBuf();
  vec = newBuf();
  /** x,y,z, r,g,b, size, phase, day */
  sprites: number[] = [];
  rand: () => number;
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];

  constructor(seed = 1) {
    this.rand = mulberry(seed);
  }

  private get M() {
    return this.stack[this.stack.length - 1];
  }

  push(x = 0, y = 0, z = 0, ry = 0, s = 1) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
      new THREE.Vector3(s, s, s),
    );
    this.stack.push(this.M.clone().multiply(m));
  }

  pop() {
    if (this.stack.length > 1) this.stack.pop();
  }

  /** local point -> world */
  w(x: number, y: number, z: number): THREE.Vector3 {
    return new THREE.Vector3(x, y, z).applyMatrix4(this.M);
  }

  add(
    g: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    color: number,
    o: Opt = {},
  ) {
    const buf = o.L === "glow" ? this.glow : o.L === "vec" ? this.vec : this.solid;
    _e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, "YXZ");
    _q.setFromEuler(_e);
    _m.compose(_p.set(x, y, z), _q, _s.set(sx * (o.sx ?? 1), sy * (o.sy ?? 1), sz * (o.sz ?? 1)));
    _m.premultiply(this.M);
    _n3.getNormalMatrix(_m);
    const P = g.attributes.position as THREE.BufferAttribute;
    const N = g.attributes.normal as THREE.BufferAttribute;
    const bb = g.boundingBox!;
    const y0 = bb.min.y;
    const hh = Math.max(1e-5, bb.max.y - y0);
    _ca.set(color);
    _cb.set(o.top ?? color);
    const ao = o.ao ?? (o.L ? 1 : 0.82);
    const jit = o.jit ?? (o.L ? 0 : 0.05);
    const keep = o.keep ?? 1;
    const flat = !!o.flat;
    for (let i = 0; i < P.count; i += 3) {
      const j = 1 + (this.rand() - 0.5) * 2 * jit;
      for (let k = 0; k < 3; k++) {
        _v[k].fromBufferAttribute(P, i + k);
        _t[k] = (_v[k].y - y0) / hh;
        _v[k].applyMatrix4(_m);
      }
      if (flat) {
        _fn.crossVectors(_ab.subVectors(_v[1], _v[0]), _ac.subVectors(_v[2], _v[0])).normalize();
      }
      for (let k = 0; k < 3; k++) {
        buf.pos.push(_v[k].x, _v[k].y, _v[k].z);
        if (flat) buf.nor.push(_fn.x, _fn.y, _fn.z);
        else {
          _n.fromBufferAttribute(N, i + k).applyMatrix3(_n3).normalize();
          buf.nor.push(_n.x, _n.y, _n.z);
        }
        const t = _t[k];
        const f = (ao + (1 - ao) * t) * j;
        buf.col.push(
          (_ca.r + (_cb.r - _ca.r) * t) * f,
          (_ca.g + (_cb.g - _ca.g) * t) * f,
          (_ca.b + (_cb.b - _ca.b) * t) * f,
          keep,
        );
      }
    }
  }

  box(w: number, h: number, d: number, x: number, y: number, z: number, c: number, o?: Opt) {
    this.add(prim("box", () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), x, y, z, w, h, d, c, o);
  }

  /** cylinder standing on its base: base radius, top radius */
  cyl(rb: number, rt: number, h: number, seg: number, x: number, y: number, z: number, c: number, o: Opt = {}) {
    const ratio = Math.round((rt / rb) * 100) / 100;
    const g = prim(`cyl:${ratio}:${seg}`, () => new THREE.CylinderGeometry(ratio, 1, 1, seg).translate(0, 0.5, 0));
    this.add(g, x, y, z, rb, h, rb, c, seg <= 7 ? { flat: true, ...o } : o);
  }

  cone(r: number, h: number, seg: number, x: number, y: number, z: number, c: number, o: Opt = {}) {
    const g = prim(`cone:${seg}`, () => new THREE.ConeGeometry(1, 1, seg).translate(0, 0.5, 0));
    this.add(g, x, y, z, r, h, r, c, seg <= 9 ? { flat: true, ...o } : o);
  }

  /** blob centred on (x,y,z) */
  ball(r: number, x: number, y: number, z: number, c: number, o: Opt = {}) {
    const d = o.detail ?? 1;
    const g = prim(`ico:${d}`, () => new THREE.IcosahedronGeometry(1, d));
    this.add(g, x, y, z, r, r, r, c, { flat: !o.smooth, ao: 0.74, ...o });
  }

  dome(r: number, x: number, y: number, z: number, c: number, o: Opt = {}) {
    const g = prim("dome", () => new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2));
    this.add(g, x, y, z, r, r, r, c, o);
  }

  /** triangular prism roof, ridge along local z */
  gable(w: number, h: number, d: number, x: number, y: number, z: number, c: number, o: Opt = {}) {
    this.add(prim("gable", gableGeo), x, y, z, w, h, d, c, { flat: true, ao: 0.9, ...o });
  }

  /** four-sided frustum: base width, top width */
  frus(wb: number, wt: number, h: number, x: number, y: number, z: number, c: number, o: Opt = {}) {
    const ratio = Math.round((wt / wb) * 100) / 100;
    const g = prim(`frus:${ratio}`, () =>
      new THREE.CylinderGeometry(ratio * Math.SQRT1_2, Math.SQRT1_2, 1, 4)
        .rotateY(Math.PI / 4)
        .translate(0, 0.5, 0),
    );
    this.add(g, x, y, z, wb, h, wb * (o.dz ?? 1), c, { flat: true, ...o });
  }

  torus(r: number, tube: number, x: number, y: number, z: number, c: number, o: Opt = {}) {
    const ratio = Math.round((tube / r) * 1000) / 1000;
    const g = prim(`torus:${ratio}`, () => new THREE.TorusGeometry(1, ratio, 6, 28));
    this.add(g, x, y, z, r, r, r, c, { ao: 1, ...o });
  }

  /** one flat triangle in local space; flipped so it faces `toward` */
  tri(a: number[], b: number[], c: number[], color: number, jit = 0.05, toward?: number[], L?: Layer) {
    const buf = L === "glow" ? this.glow : L === "vec" ? this.vec : this.solid;
    _v[0].set(a[0], a[1], a[2]).applyMatrix4(this.M);
    _v[1].set(b[0], b[1], b[2]).applyMatrix4(this.M);
    _v[2].set(c[0], c[1], c[2]).applyMatrix4(this.M);
    _fn.crossVectors(_ab.subVectors(_v[1], _v[0]), _ac.subVectors(_v[2], _v[0])).normalize();
    let order = [0, 1, 2];
    if (toward && _fn.x * toward[0] + _fn.y * toward[1] + _fn.z * toward[2] < 0) {
      order = [0, 2, 1];
      _fn.multiplyScalar(-1);
    }
    _ca.set(color);
    const j = 1 + (this.rand() - 0.5) * 2 * jit;
    for (const k of order) {
      buf.pos.push(_v[k].x, _v[k].y, _v[k].z);
      buf.nor.push(_fn.x, _fn.y, _fn.z);
      buf.col.push(_ca.r * j, _ca.g * j, _ca.b * j, 1);
    }
  }

  /** soft additive light; size is roughly its diameter in world units */
  spark(x: number, y: number, z: number, color: number, size: number, day = 0.1) {
    const p = this.w(x, y, z);
    _ca.set(color);
    this.sprites.push(p.x, p.y, p.z, _ca.r, _ca.g, _ca.b, size, this.rand() * 6.283, day);
  }

  geometry(layer: Layer = "solid"): THREE.BufferGeometry {
    const b = this[layer];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(b.nor, 3));
    if (layer === "solid") {
      const c = new Float32Array((b.col.length / 4) * 3);
      for (let i = 0, j = 0; i < b.col.length; i += 4, j += 3) {
        c[j] = b.col[i];
        c[j + 1] = b.col[i + 1];
        c[j + 2] = b.col[i + 2];
      }
      g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    } else {
      g.setAttribute("aCol", new THREE.Float32BufferAttribute(b.col, 4));
    }
    g.computeBoundingSphere();
    return g;
  }

  spriteGeometry(): THREE.BufferGeometry {
    const n = this.sprites.length / 9;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const misc = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const s = this.sprites;
      pos.set([s[i * 9], s[i * 9 + 1], s[i * 9 + 2]], i * 3);
      col.set([s[i * 9 + 3], s[i * 9 + 4], s[i * 9 + 5]], i * 3);
      misc.set([s[i * 9 + 6], s[i * 9 + 7], s[i * 9 + 8]], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aCol", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aMisc", new THREE.BufferAttribute(misc, 3));
    g.computeBoundingSphere();
    return g;
  }
}

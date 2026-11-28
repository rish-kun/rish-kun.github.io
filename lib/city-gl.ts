/**
 * The commit city: one point of light per commit, stacked into a tower per
 * project per month. Months run along x (oldest first), projects sit in lanes
 * along z. Raw WebGL 1, a single draw call, no dependencies.
 */
import type { CityMonth } from "./timeline";

export type RGB = [number, number, number];

export type CityPalette = {
  /** Index = lane slot (0 = Other, 1..8 = series). */
  series: RGB[];
  ground: RGB;
  mono: RGB;
  accent: RGB;
  /** Lights add up on dark backgrounds; ink covers on light ones. */
  additive: boolean;
};

export type CityMode = "ambient" | "explore";

export type CityView = {
  /** First visible month index. Older months fade out. */
  from: number;
  /** Selected month (explore), or -1. */
  active: number;
  /** Month under the pointer, or -1. */
  hover: number;
  /** Lane slot to single out, or -1. */
  highlight: number;
  /** 0 = project colours, 1 = one colour for every light. */
  mono: number;
  /** Keep the camera on the active month instead of the visible window. */
  follow: boolean;
};

const LANES = 9;
const FOOT = 4; // lights per tower side
const PER_LAYER = FOOT * FOOT;
const MONTH_PITCH = 7;
const LANE_PITCH = 6;
const FOV = (32 * Math.PI) / 180;
const GROUND_SLOT = 9;
const STRIDE = 7;

const VERT = `
attribute vec3 a_pos;
attribute vec3 a_meta;
attribute float a_birth;
uniform mat4 u_vp;
uniform vec2 u_shift;
uniform vec3 u_palette[10];
uniform vec3 u_mono;
uniform vec3 u_accent;
uniform float u_monoMix;
uniform float u_time;
uniform float u_grow;
uniform float u_px;
uniform float u_twinkle;
uniform float u_from;
uniform float u_active;
uniform float u_hover;
uniform float u_hi;
uniform vec2 u_fog;
varying vec3 v_col;
varying float v_f;
void main() {
  float month = a_meta.x;
  float slot = a_meta.y;
  float seed = a_meta.z;
  bool ground = slot > 8.5;
  float appear = smoothstep(a_birth, a_birth + 0.06, u_grow);
  vec3 p = a_pos;
  p.y *= appear;
  vec4 clip = u_vp * vec4(p, 1.0);
  clip.xy += u_shift * clip.w;

  vec3 own = u_palette[int(slot + 0.5)];
  vec3 col = own;
  float f = appear * clamp(month - u_from + 1.0, 0.0, 1.0);
  float size = u_px / max(clip.w, 0.001);

  if (ground) {
    size *= 0.55;
    if (abs(month - u_active) < 0.5) { col = u_accent; } else { f *= 0.6; }
  } else {
    col = mix(own, u_mono, u_monoMix);
    if (u_hi > -0.5) {
      if (abs(slot - u_hi) < 0.5) { col = own; } else { f *= 0.2; }
    }
    if (u_active > -0.5) {
      if (abs(month - u_active) > 0.5) {
        f *= abs(month - u_hover) < 0.5 ? 0.8 : 0.42;
      }
    }
    f *= 1.0 - u_twinkle * 0.45 * (0.5 + 0.5 * sin(u_time * (0.5 + seed * 1.9) + seed * 43.0));
  }

  f *= clamp((u_fog.y - clip.w) / (u_fog.y - u_fog.x), 0.0, 1.0);
  if (size < 1.0) { f *= size; size = 1.0; }
  if (f < 0.012) { clip = vec4(2.0, 2.0, 2.0, 1.0); }
  gl_Position = clip;
  gl_PointSize = size;
  v_col = col;
  v_f = f;
}`;

const FRAG = `
precision mediump float;
uniform float u_additive;
varying vec3 v_col;
varying float v_f;
void main() {
  float k = mix(1.0, 0.58, u_additive);
  gl_FragColor = vec4(v_col * v_f * k, v_f * mix(1.0, 0.4, u_additive));
}`;

type Cam = { tx: number; ty: number; az: number; el: number; dist: number; from: number; mono: number; shiftX: number; shiftY: number };

function perspective(out: Float32Array, fovy: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovy / 2);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
}

function lookAt(out: Float32Array, eye: number[], target: number[]) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  // x = up × z, with up = (0, 1, 0)
  let xx = zz;
  let xz = -zx;
  const xl = Math.hypot(xx, xz) || 1;
  xx /= xl; xz /= xl;
  const yx = zy * xz;
  const yy = zz * xx - zx * xz;
  const yz = -zy * xx;
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = 0; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
}

function multiply(out: Float32Array, a: Float32Array, b: Float32Array) {
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
}

/** Deterministic 0..1 hash, so the city looks the same on every visit. */
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const laneZ = (slot: number) => {
  // Other sits at the back; series lanes come forward in slot order.
  const lane = slot === 0 ? LANES - 1 : slot - 1;
  return ((LANES - 1) / 2 - lane) * LANE_PITCH;
};

export class City {
  onRender: (() => void) | null = null;

  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private buffer: WebGLBuffer;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private count = 0;
  private months: CityMonth[] = [];
  private maxLayers = 1;
  private palette: CityPalette | null = null;
  private view: CityView = { from: 0, active: -1, hover: -1, highlight: -1, mono: 0, follow: false };

  private cam: Cam | null = null;
  private goal: Cam = { tx: 0, ty: 0, az: 0, el: 0, dist: 100, from: 0, mono: 0, shiftX: 0, shiftY: 0 };
  private userAz = 0;
  private userEl = 0;
  private pointerX = 0;
  private pointerY = 0;

  private width = 1;
  private height = 1;
  private vp = new Float32Array(16);
  private proj = new Float32Array(16);
  private viewM = new Float32Array(16);

  private visible = false;
  private paused = false;
  private reduced = false;
  private destroyed = false;
  private raf = 0;
  private last = 0;
  private time = 0;
  private grow = 0;
  private growStarted = false;
  private dirty = true;

  constructor(
    private canvas: HTMLCanvasElement,
    private mode: CityMode
  ) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: true,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    if (!gl) throw new Error("WebGL unavailable");
    this.gl = gl;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) ?? "shader error");
      }
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(program, 0, "a_pos");
    gl.bindAttribLocation(program, 1, "a_meta");
    gl.bindAttribLocation(program, 2, "a_birth");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "link error");
    }
    this.program = program;
    gl.useProgram(program);
    for (const name of [
      "u_vp", "u_shift", "u_palette", "u_mono", "u_accent", "u_monoMix", "u_time", "u_grow", "u_px",
      "u_twinkle", "u_from", "u_active", "u_hover", "u_hi", "u_fog", "u_additive",
    ]) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
    this.buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    const bytes = STRIDE * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, bytes, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, bytes, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, bytes, 24);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
  }

  setData(months: CityMonth[]) {
    this.months = months;
    const total = months.reduce((sum, m) => sum + m.lanes.reduce((a, b) => a + b, 0), 0);
    const data = new Float32Array((total + months.length * LANES * 4) * STRIDE);
    const span = Math.max(1, months.length - 1);
    let o = 0;
    let maxLayers = 1;
    const push = (x: number, y: number, z: number, month: number, slot: number, seed: number, birth: number) => {
      data[o++] = x; data[o++] = y; data[o++] = z;
      data[o++] = month; data[o++] = slot; data[o++] = seed;
      data[o++] = birth;
    };
    months.forEach((month, i) => {
      const cx = i * MONTH_PITCH;
      const start = (i / span) * 0.8;
      month.lanes.forEach((commits, slot) => {
        const cz = laneZ(slot);
        // The lot: four dim corner marks, so quiet months still read as time.
        for (let k = 0; k < 4; k++) {
          const sx = k % 2 ? 1 : -1;
          const sz = k < 2 ? 1 : -1;
          push(cx + sx * 2.3, 0.02, cz + sz * 2.3, i, GROUND_SLOT, 0, start);
        }
        maxLayers = Math.max(maxLayers, Math.ceil(commits / PER_LAYER));
        for (let k = 0; k < commits; k++) {
          const layer = Math.floor(k / PER_LAYER);
          const r = k % PER_LAYER;
          push(
            cx + (r % FOOT) - (FOOT - 1) / 2,
            layer + 0.5,
            cz + Math.floor(r / FOOT) - (FOOT - 1) / 2,
            i,
            slot,
            hash(o),
            start + Math.min(layer / 40, 1) * 0.14
          );
        }
      });
    });
    this.maxLayers = maxLayers;
    this.count = o / STRIDE;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    this.cam = null;
    this.invalidate();
  }

  setPalette(palette: CityPalette) {
    this.palette = palette;
    this.invalidate();
  }

  setView(view: Partial<CityView>) {
    Object.assign(this.view, view);
    this.invalidate();
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    if (visible) {
      this.last = 0;
      this.invalidate();
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.invalidate();
  }

  setReducedMotion(reduced: boolean) {
    this.reduced = reduced;
    this.invalidate();
  }

  /** Pointer position in -1..1 across the canvas, for the ambient parallax. */
  setPointer(x: number, y: number) {
    this.pointerX = x;
    this.pointerY = y;
    this.invalidate();
  }

  orbit(dAz: number, dEl: number) {
    this.userAz = Math.max(-0.9, Math.min(0.9, this.userAz + dAz));
    this.userEl = Math.max(-0.2, Math.min(0.75, this.userEl + dEl));
    this.invalidate();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    this.width = rect.width || 1;
    this.height = rect.height || 1;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.invalidate();
  }

  /** CSS-pixel position of a world point, or null when behind the camera. */
  project(month: number, y: number, z: number): { x: number; y: number } | null {
    const m = this.vp;
    const x = month * MONTH_PITCH;
    const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw <= 0.01) return null;
    const cam = this.cam ?? this.goal;
    const nx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / cw + cam.shiftX;
    const ny = (m[1] * x + m[5] * y + m[9] * z + m[13]) / cw + cam.shiftY;
    return { x: (nx * 0.5 + 0.5) * this.width, y: (0.5 - ny * 0.5) * this.height };
  }

  /** Month nearest to a point on the canvas (CSS pixels), or -1. */
  pick(px: number, py: number): number {
    let best = -1;
    let bestDistance = 56 * 56;
    const from = Math.max(0, Math.floor(this.view.from));
    for (let i = from; i < this.months.length; i++) {
      const top = Math.max(...this.months[i].lanes) / PER_LAYER;
      for (const [y, z] of [[0, 28], [0, 0], [top * 0.5, 0], [top, 0]] as const) {
        const p = this.project(i, y, z);
        if (!p) continue;
        const d = (p.x - px) ** 2 + (p.y - py) ** 2;
        if (d < bestDistance) {
          bestDistance = d;
          best = i;
        }
      }
    }
    return best;
  }

  /** Front-edge anchor for a month label. */
  labelAnchor(month: number) {
    return this.project(month, 0, ((LANES - 1) / 2) * LANE_PITCH + 6);
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    const lose = this.gl.getExtension("WEBGL_lose_context");
    lose?.loseContext();
  }

  private invalidate() {
    this.dirty = true;
    if (!this.raf && this.visible && !this.destroyed) {
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private computeGoal() {
    const n = this.months.length;
    const view = this.view;
    const aspect = this.width / this.height;
    const tanV = Math.tan(FOV / 2);
    const tanH = tanV * aspect;
    const tall = this.maxLayers;
    const goal = this.goal;
    const last = Math.max(0, n - 1);
    goal.from = view.from;
    goal.mono = view.mono;

    if (this.mode === "ambient") {
      // Stand past the newest month and look back down the years.
      const wide = aspect > 1.25;
      const spanMonths = wide ? 19 : 10;
      goal.dist = Math.max((spanMonths * MONTH_PITCH) / 2 / tanH, (tall * (wide ? 1.9 : 1.55)) / 2 / tanV);
      goal.tx = (last - (wide ? 5 : 3)) * MONTH_PITCH;
      goal.ty = tall * 0.4;
      goal.az = (wide ? 0.62 : 0.52) + this.pointerX * 0.1;
      goal.el = 0.2 - this.pointerY * 0.05;
      goal.shiftX = wide ? 0.36 : 0.08;
      goal.shiftY = wide ? 0.06 : 0.1;
    } else {
      const window = Math.min(n - view.from, 8);
      const width = window * MONTH_PITCH * 0.95 + LANES * LANE_PITCH * 0.6;
      goal.dist = Math.max(width / 2 / tanH, (tall * 1.3 + 8) / 2 / tanV);
      const centre = view.follow && view.active >= 0 ? view.active : (view.from + last) / 2;
      goal.tx = centre * MONTH_PITCH;
      goal.ty = tall * 0.34;
      // Following a month through the full history looks further back down the years.
      goal.az = (view.follow ? 0.74 : 0.46) + this.userAz;
      goal.el = 0.3 + this.userEl;
      goal.shiftX = aspect > 1.25 ? 0.1 : 0.04;
      goal.shiftY = 0.09;
    }
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (this.destroyed || !this.visible) return;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    const still = this.reduced;
    const moving = !still && !this.paused;

    if (this.count > 0 && !this.growStarted) this.growStarted = true;
    if (this.growStarted && this.grow < 1) {
      this.grow = still ? 1 : Math.min(1, this.grow + dt / 2.8);
    }

    this.computeGoal();
    let settled = true;
    if (!this.cam || still) {
      this.cam = { ...this.goal };
    } else {
      const k = 1 - Math.exp(-dt * 4.2);
      for (const key of Object.keys(this.goal) as (keyof Cam)[]) {
        const delta = this.goal[key] - this.cam[key];
        if (Math.abs(delta) > 0.0015) {
          this.cam[key] += delta * k;
          settled = false;
        } else {
          this.cam[key] = this.goal[key];
        }
      }
    }
    const ambientMotion = this.mode === "ambient" && moving;
    if (ambientMotion) this.time += dt;

    this.draw();
    this.dirty = false;
    this.onRender?.();

    if (!settled || this.grow < 1 || ambientMotion) {
      this.raf = requestAnimationFrame(this.frame);
    }
  };

  private draw() {
    const gl = this.gl;
    const cam = this.cam;
    const palette = this.palette;
    if (!cam || !palette) return;
    const u = this.uniforms;
    const drift = this.mode === "ambient" ? Math.sin(this.time * 0.11) * 0.07 : 0;
    const az = cam.az + drift;
    const eye = [
      cam.tx + cam.dist * Math.cos(cam.el) * Math.sin(az),
      cam.ty + cam.dist * Math.sin(cam.el),
      cam.dist * Math.cos(cam.el) * Math.cos(az),
    ];
    lookAt(this.viewM, eye, [cam.tx, cam.ty, 0]);
    perspective(this.proj, FOV, this.width / this.height, 1, 2400);
    multiply(this.vp, this.proj, this.viewM);

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (palette.additive) {
      gl.disable(gl.DEPTH_TEST);
      gl.blendFunc(gl.ONE, gl.ONE);
    } else {
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!this.count) return;

    const flat = new Float32Array(30);
    for (let i = 0; i < 9; i++) flat.set(palette.series[i] ?? palette.series[0], i * 3);
    flat.set(palette.ground, 27);
    gl.uniformMatrix4fv(u.u_vp, false, this.vp);
    gl.uniform2f(u.u_shift, cam.shiftX, cam.shiftY);
    gl.uniform3fv(u.u_palette, flat);
    gl.uniform3fv(u.u_mono, palette.mono);
    gl.uniform3fv(u.u_accent, palette.accent);
    gl.uniform1f(u.u_monoMix, cam.mono);
    gl.uniform1f(u.u_time, this.time);
    gl.uniform1f(u.u_grow, this.grow >= 1 ? 2 : this.grow);
    gl.uniform1f(u.u_px, (0.6 * this.canvas.height) / 2 / Math.tan(FOV / 2));
    gl.uniform1f(u.u_twinkle, this.mode === "ambient" ? 1 : 0);
    gl.uniform1f(u.u_from, cam.from);
    gl.uniform1f(u.u_active, this.view.active);
    gl.uniform1f(u.u_hover, this.view.hover);
    gl.uniform1f(u.u_hi, this.view.highlight);
    gl.uniform2f(u.u_fog, cam.dist * 0.9, cam.dist + (this.mode === "ambient" ? 380 : 300));
    gl.uniform1f(u.u_additive, palette.additive ? 1 : 0);
    gl.drawArrays(gl.POINTS, 0, this.count);
  }
}

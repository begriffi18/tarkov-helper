// Props with real depth, drawn with the same flat shapes as the houses.
import {g} from '../lib/draw.js';
import {CAM, poly, seg3, owAt} from './village.js';

const facing = (n, at) => n[0] * (CAM.p[0] - at[0]) + n[1] * (CAM.p[1] - at[1]) + n[2] * (CAM.p[2] - at[2]) > 0;

// An open wooden crate. It comes in two parts so Ben's hands can go inside:
// the inside and lid are drawn behind him, the outside in front.
export function lootCrate(x, z, rot = 0.3) {
  const w = 0.5, d = 0.31, h = 0.46, t = 0.045, c = Math.cos(rot), s = Math.sin(rot);
  const P = (u, y, v) => [x + u * c - v * s, y, z + u * s + v * c];
  const wall = (u0, v0, u1, v1, col, ow) => poly([P(u0, 0, v0), P(u1, 0, v1), P(u1, h, v1), P(u0, h, v0)], col, ow);
  const inside = () => {
    const ow = owAt([x, h, z]), i = w - t, j = d - t;
    // lid, hinged at the back and tipped open
    const L = (u, k, off = 0) => P(u, h + 0.56 * k + off * 0.3, d + 0.2 * k + off);
    poly([L(-w, 0, t), L(w, 0, t), L(w, 1, t), L(-w, 1, t)], '#4f371f', ow);
    poly([L(-w, 0), L(w, 0), L(w, 1), L(-w, 1)], '#86623a', ow);
    for (const k of [0.33, 0.66]) seg3(L(-w, k), L(w, k), '#3b2917', 0.016);
    for (const u of [-0.34, 0.34]) poly([L(u - 0.045, 0.04), L(u + 0.045, 0.04), L(u + 0.045, 0.96), L(u - 0.045, 0.96)], '#6b4b2a', ow * 0.7);
    poly([L(-w, 1), L(w, 1), L(w, 1, t), L(-w, 1, t)], '#a57c4a', ow * 0.7);
    // the inside, with straw at the bottom
    poly([P(-i, 0.03, -j), P(i, 0.03, -j), P(i, 0.03, j), P(-i, 0.03, j)], '#5d4a24', 0);
    wall(-i, j, i, j, '#4b341d', ow * 0.7);
    wall(-i, -j, -i, j, '#3c2916', ow * 0.7);
    wall(i, -j, i, j, '#432e19', ow * 0.7);
    for (let k = 0; k < 9; k++) seg3(P(-0.38 + k * 0.09, 0.12, 0.1 - (k % 3) * 0.1), P(-0.3 + k * 0.08, 0.24 + (k % 2) * 0.05, 0.12 - (k % 4) * 0.07), k % 2 ? '#b89a55' : '#9c8145', 0.018);
    poly([P(-w, h, d), P(w, h, d), P(i, h, j), P(-i, h, j)], '#a57c4a', ow * 0.7);
  };
  const outside = () => {
    const ow = owAt([x, h, z]), i = w - t, j = d - t;
    const faces = [[-w, -d, -w, d, [-c, 0, -s], '#6f4f2b'], [w, -d, w, d, [c, 0, s], '#6f4f2b'], [-w, -d, w, -d, [s, 0, -c], '#96713f']];
    for (const [u0, v0, u1, v1, n, col] of faces) {
      if (!facing(n, P((u0 + u1) / 2, h / 2, (v0 + v1) / 2))) continue;
      const Q = (k, y) => P(u0 + (u1 - u0) * k, y, v0 + (v1 - v0) * k), edge = 0.09 / Math.hypot(u1 - u0, v1 - v0), dark = col === '#96713f' ? '#7a5830' : '#5a3f22';
      wall(u0, v0, u1, v1, col, ow);
      for (const y of [0.155, 0.305]) seg3(Q(0, y), Q(1, y), '#3b2917', 0.016);
      for (const k of [0, 1 - edge]) {
        poly([Q(k, 0), Q(k + edge, 0), Q(k + edge, h), Q(k, h)], dark, ow * 0.7);
        for (const y of [0.08, 0.23, 0.38]) seg3(Q(k + edge / 2, y), Q(k + edge / 2, y + 0.004), '#c9c4b4', 0.022);
      }
    }
    // the rim shows how thick the boards are
    poly([P(-w, h, d), P(-w, h, -d), P(-i, h, -j), P(-i, h, j)], '#a57c4a', ow * 0.7);
    poly([P(w, h, d), P(w, h, -d), P(i, h, -j), P(i, h, j)], '#a57c4a', ow * 0.7);
    poly([P(-w, h, -d), P(w, h, -d), P(i, h, -j), P(-i, h, -j)], '#b98d57', ow * 0.7);
  };
  return [{x, z, bias: 0.7, fn: inside}, {x, z, bias: -0.9, fn: outside}];
}

// A red wrapped present with a ribbon and bow. y is the height of its middle.
export const GIFT = 0.36;
export function gift(x, y, z, {rot = 0.45, spin = 0, bias = -0.4, size = 1} = {}) {
  const r = GIFT / 2 * size, c = Math.cos(rot), s = Math.sin(rot), cs = Math.cos(spin), ss = Math.sin(spin);
  const turn = ([a, b, e]) => { const u = a * cs - b * ss, v = a * ss + b * cs; return [u * c - e * s, v, u * s + e * c]; };
  const P = (a, b, e) => { const p = turn([a * r, b * r, e * r]); return [x + p[0], y + p[1], z + p[2]]; };
  const shadow = {x, z, bias: 0.3, fn: () => {
    const k = Math.max(0.3, 1 - y * 0.5) * r * 1.5, pts = [];
    for (let i = 0; i < 14; i++) pts.push([x + Math.cos(i / 14 * 6.283) * k, 0.01, z + Math.sin(i / 14 * 6.283) * k]);
    g.save(); g.globalAlpha = 0.18; poly(pts, '#000000', 0, 0); g.restore();
  }};
  const box = {x, z, bias, fn: () => {
    const ow = owAt([x, y, z]);
    // each face: its normal and two directions across it
    const faces = [[[0, 0, -1], [1, 0, 0], [0, 1, 0], '#c62f2a'], [[0, 0, 1], [1, 0, 0], [0, 1, 0], '#c62f2a'], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], '#8f1f1d'],
      [[1, 0, 0], [0, 0, 1], [0, 1, 0], '#8f1f1d'], [[0, 1, 0], [1, 0, 0], [0, 0, 1], '#df4a40'], [[0, -1, 0], [1, 0, 0], [0, 0, 1], '#761917']];
    for (const [n, a, b, col] of faces) {
      if (!facing(turn(n), P(...n))) continue;
      const F = (u, v) => P(...[0, 1, 2].map((i) => n[i] + a[i] * u + b[i] * v));
      poly([F(-1, -1), F(1, -1), F(1, 1), F(-1, 1)], col, ow * 1.3);
      poly([F(-0.17, -1), F(0.17, -1), F(0.17, 1), F(-0.17, 1)], '#ece7d8', ow * 0.6);
      poly([F(-1, -0.17), F(1, -0.17), F(1, 0.17), F(-1, 0.17)], '#ece7d8', ow * 0.6);
    }
    if (!facing(turn([0, 1, 0]), P(0, 1, 0)) && Math.cos(spin) < 0) return;
    for (const k of [-1, 1]) {
      poly([P(0, 1, 0), P(k * 0.35, 1.75, 0.1), P(k * 0.85, 1.7, 0), P(k * 0.8, 1.2, -0.1)], '#f4f0e4', ow);
      poly([P(k * 0.15, 1.12, 0), P(k * 0.42, 1.5, 0.05), P(k * 0.62, 1.4, 0)], '#b9b2a0', 0);
    }
    poly([P(-0.17, 1, -0.1), P(0.17, 1, -0.1), P(0.17, 1.32, -0.1), P(-0.17, 1.32, -0.1)], '#ece7d8', ow * 0.8);
  }};
  return [shadow, box];
}

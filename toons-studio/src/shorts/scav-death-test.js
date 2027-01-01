// Every stage of the scav death on one sheet, and the same fall at normal speed. Not a short.
import {g, line} from '../lib/draw.js';
import {santa} from '../characters/santa.js';
import {POSES} from '../characters/ben.js';
import {scavDeath, scavPitch, scavCrawl, scavSlide} from '../characters/scav-death.js';
import {drawScav} from '../characters/scavs.js';
import {W, H, clamp, ease} from '../lib/fx.js';

export const DUR = 4;
const STAGES = [0, 0.07, 0.24, 0.42, 0.64, 0.86, 0.98, 1.18, 1.55];
const gear = {hat: true, beard: true, bag: true, dead: true};

function back() {
  g.fillStyle = '#a9a79f';
  g.fillRect(0, 0, W, H);
}
export function deathSheet() {
  g.save();
  back();
  STAGES.concat('flat').forEach((t, i) => {
    const flat = t === 'flat';
    g.save();
    g.translate(80 + (i % 5) * 245, i < 5 ? 330 : 680);
    g.scale(0.62, 0.62);
    line([[-100, 3], [260, 3]], 3, '#77756e');
    santa(0, 0, flat ? scavDeath(2, {flat: 1}) : scavDeath(t, {from: POSES.ready}), {...gear, dead: i > 0, bag: !flat});
    g.restore();
  });
  g.restore();
}
export function draw(t) {
  g.save();
  back();
  line([[0, 603], [W, 603]], 3, '#77756e');
  const u = t % 2, hit = 0.3;
  const q = u < hit ? POSES.ready : scavDeath(u - hit, {from: POSES.ready, flat: t < 2 ? 0 : ease(clamp((u - hit - 0.86) / 0.3))});
  santa(560, 600, q, {...gear, dead: u >= hit, bag: t < 2});
  g.restore();
}
// The three ordinary scavs and their own ways of dying.
export function scavSheet() {
  g.save();
  back();
  const row = [['worker', POSES.ready, {}], ['masked', POSES.ready, {}], ['butcher', POSES.ready, {}], ['worker', scavDeath(2, {flat: 1}), {dead: true, hatOff: true}],
    ...[0.09, 0.3, 0.55, 0.85, 1.15].map((t) => ['butcher', scavPitch(t), {wide: true}]), ['butcher', scavCrawl(0.25), {wide: true, hatOff: true}],
    ...[0.07, 0.55, 1.1, 1.62, 2.1].map((t) => ['masked', scavSlide(t), {dead: t > 1.5}])];
  row.forEach(([kind, q, f], i) => {
    g.save();
    g.translate(80 + (i % 5) * 250, 225 + Math.floor(i / 5) * 235);
    g.scale(0.5, 0.5);
    line([[-100, 3], [300, 3]], 3, '#77756e');
    drawScav(kind, q, f);
    g.restore();
  });
  g.restore();
}

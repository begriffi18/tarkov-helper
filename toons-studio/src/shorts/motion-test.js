// A test reel for Ben's walk and run. Not a short: nothing here changes Ben vs Santa.
import {g, line} from '../lib/draw.js';
import {drawBen} from '../characters/ben.js';
import {walk, run, cyclesPerSecond, stride} from '../characters/skeleton.js';
import {W, H, clamp, ease} from '../lib/fx.js';
import {UNIT, ground, scene, setCam, setNow} from '../sets/village.js';

export const DUR = 7;

export function draw(t) {
  setNow(t);
  g.save();
  const running = t >= 4;
  const kind = running ? 'run' : 'walk';
  const cycles = (running ? t - 4 : t) * cyclesPerSecond(kind);
  const walked = 4 * cyclesPerSecond('walk') * stride('walk') * UNIT;
  const x = -10 + (running ? walked + cycles * stride('run') * UNIT : cycles * stride('walk') * UNIT);
  setCam(x + 0.3, 1.0, 8.6, 4.6, 0.07, 0);
  scene([ground(x, 8.6, () => drawBen(0, 0, 1, (running ? run : walk)(cycles), {happy: !running, angry: running}))]);
  g.restore();
}

// Eight drawings from each cycle, for checking poses.
export function poses() {
  g.save();
  g.fillStyle = '#a9a79f';
  g.fillRect(0, 0, W, H);
  [['walk', walk, 290], ['run', run, 650]].forEach(([, cycle, y]) => {
    line([[20, y + 3], [W - 20, y + 3]], 2, '#77756e');
    for (let i = 0; i < 8; i++) drawBen(90 + i * 156, y, 0.56, cycle(i / 8), {}, {noShadow: true});
  });
  g.restore();
}

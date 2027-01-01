// Heads. side(f) faces right and back() is seen from behind, both around 0,0. f is the face he makes.
// beardAt and hatAt are where Santa's beard and hat sit on each head.
import {g,path,fill,shape,line} from '../lib/draw.js';
import {C} from './cloth.js';

function ben(f){
 // back hair
 shape(path(f.trim?[[-27,6],[-33,-22,-26,-38],[-16,-50,10,-48],[30,-46,32,-32],[-6,-20],[-20,10]]:[[-30,6],[-42,-24,-28,-40],[-18,-58,10,-54],[32,-52,36,-32],[-6,-20],[-20,10]]),C.HAIR);
 const face=path([[-25,-22],[-28,-44,4,-44],[30,-44,31,-18],[32,-6],[33,4,32,14],[31,27,21,35],[14,41,4,39],[-10,35,-18,20],[-26,8]]);shape(face,C.SKIN);
 g.save();g.clip(face);g.fillStyle=C.SKIND;g.fill(path([[-34,-44],[-12,-30],[-14,0,-14,8],[-10,26,8,40],[-34,44]]));g.fillStyle='rgba(95,62,45,.16)';g.fill(path([[-16,14],[2,22,20,16],[34,18],[30,44],[-4,44]]));
 if(f.grim){g.fillStyle='rgba(58,38,32,.34)';g.fill(path([[-20,12],[-2,16,6,15],[18,10,34,15],[30,44],[-6,44]]));g.fillStyle='rgba(52,30,34,.3)';g.fill(path([[-6,-2],[4,7,12,-1],[4,2,-6,-2]]));g.fill(path([[15,-2],[22,6,30,-2],[22,2,15,-2]]));g.fillStyle='rgba(48,40,32,.3)';g.fill(path([[-14,2],[-4,4,-2,14],[-10,16,-14,2]]));g.fill(path([[2,-34],[14,-38,20,-30],[10,-26,2,-34]]))}
 g.restore();
 // ear
 shape(path([[-13,-7],[-24,-14,-25,0],[-25,14,-12,13]]),C.SKIN);line([[-19,-4],[-13,0,-17,7]],1.8);
 // eyes
 const wide=f.wide?1:0,happy=f.happy?1:0;
 for(const [x,w] of [[3,7.6],[22,6]]){if(happy){line([[x-w,-4],[x,-11,x+w,-4]],3)}else{const lid=f.grim?3:0,e=path([[x-w,-5],[x,-10-wide*6+lid,x+w,-6],[x,1+wide*4-lid*.4,x-w,-5]]);shape(e,f.grim?'#d6d0c4':'#fff');fill(path([[x+1,-6.5-wide],[x+4.5,-5,x+1,-1],[x-2.5,-5,x+1,-6.5-wide]]),'#2c3f4d');line([[x-w-1,-5],[x,-11.5-wide*6,x+w+1,-6.5]],3)}}
 const a=f.angry?1:f.grim?.7:0,up=wide*5;line([[-2,-16-up-a*2],[4,-19-up,11,-15-up+a*4]],5,'#4a2c19');line([[19,-15-up+a*4],[23,-18-up,28,-17-up-a]],4.4,'#4a2c19');
 line([[17,-6],[22,4,27,10],[18,13]],2.4);
 if(f.shout){const m=path([[6,21],[18,17,28,20],[24,36,15,35],[7,32,6,21]]);shape(m,'#5b1d1b');fill(path([[9,21.5],[18,19,26,21],[23,25],[11,25]]),'#fff')}else if(wide)shape(path([[13,22],[21,19,22,27],[17,34,12,28]]),'#5b1d1b');else if(happy){const m=path([[7,21],[18,25,28,19],[22,33,7,21]]);shape(m,'#fff')}else if(f.grit){const m=path([[8,20],[18,16,28,19],[28,25],[18,27,9,27]]);shape(m,'#d8d2c2');line([[9,23.5],[18,21,28,22]],1.6);for(const x of [13,18,23])line([[x,19],[x,26]],1.2)}else if(f.grim)line([[9,27],[17,21,28,26]],3);else line([[10,25],[17,22,27,24]],2.8);
 if(f.covered)return; // a hat hides the rest
 if(f.trim){ // the same swept cut, lying flatter
  const low=path([[-27,4],[-33,-18],[-36,-37,-22,-45],[-11,-55,8,-54],[21,-59,33,-50],[41,-45,36,-35],[41,-30,33,-26],[28,-34,20,-33],[8,-26,-2,-31],[-10,-22,-13,-12],[-16,4],[-22,-4]]);shape(low,C.HAIR);
  g.save();g.clip(low);fill(path([[-8,-51],[14,-58,34,-47],[18,-51,0,-44]]),C.HAIRL);g.restore();
  line([[-26,-28],[-14,-46,6,-47]],2.2,'#3f2616');line([[-17,-28],[-2,-42,20,-44]],2.2,'#3f2616');line([[9,-38],[22,-41,32,-35]],2.2,'#3f2616');return}
 // thick swept hair with a quiff
 const top=path([[-27,4],[-36,-18],[-40,-40,-22,-50],[-14,-64,8,-62],[22,-70,36,-58],[48,-52,40,-38],[46,-32,36,-26],[30,-36,20,-34],[8,-26,-2,-32],[-10,-22,-13,-12],[-16,4],[-22,-4]]);shape(top,C.HAIR);
 g.save();g.clip(top);fill(path([[-10,-58],[14,-68,38,-54],[18,-58,0,-50]]),C.HAIRL);g.restore();
 line([[-28,-30],[-14,-52,8,-54]],2.2,'#3f2616');line([[-18,-30],[-2,-48,22,-50]],2.2,'#3f2616');line([[8,-42],[24,-46,36,-38]],2.2,'#3f2616');
 }
function benBack(f) {
  // ears and the back of the neck, then his thick hair with the quiff showing over the top
  for (const s of [-1, 1]) {
    shape(path([[s * 27, -8], [s * 40, -14, s * 38, 0], [s * 36, 13, s * 27, 11]]), C.SKIN);
    line([[s * 32, -5], [s * 35, 0, s * 31, 6]], 1.8);
  }
  shape(path([[-25, 2], [-24, 26, -17, 40], [17, 40], [24, 26, 25, 2]]), C.SKIND);
  if (f.covered) { shape(path([[-29, 6], [-34, -24, -28, -42], [28, -42], [34, -10, 29, 6], [15, 23], [5, 24], [-5, 24], [-16, 23], [-25, 20, -29, 6]]), C.HAIR); return; }
  if (f.trim) {
    const low = path([[-28, 6], [-34, -24, -27, -39], [-19, -53, 0, -53], [14, -59, 27, -50], [36, -42, 31, -30], [33, -10, 28, 6], [24, 17, 15, 19], [9, 15, 5, 21], [0, 16, -5, 21], [-10, 15, -16, 19], [-24, 17, -28, 6]]);
    shape(low, C.HAIR);
    g.save();
    g.clip(low);
    fill(path([[-12, -50], [10, -60, 30, -45], [13, -49, -3, -41]]), C.HAIRL);
    g.restore();
    for (const l of [[[-18, -36], [-23, -12, -16, 8]], [[-7, -41], [-10, -14, -6, 11]], [[6, -41], [8, -14, 5, 11]], [[18, -37], [23, -12, 16, 8]]]) line(l, 2.2, '#3f2616');
    return;
  }
  const hair = path([[-29, 6], [-38, -24, -30, -42], [-22, -60, 0, -60], [14, -70, 30, -58], [42, -48, 34, -32], [36, -10, 29, 6], [25, 20, 15, 23], [9, 18, 5, 26], [0, 19, -5, 26], [-10, 18, -16, 23], [-25, 20, -29, 6]]);
  shape(hair, C.HAIR);
  g.save();
  g.clip(hair);
  fill(path([[-14, -56], [10, -70, 34, -52], [14, -56, -4, -46]]), C.HAIRL);
  g.restore();
  for (const l of [[[-20, -40], [-26, -12, -17, 10]], [[-8, -46], [-12, -14, -6, 14]], [[6, -46], [8, -14, 5, 14]], [[20, -42], [26, -12, 17, 10]], [[-12, -52], [8, -60, 28, -48]]]) line(l, 2.2, '#3f2616');
}

function gasmask(f){
 shape(path([[-28,-18],[-30,-44,2,-46],[32,-46,33,-16],[34,8,28,26],[16,40,0,38],[-22,32,-26,10]]),'#d9a882');
 shape(path([[-8,-24],[14,-36,32,-20],[40,4,34,22],[24,40,8,36],[-10,28,-8,-24]]),'#34372f');line([[-8,-12],[-28,-8]],6,'#1f211d');
 for(const [x,r] of [[4,11],[27,9]]){const o=new Path2D();o.arc(x,-9,r,0,7);shape(o,'#7b7f6d');const i=new Path2D();i.arc(x,-9,r-4,0,7);fill(i,f.grim&&f.dead?'#1b2125':'#8fb0bb');if(f.dead&&f.grim){line([[x-2,-15],[x+1,-9],[x-4,-3]],1.4,'#aab4b8');line([[x+1,-9],[x+7,-11]],1.4,'#aab4b8')}else if(f.dead){line([[x-4,-13],[x+4,-5]],2.6);line([[x+4,-13],[x-4,-5]],2.6)}else line([[x-3,-11],[x,-13]],2,'#fff')}
 const k=new Path2D();k.arc(36,18,15,0,7);shape(k,'#626a39');const k2=new Path2D();k2.arc(36,18,7,0,7);shape(k2,'#868c58');
 }


// The ordinary scav face, unshaven.
function scav(f) {
  const shapeOf = path([[-26, -20], [-30, -46, 4, -47], [31, -47, 32, -18], [34, -4], [35, 8, 33, 16], [31, 30, 20, 38], [12, 44, 2, 41], [-13, 36, -20, 20], [-28, 6]]);
  shape(shapeOf, C.FACE);
  g.save();
  g.clip(shapeOf);
  fill(path([[-34, -48], [-13, -30], [-15, 0, -14, 8], [-10, 28, 8, 44], [-34, 46]]), C.FACED);
  fill(path([[-34, -50], [6, -58, 38, -46], [30, -34, 6, -36], [-10, -34, -14, -8], [-34, 0]]), 'rgba(50,36,28,.55)');
  fill(path([[-22, 8], [-4, 12, 8, 14], [20, 10, 36, 16], [32, 46], [-10, 46]]), C.BEARD);
  fill(path([[-7, -1], [4, 8, 13, 0], [4, 3, -7, -1]]), 'rgba(60,30,40,.4)');
  g.restore();
  shape(path([[-13, -7], [-24, -14, -25, 0], [-25, 14, -12, 13]]), C.FACE);
  eyes(f);
  line([[18, -8], [25, 2, 30, 11], [19, 14]], 2.4);
  if (f.dead) { shape(path([[9, 24], [18, 20, 27, 24], [23, 34, 12, 33]]), '#3d1414'); }
  else if (f.wide) { shape(path([[8, 21], [18, 17, 28, 21], [25, 37, 14, 36]]), '#4b1716'); fill(path([[11, 22], [18, 20, 26, 22], [24, 25], [13, 25]]), '#c9bfa6'); }
  else { shape(path([[8, 21], [18, 18, 28, 20], [27, 27], [18, 29, 9, 28]]), '#c9bfa6'); line([[9, 24.5], [18, 22, 28, 24]], 1.6); }
}
function eyes(f) {
  for (const [x, w] of [[3, 7.6], [22, 6]]) {
    const o = f.wide ? 4 : 0;
    shape(path([[x - w, -5], [x, -9 - o, x + w, -6], [x, 1 + o * 0.5, x - w, -5]]), f.dead ? '#b9b0a4' : '#d8d2c6');
    if (f.dead) fill(path([[x - 1, -8], [x + 2.6, -7, x, -4], [x - 3, -5, x - 1, -8]]), '#6b6f70');
    else fill(path([[x + 1, -7], [x + 4.4, -5, x + 1, -1], [x - 2.4, -5, x + 1, -7]]), '#1f1c1a');
    line([[x - w - 1, -5], [x, -10 - o, x + w + 1, -6.5]], 3);
  }
  const u = f.wide ? 5 : 0;
  line([[-3, -18 - u], [4, -17 - u, 11, -12 - u]], 5, '#33241b');
  line([[18, -12 - u], [23, -16 - u, 29, -18 - u]], 4.4, '#33241b');
}

function balaclava(f) {
  shape(path([[-28, -14], [-34, -48, 4, -50], [37, -50, 36, -16], [38, 4, 34, 24], [26, 45, 6, 45], [-20, 40, -26, 12]]), C.MASK);
  line([[-20, -30], [-10, -44, 8, -45]], 2.4, C.MASKL);
  for (const y of [20, 29, 38]) line([[-16, y], [2, y + 5, 12, y + 3]], 1.8, C.MASKD);
  shape(path([[-7, -13], [12, -24, 32, -14], [34, -4], [14, 5, -7, -1]]), C.FACE);
  eyes(f);
  line([[20, 1], [27, 5, 30, 11]], 2.2, '#17181a');
  shape(path([[9, 22], [18, 18, 28, 21], [26, f.wide || f.dead ? 35 : 28, 12, f.wide || f.dead ? 34 : 28]]), f.wide || f.dead ? '#4b1716' : '#c9bfa6');
}

// Cropped hair from behind, for everyone but Ben.
function cropBack() {
  for (const s of [-1, 1]) {
    shape(path([[s * 27, -8], [s * 40, -14, s * 38, 0], [s * 36, 13, s * 27, 11]]), C.FACE);
    line([[s * 32, -5], [s * 35, 0, s * 31, 6]], 1.8);
  }
  shape(path([[-25, 2], [-24, 26, -17, 40], [17, 40], [24, 26, 25, 2]]), C.FACED);
  const skull = path([[-29, 4], [-38, -30, -24, -46], [0, -60, 24, -46], [38, -30, 29, 4], [22, 22, 0, 22], [-22, 22, -29, 4]]);
  shape(skull, C.FACE);
  g.save();
  g.clip(skull);
  fill(path([[-40, -60], [40, -60], [40, -2], [20, 14, 0, 12], [-20, 14, -40, -2]]), 'rgba(50,36,28,.6)');
  g.restore();
}
function balaclavaBack() {
  shape(path([[-31, 0], [-40, -32, -24, -48], [0, -62, 24, -48], [40, -32, 31, 0], [28, 26, 23, 42], [-23, 42], [-28, 26, -31, 0]]), C.MASK);
  line([[0, -52], [3, -10, 0, 38]], 2, C.MASKD);
  for (const y of [20, 30]) line([[-20, y], [0, y + 5, 20, y]], 1.8, C.MASKD);
}
function gasmaskBack() {
  cropBack();
  for (const y of [-26, -2]) line([[-32, y], [0, y + 8, 32, y]], 7, '#1f211d');
}
// A contractor: full beard and dark glasses.
function operator(f) {
  scav(f);
  const hair = path([[-18, 2], [-10, 12, 2, 13], [12, 10, 20, 15], [28, 13, 33, 16], [34, 32, 22, 43], [10, 52, 0, 45], [-14, 38, -20, 20]]);
  shape(hair, C.BEARDC);
  for (const [a, b, c, d] of [[-8, 20, -2, 34], [4, 32, 8, 43], [18, 33, 18, 42], [27, 24, 26, 34]]) line([[a, b], [c, d]], 1.8, C.BEARDL);
  if (f.wide || f.dead || f.shout) shape(path([[11, 22], [20, 18, 28, 22], [25, 33, 14, 32]]), '#4b1716');
  else line([[12, 25], [20, 22, 29, 24]], 3.4, '#5b2f28');
  if (f.dead) return; // the glasses come off so his eyes show
  line([[-14, -9], [-2, -9]], 5);
  shape(path([[-4, -13], [6, -16, 14, -12], [15, 1, 5, 3], [-4, 1, -4, -13]]), '#23282c');
  shape(path([[17, -12], [24, -15, 32, -12], [32, 0, 24, 2], [17, 0, 17, -12]]), '#23282c');
  line([[0, -9], [5, -11]], 2, '#7f919a'); line([[20, -9], [24, -11]], 2, '#7f919a');
}

export const HEADS = {
  ben: {side: ben, back: benBack, beardAt: [8, 30, 0.8], hatAt: [0, -42]},
  // Ben with flatter hair
  benTrim: {side: (f) => ben({...f, trim: true}), back: (f) => benBack({...f, trim: true}), beardAt: [8, 30, 0.8], hatAt: [0, -42]},
  gasmask: {side: gasmask, back: gasmaskBack, beardAt: [-2, 30, 0.9], hatAt: [0, -38]},
  scav: {side: scav, back: cropBack, beardAt: [8, 32, 0.8], hatAt: [0, -40]},
  balaclava: {side: balaclava, back: balaclavaBack, beardAt: [8, 32, 0.8], hatAt: [0, -42]},
  operator: {side: operator, back: cropBack, beardAt: [8, 32, 0.8], hatAt: [0, -40]},
};

// What he carries on his back.
import {g,INK,OL,add,sub,norm,perp,path,ink,fill,shape,union,line} from '../lib/draw.js';
import {C} from './cloth.js';
import {blot} from './headwear.js';

// Santa's bag: a tall red hiking pack with a pale lid and grey straps.
export function bag(x,y,s,ang=0,bloody=false){g.save();g.translate(x,y);g.rotate(ang);g.scale(s,s);const G='#c9cdca',GD='#8f9592';
 const body=path([[-34,-78],[-62,-64,-64,-10],[-70,50,-58,86],[-48,106,-10,104],[34,104,42,84],[52,30,46,-30],[44,-72,16,-84]]);union([[body,'#b7281f','#7c1a15']]);
 g.save();g.clip(body);fill(path([[-18,-80],[10,-70],[6,48],[-26,52],[-34,-30]]),'#aeb3b0');g.restore();ink(body,OL);
 const lid=path([[-46,-70],[-46,-108,-6,-116],[34,-118,42,-88],[46,-70,30,-62],[-6,-76,-46,-70]]);union([[lid,'#e3e2dd','#b9b8b2']]);shape(path([[-48,-74],[-8,-84,34,-68],[30,-52],[-10,-68,-46,-56]]),'#b7281f');
 for(const px of [-30,14]){line([[px,-62],[px-3,96]],9,INK);line([[px,-62],[px-3,96]],5,G);for(const by of [-52,46])shape(path([[px-9,by],[px+7,by],[px+6,by+16],[px-8,by+16]]),'#232426')}
 for(const [yy,c] of [[-22,G],[50,GD]]){line([[-64,yy],[-10,yy+10,46,yy]],10,INK);line([[-64,yy],[-10,yy+10,46,yy]],6,c)}
 line([[30,-48],[30,0]],3,GD);const dot=new Path2D();dot.arc(30,3,3.5,0,7);fill(dot,INK);line([[-34,86],[-20,72],[-10,82],[0,70],[14,86]],2.4,'#e0b6b0');
 if(bloody){g.save();g.clip(body);for(const [bx,by,r,k] of [[26,-30,17,1],[8,-42,9,2],[30,-2,10,3],[-8,-20,7,4],[18,18,5,5],[-24,28,6,6],[34,40,8,7],[-40,-36,5,8],[2,60,4,9]])blot(bx,by,r,k,'#560b0b');for(const [bx,by,l] of [[24,-20,42],[31,0,34],[8,-38,22]])line([[bx,by],[bx+1,by+l]],3.4,'#560b0b');g.restore()}g.restore()}
export function straps(q){const d=norm(sub(q.hip,q.neck)),n=perp(d),L=Math.hypot(...sub(q.hip,q.neck)),P=(t,x)=>add(add(q.neck,d,t*L),n,-x);
 const band=(pts,w,c)=>{line(pts,w+6,INK);line(pts,w,c)};
 band([P(.06,-32),[...P(-.04,26),...P(.22,30)],[...P(.45,26),...P(.62,-20)]],15,'#b7281f');band([P(.06,-32),[...P(-.04,26),...P(.22,30)],[...P(.45,26),...P(.62,-20)]],4,'#d6d8d5');
 band([P(.3,30),P(.3,46)],6,'#d6d8d5');band([P(.8,-36),[...P(.84,0),...P(.8,36)]],10,'#d6d8d5');shape(path([P(.77,8),P(.77,22),P(.85,22),P(.85,8)]),'#232426')}


// Ben's own olive pack, hung from its top corner at b.
export function smallPack(b,ang=0,k=1,c='#6f6444',d='#544b33'){g.save();g.translate(...b);g.rotate(ang);g.scale(k,k);union([[path([[0,0],[-30,8],[-44,50,-22,76],[8,70]]),c,d]]);line([[-30,30],[0,26]],2.4);g.restore()}

export const PACKS={
 small:{side:(b,ang,k)=>smallPack(b,ang,k,C.PACK,C.PACKD),back(P){
  const pack = path([P(0.13, -29), [...P(0.06, 0), ...P(0.13, 29)], [...P(0.4, 39), ...P(0.74, 35)], [...P(0.82, 0), ...P(0.74, -35)], [...P(0.4, -39), ...P(0.13, -29)]]);
  for (const x of [-1, 1]) line([P(0.0, x * 27), P(0.16, x * 25)], 9, INK), line([P(0.0, x * 27), P(0.16, x * 25)], 5, C.PACKD);
  union([[pack, C.PACK, C.PACKD]]);
  shape(path([P(0.45, -25), P(0.45, 25), [...P(0.62, 28), ...P(0.72, 24)], [...P(0.76, 0), ...P(0.72, -24)], [...P(0.62, -28), ...P(0.45, -25)]]), C.PACK);
  shape(path([P(0.12, -31), [...P(0.04, 0), ...P(0.12, 31)], P(0.33, 34), [...P(0.4, 0), ...P(0.33, -34)]]), C.PACKL);
  for (const x of [-15, 15]) line([P(0.26, x), P(0.5, x)], 6, INK), line([P(0.26, x), P(0.49, x)], 3, C.PACKD), shape(path([P(0.4, x - 5), P(0.4, x + 5), P(0.46, x + 5), P(0.46, x - 5)]), '#8b8d92');
  line([P(0.06, -8), [...P(-0.02, 0), ...P(0.06, 8)]], 4);
 }}};

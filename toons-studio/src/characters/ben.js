import {g,INK,OL,add,sub,norm,perp,mix,seg,path,ink,fill,shape,union,line} from '../lib/draw.js';
import {W,lerp} from '../lib/fx.js';
import {akm} from '../lib/guns.js';
export let SKIN='#e9b992',SKIND='#cc9270',HAIR='#6b4228',HAIRL='#8d5c38',VEST='#33343a',VESTD='#222327',VESTL='#4b4d55',PANTS='#3d434b',PANTSD='#2b3037',BOOT='#2a2624',GLOVE='#d8d4c6',GLOVED='#b0ab9b';
export const plaid=()=>{const c=document.createElement('canvas');c.width=c.height=26;const x=c.getContext('2d');x.fillStyle='#b23a2e';x.fillRect(0,0,26,26);x.fillStyle='rgba(30,10,10,.55)';x.fillRect(3,0,9,26);x.fillRect(0,3,26,9);x.fillStyle='rgba(255,170,140,.45)';x.fillRect(19,0,2,26);x.fillRect(0,19,26,2);return g.createPattern(c,'repeat')};
// cleanKnee keeps the knee crease on the thigh, so it can't poke out of a bent leg.
export function leg(hip,knee,ankle,toe,far,cleanKnee){const c=far?PANTSD:PANTS,sh=far?'#20242a':PANTSD;
 union([[seg(hip,knee,27,27,18),c,sh],[seg(knee,ankle,19,19,13),c,sh]]);
 // knee patch, cargo pocket, creases
 const d=norm(sub(ankle,knee)),n=perp(d);shape(path([add(add(knee,n,13),d,-8),add(add(knee,n,-13),d,-6),add(add(knee,n,-12),d,26),add(add(knee,n,11),d,24)]),far?'#1f2226':'#2a2d32');
 const t=norm(sub(knee,hip)),m=perp(t),a=mix(hip,knee,.45),k=far?-1:1;shape(path([add(a,m,8*k),add(a,m,26*k),add(add(a,m,24*k),t,30),add(add(a,m,7*k),t,32)]),c);line([add(add(a,m,8*k),t,7),add(add(a,m,25*k),t,6)],2);
 const cd=cleanKnee?t:d,cn=cleanKnee?m:n;line([add(add(knee,cn,-14),cd,-20),add(knee,cd,-12)],2);line([add(add(ankle,d,-20),n,10),add(add(ankle,d,-13),n,-6)],2);
 // boot
 const f=norm(sub(toe,ankle)),u=norm(sub(knee,ankle));const boot=path([add(add(ankle,u,20),f,-15),add(add(ankle,u,20),f,13),[...add(add(ankle,f,18),u,6),...add(toe,u,9)],[...add(add(toe,f,12),u,2),...add(toe,u,-10)],add(add(ankle,f,-13),u,-14),[...add(add(ankle,f,-22),u,-6),...add(add(ankle,u,20),f,-15)]]);
 union([[boot,far?'#1e1b1a':BOOT,'#161413']]);line([add(add(ankle,f,-14),u,-10),add(add(toe,f,6),u,-6)],3,'#4a4440');for(let i=0;i<3;i++)line([add(add(ankle,f,2+i*7),u,13-i*4),add(add(ankle,f,12+i*7),u,9-i*4)],2,'#77706a')}

export function glove(w,dir,far,open){const d=norm(dir),n=perp(d),k=open?.82:1,P=(x,y)=>add(add(w,d,x*k),n,y*k),c=far?GLOVED:GLOVE;
 if(open){const q=.86;w=add(w,d,0);const f=[];for(let i=0;i<4;i++)f.push([seg(P(14,-11+i*7.4),P(32-Math.abs(i-1.5)*3,-15+i*10),4.6,4.4,3.8),c]);union([[seg(P(-2,0),P(16,0),11,13,13),c,GLOVED],...f,[seg(P(6,10),P(16,24),5.5,5,4),c]]);}
 else{union([[path([P(-3,-12),P(17,-15),[...P(29,-13),...P(28,0)],[...P(29,15),...P(16,15)],P(-3,11)]),c,GLOVED]]);for(const y of [-6,1,8])line([P(19,y),P(27,y)],1.8);line([P(5,13),[...P(17,6),...P(15,-3)]],2)}
 shape(seg(P(-9,0),P(1,0),12,12.5,13),far?'#8f8a7c':'#bdb8a8')}
// Lock a fabric pattern to a bone, so it moves and turns with the body instead of staying put on screen.
export function pin(cloth,a,b){if(cloth&&cloth.setTransform)cloth.setTransform(new DOMMatrix().translate(a[0],a[1]).rotate(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI))}
export function arm(sh,el,wr,far,o={}){const sleeve=g.__pl;
 const upper=()=>pin(sleeve,sh,el),lower=()=>pin(sleeve,el,wr);
 const d=norm(sub(wr,el));const skin=far?SKIND:SKIN;
 union([[seg(mix(el,wr,.1),wr,12.5,13,9),skin,SKIND]]);
 union([[seg(sh,el,21,20,14),sleeve,'rgba(40,8,8,.45)',upper],[seg(el,mix(el,wr,.28),14,14.5,13),sleeve,'rgba(40,8,8,.45)',lower]]);
 if(far){g.save();g.fillStyle='rgba(20,10,20,.22)';g.fill(seg(sh,el,21,20,14));g.restore()}
 // rolled cuff
 lower();shape(seg(mix(el,wr,.24),mix(el,wr,.36),15,15.5,14),sleeve);line([add(mix(el,wr,.3),perp(d),13),add(mix(el,wr,.3),perp(d),-13)],2);
 if(o.band){const u=norm(sub(el,sh)),n=perp(u),a=mix(sh,el,.54),b=mix(sh,el,.82);shape(path([add(a,n,19.5),[...add(mix(a,b,.5),u,6),...add(a,n,-19.5)],add(b,n,-17),[...add(mix(a,b,.5),u,20),...add(b,n,17)]]),'#c2983f');const m=mix(a,b,.55);shape(path([add(add(m,n,8),u,-7),add(add(m,n,-7),u,-6),add(add(m,n,-6),u,7),add(add(m,n,8),u,6)]),'#e5dfcd')}
 if(o.watch){shape(seg(mix(el,wr,.8),mix(el,wr,.93),11.5,11.5,11),'#23252a');shape(seg(mix(el,wr,.84),mix(el,wr,.89),5,5,5),'#66727c')}
 glove(wr,o.hand||d,far,o.open)}

// Head drawn facing right, centred on c.
export function head(c,tilt,f={}){if(f.mask)return maskHead(c,tilt,f);g.save();g.translate(...c);g.rotate(tilt||0);
 // back hair
 shape(path([[-30,6],[-42,-24,-28,-40],[-18,-58,10,-54],[32,-52,36,-32],[-6,-20],[-20,10]]),HAIR);
 const face=path([[-25,-22],[-28,-44,4,-44],[30,-44,31,-18],[32,-6],[33,4,32,14],[31,27,21,35],[14,41,4,39],[-10,35,-18,20],[-26,8]]);shape(face,SKIN);
 g.save();g.clip(face);g.fillStyle=SKIND;g.fill(path([[-34,-44],[-12,-30],[-14,0,-14,8],[-10,26,8,40],[-34,44]]));g.fillStyle='rgba(95,62,45,.16)';g.fill(path([[-16,14],[2,22,20,16],[34,18],[30,44],[-4,44]]));
 if(f.grim){g.fillStyle='rgba(58,38,32,.34)';g.fill(path([[-20,12],[-2,16,6,15],[18,10,34,15],[30,44],[-6,44]]));g.fillStyle='rgba(52,30,34,.3)';g.fill(path([[-6,-2],[4,7,12,-1],[4,2,-6,-2]]));g.fill(path([[15,-2],[22,6,30,-2],[22,2,15,-2]]));g.fillStyle='rgba(48,40,32,.3)';g.fill(path([[-14,2],[-4,4,-2,14],[-10,16,-14,2]]));g.fill(path([[2,-34],[14,-38,20,-30],[10,-26,2,-34]]))}
 g.restore();
 // ear
 shape(path([[-13,-7],[-24,-14,-25,0],[-25,14,-12,13]]),SKIN);line([[-19,-4],[-13,0,-17,7]],1.8);
 // eyes
 const wide=f.wide?1:0,happy=f.happy?1:0;
 for(const [x,w] of [[3,7.6],[22,6]]){if(happy){line([[x-w,-4],[x,-11,x+w,-4]],3)}else{const lid=f.grim?3:0,e=path([[x-w,-5],[x,-10-wide*6+lid,x+w,-6],[x,1+wide*4-lid*.4,x-w,-5]]);shape(e,f.grim?'#d6d0c4':'#fff');fill(path([[x+1,-6.5-wide],[x+4.5,-5,x+1,-1],[x-2.5,-5,x+1,-6.5-wide]]),'#2c3f4d');line([[x-w-1,-5],[x,-11.5-wide*6,x+w+1,-6.5]],3)}}
 const a=f.angry?1:f.grim?.7:0,up=wide*5;line([[-2,-16-up-a*2],[4,-19-up,11,-15-up+a*4]],5,'#4a2c19');line([[19,-15-up+a*4],[23,-18-up,28,-17-up-a]],4.4,'#4a2c19');
 line([[17,-6],[22,4,27,10],[18,13]],2.4);
 if(f.shout){const m=path([[6,21],[18,17,28,20],[24,36,15,35],[7,32,6,21]]);shape(m,'#5b1d1b');fill(path([[9,21.5],[18,19,26,21],[23,25],[11,25]]),'#fff')}else if(wide)shape(path([[13,22],[21,19,22,27],[17,34,12,28]]),'#5b1d1b');else if(happy){const m=path([[7,21],[18,25,28,19],[22,33,7,21]]);shape(m,'#fff')}else if(f.grit){const m=path([[8,20],[18,16,28,19],[28,25],[18,27,9,27]]);shape(m,'#d8d2c2');line([[9,23.5],[18,21,28,22]],1.6);for(const x of [13,18,23])line([[x,19],[x,26]],1.2)}else if(f.grim)line([[9,27],[17,21,28,26]],3);else line([[10,25],[17,22,27,24]],2.8);
 // thick swept hair with a quiff
 const top=path([[-27,4],[-36,-18],[-40,-40,-22,-50],[-14,-64,8,-62],[22,-70,36,-58],[48,-52,40,-38],[46,-32,36,-26],[30,-36,20,-34],[8,-26,-2,-32],[-10,-22,-13,-12],[-16,4],[-22,-4]]);shape(top,HAIR);
 g.save();g.clip(top);fill(path([[-10,-58],[14,-68,38,-54],[18,-58,0,-50]]),HAIRL);g.restore();
 line([[-28,-30],[-14,-52,8,-54]],2.2,'#3f2616');line([[-18,-30],[-2,-48,22,-50]],2.2,'#3f2616');line([[8,-42],[24,-46,36,-38]],2.2,'#3f2616');
 if(f.beard){beard(8,30,.8);if(f.bloody)beardBlood(8,30,.8)}if(f.hat)santaHat(0,-42,1,f.bloody);g.restore()}
// Blood soaked up from the tip and one side. The mouth stays clear, or it reads as an open mouth.
export function beardBlood(x,y,s){g.save();g.translate(x,y);g.scale(s,s);
 fill(path([[-25,33],[-20,30,-17,38],[-13,28,-9,40],[-4,33,1,43],[7,36,10,44],[17,34,20,41],[25,31,31,37],[29,52,14,63],[2,59,-6,55],[-22,45,-25,33]]),'#6a1010');
 fill(path([[-14,44],[-8,40,0,48],[8,44,16,48],[14,60,6,58],[-8,54,-14,44]]),'#8a1616');
 for(const [a,c,d,e,w] of [[-26,2,-22,33,3.4],[-19,14,-16,38,2.2],[32,8,27,38,3],[24,20,20,42,1.8]])line([[a,c],[a+3,(c+e)/2,d,e]],w,'#7a1414');
 for(const [a,c,r] of [[-30,-8,2],[-27,-14,1.4],[36,-6,2],[34,20,1.6],[-10,22,1.5],[8,26,1.3]]){const p=new Path2D();p.arc(a,c,r,0,7);fill(p,'#6a1010')}g.restore()}
const blot=(x,y,r,k,c='#651010')=>{const p=[];for(let i=0;i<13;i++){const a=i/13*6.283,q=r*(.62+.5*Math.abs(Math.sin(k*3.1+i*2.4)));p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}fill(path(p),c)};
export function santaHat(x,y,s,bloody){g.save();g.translate(x,y);g.scale(s,s);
 union([[path([[-36,0],[-38,-34,-14,-48],[8,-62,34,-52],[46,-46,50,-34],[36,-36],[38,-14,40,4],[2,-14,-36,0]]),'#b52d27','#7f1e1a']]);line([[-6,-48],[14,-40,34,-44]],2.4,'#7f1e1a');
 const b=new Path2D();b.arc(50,-34,12,0,7);shape(b,'#dedbd3');
 shape(path([[-44,-4],[-46,-18,-34,-18],[2,-34,44,-14],[52,-10,48,2],[46,18,36,14],[2,-6,-32,16],[-46,22,-48,8]]),'#dedbd3');for(const [x,y] of [[-30,0],[-8,-12],[14,-10],[34,-2]])line([[x,y],[x+6,y+5]],2,'#a9a69e');if(bloody){blot(-24,2,8,1);blot(-14,5,4,2);blot(-33,-7,3,3);blot(30,-3,3,4);blot(37,3,2.4,5)}g.restore()}
export function beard(x,y,s){g.save();g.translate(x,y);g.scale(s,s);
 shape(path([[-32,-22],[-40,4,-30,22],[-26,48,-4,58],[14,70,30,54],[46,40,42,14],[46,-6,36,-16],[20,-2,10,-8],[-4,4,-20,-6],[-24,-22,-32,-22]]),'#e4e2dc');
 for(const [a,b,c,d] of [[-22,8,-12,34],[-6,14,0,44],[12,16,12,46],[28,10,24,38]])line([[a,b],[a-3,(b+d)/2,c,d]],2,'#aeaba3');
 shape(path([[-8,-10],[4,-20,15,-10],[26,-20,40,-6],[28,4,16,-2],[2,8,-8,-10]]),'#f6f4ef');line([[8,8],[16,5,26,8]],4,'#8f4f43');g.restore()}
export function maskHead(c,tilt,f){g.save();g.translate(...c);g.rotate(tilt||0);
 shape(path([[-28,-18],[-30,-44,2,-46],[32,-46,33,-16],[34,8,28,26],[16,40,0,38],[-22,32,-26,10]]),'#d9a882');
 shape(path([[-8,-24],[14,-36,32,-20],[40,4,34,22],[24,40,8,36],[-10,28,-8,-24]]),'#34372f');line([[-8,-12],[-28,-8]],6,'#1f211d');
 for(const [x,r] of [[4,11],[27,9]]){const o=new Path2D();o.arc(x,-9,r,0,7);shape(o,'#7b7f6d');const i=new Path2D();i.arc(x,-9,r-4,0,7);fill(i,f.grim&&f.dead?'#1b2125':'#8fb0bb');if(f.dead&&f.grim){line([[x-2,-15],[x+1,-9],[x-4,-3]],1.4,'#aab4b8');line([[x+1,-9],[x+7,-11]],1.4,'#aab4b8')}else if(f.dead){line([[x-4,-13],[x+4,-5]],2.6);line([[x+4,-13],[x-4,-5]],2.6)}else line([[x-3,-11],[x,-13]],2,'#fff')}
 const k=new Path2D();k.arc(36,18,15,0,7);shape(k,'#626a39');const k2=new Path2D();k2.arc(36,18,7,0,7);shape(k2,'#868c58');
 if(f.beard){beard(-2,30,.9);if(f.bloody)beardBlood(-2,30,.9)}if(f.hat)santaHat(0,-38,1,f.bloody);g.restore()}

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

// Torso between the neck point and hip point.
export function torso(neck,hip){const d=norm(sub(hip,neck)),n=perp(d),L=Math.hypot(...sub(hip,neck)),P=(t,x)=>add(add(neck,d,t*L),n,-x); // x>0 is the facing side
 const shirt=path([P(.55,-30),P(.55,32),P(1.08,31),P(1.02,8),P(1.1,-30)]);pin(g.__pl,neck,hip);shape(shirt,g.__pl);
 const hips=path([P(.93,-29),P(.93,30),[...P(1.05,36),...P(1.16,22)],P(1.19,0),[...P(1.16,-22),...P(1.04,-34)]]);shape(hips,PANTS);
 shape(path([P(.9,-31),P(.9,32),P(1.0,32),P(1.0,-32)]),'#1d1d20');shape(path([P(.91,6),P(.91,18),P(.99,18),P(.99,6)]),'#8b8d92');
 const vest=path([P(-.03,-16),[...P(.02,-42),...P(.22,-47)],[...P(.48,-42),...P(.62,-30)],P(.83,-33),[...P(.89,0),...P(.83,34)],[...P(.6,32),...P(.46,40)],[...P(.22,52),...P(.04,34)],P(-.04,18),P(.14,8),P(-.03,-4)]);
 union([[vest,VEST,VESTD]]);g.save();g.clip(vest);for(let i=1;i<6;i++){const t=i*.145;line([P(t,-55),[...P(t+.075,4),...P(t-.005,58)]],2.6,'#141417');line([P(t-.045,-30),[...P(t+.02,6),...P(t-.05,34)]],3,VESTL)}g.restore();ink(vest,OL);
 line([P(.14,8),P(.84,12)],4,'#101012');line([P(.14,8),P(.84,12)],1.4,'#9a9da3');line([P(.2,9),P(.27,13)],4,'#c3c5ca');
 line([P(.56,-28),P(.68,-10)],3,'#101012');line([P(.55,24),P(.68,34)],3,'#101012');
 // neck gaiter and shirt collar
 shape(path([P(-.06,-13),P(-.07,15),[...P(.08,14),...P(.1,4)],P(.06,-10)]),'#17191d');
 shape(path([P(-.05,13),P(.15,12),P(.02,28)]),g.__pl);shape(path([P(-.04,-12),P(.09,-6),P(-.01,-26)]),g.__pl)}
export function neckskin(a,b){shape(seg(a,b,13,13,14),SKIND)}
export function rifle(p,ang){g.save();g.translate(...p);g.rotate(ang);const M='#3a3c3b',W='#7a4c2a';
 union([[path([[-66,-6],[-34,-12],[-32,6],[-66,22],[-74,18]]),W,'#59361d']]);shape(path([[-36,-13],[42,-13],[42,7],[-36,7]]),M);shape(path([[42,-11],[92,-9],[92,4],[42,6]]),W);shape(path([[92,-6],[136,-6],[136,-1],[92,-1]]),M);shape(path([[92,-14],[122,-13],[122,-9],[92,-9]]),M);shape(path([[128,-20],[133,-20],[133,-6],[128,-6]]),M);shape(path([[-20,-19],[6,-19],[6,-13],[-20,-13]]),M);
 shape(path([[-20,6],[-6,6],[-14,32],[-28,28]]),M);shape(path([[8,6],[26,6],[32,22,48,38],[34,46],[16,28,8,6]]),M);line([[-30,-4],[36,-4]],2,'#70746f');g.restore()}

// Ben's own olive pack, hung from its top corner at b.
export function smallPack(b,ang=0,k=1){g.save();g.translate(...b);g.rotate(ang);g.scale(k,k);union([[path([[0,0],[-30,8],[-44,50,-22,76],[8,70]]),'#6f6444','#544b33']]);line([[-30,30],[0,26]],2.4);g.restore()}

// A pose is a set of joints. Feet rest near y=0.
export function drawBen(x,y,s,q,f={},extra={}){g.save();g.translate(x,y);g.scale(s*(extra.flip?-1:1),s);if(extra.rot)g.rotate(extra.rot);g.__pl=extra.coat||plaid();
 if(!extra.noShadow){g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(q.shadow||0,4,120,13,0,0,7);g.fill();}
 if(extra.itemBehind)extra.itemBehind();
 if(f.bag){const [bx,by,ba]=q.bagAt||[q.neck[0]-72,q.neck[1]+58,.05];bag(bx,by,1.12,ba,f.bloody)}
 else if(!q.bagAt&&!f.noPack)smallPack(add(q.neck,[-44,44+(f.packY||0)+(extra.packKick||0)]),0,f.packSize)
 arm(q.shF,q.elF,q.wrF,true,{hand:q.hdF,open:q.openF,watch:false});
 leg(q.hipF,q.knF,q.anF,q.toeF,true,q.cleanKnee);leg(q.hipN,q.knN,q.anN,q.toeN,false,q.cleanKnee);
 neckskin(add(q.neck,[2,8]),add(q.head,[-2,22]));torso(q.neck,q.hip);
 if(extra.chest)extra.chest(q);if(f.bag||f.straps)straps(q);if(q.akm)akm(q.akm);else if(q.gun)rifle(q.gun[0],q.gun[1]);
 (f.drawHead||head)(q.head,q.tilt,f);
 arm(q.shN,q.elN,q.wrN,false,{hand:q.hdN,open:q.openN,watch:true});
 if(extra.item)extra.item();g.restore()}

export const POSES={
 ready:{hip:[0,-205],neck:[14,-338],head:[26,-386],shF:[46,-312],elF:[78,-262],wrF:[108,-300],hipF:[18,-200],knF:[66,-116],anF:[74,-22],toeF:[116,-6],hipN:[-18,-198],knN:[-52,-108],anN:[-88,-24],toeN:[-56,-6],shN:[-24,-308],elN:[-46,-244],wrN:[2,-258],hdN:[1,-.6],hdF:[.4,-1]},
 walk:{hip:[0,-212],neck:[8,-346],head:[18,-394],shF:[36,-320],elF:[72,-268],wrF:[104,-288],hipF:[10,-208],knF:[26,-112],anF:[-30,-44],toeF:[-4,-20],hipN:[-10,-206],knN:[44,-118],anN:[66,-24],toeN:[110,-14],shN:[-26,-316],elN:[-56,-254],wrN:[-58,-196],openF:true,openN:true,shadow:10},
 spot:{hip:[-8,-206],neck:[-12,-340],head:[-4,-390],shF:[20,-314],elF:[62,-276],wrF:[92,-316],hipF:[10,-200],knF:[50,-112],anF:[70,-22],toeF:[112,-10],hipN:[-24,-200],knN:[-42,-104],anN:[-66,-22],toeN:[-28,-6],shN:[-46,-310],elN:[-92,-264],wrN:[-100,-314],openF:true,openN:true,hdF:[1,-.7],hdN:[-.2,-1]},
 shoot:{hip:[-14,-176],neck:[14,-304],head:[40,-350],tilt:.08,shF:[40,-280],elF:[86,-236],wrF:[134,-270],hipF:[6,-172],knF:[86,-112],anF:[92,-22],toeF:[136,-6],hipN:[-34,-170],knN:[-74,-86],anN:[-142,-38],toeN:[-122,-6],shN:[-18,-276],elN:[-32,-220],wrN:[36,-252],hdN:[1,-.2],hdF:[1,-.3],gun:[[78,-274],-.04]},
 loot:{hip:[-34,-128],neck:[6,-254],head:[30,-296],tilt:.12,shF:[34,-230],elF:[76,-178],wrF:[118,-144],hipF:[-14,-124],knF:[64,-126],anF:[50,-22],toeF:[94,-6],hipN:[-52,-122],knN:[-8,-34],anN:[-96,-20],toeN:[-112,-4],shN:[-24,-228],elN:[-6,-164],wrN:[56,-144],openF:true,shadow:-10},
 win:{hip:[0,-210],neck:[2,-346],head:[10,-396],shF:[34,-320],elF:[92,-348],wrF:[96,-416],hipF:[16,-206],knF:[46,-114],anF:[62,-22],toeF:[104,-10],hipN:[-16,-206],knN:[-36,-112],anN:[-56,-22],toeN:[-18,-6],shN:[-34,-316],elN:[-76,-258],wrN:[-40,-218],hdF:[.1,-1],hdN:[1,.4]}};
export const BENPAL={VEST,VESTD,VESTL,PANTS,PANTSD,GLOVE,GLOVED};
export const SANTAPAL={VEST:'#b59763',VESTD:'#8f7446',VESTL:'#c9ad78',PANTS:'#6a624a',PANTSD:'#4f4936',GLOVE:'#6d5236',GLOVED:'#52391f'};
export function pal(p){({VEST,VESTD,VESTL,PANTS,PANTSD,GLOVE,GLOVED}=p)}
export const mixQ=(A,B,t)=>{const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k],b=B[k]??a;if(a===undefined){o[k]=b;continue}o[k]=Array.isArray(a)?(Array.isArray(a[0])?a:a.map((v,i)=>lerp(v,b[i],t))):typeof a==='number'?lerp(a,b,t):t<.5?a:b}return o};
export function ik2(a,b,l1,l2,dir){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);const m=l1+l2-.5;if(d>m){dx*=m/d;dy*=m/d;d=m}const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x))*dir,ux=dx/d,uy=dy/d;return [[a[0]+ux*x+uy*h,a[1]+uy*x-ux*h],[a[0]+dx,a[1]+dy]]}

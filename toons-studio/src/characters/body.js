// The body everyone shares, seen from the side: legs, arms, hands and the order things are drawn in.
// What it wears is a look, put together in src/outfits/index.js. Colours come from C.
import {g,add,sub,norm,perp,mix,seg,path,fill,shape,union,line} from '../lib/draw.js';
import {drawGun} from '../guns/index.js';
import {C,wear,pin} from '../outfits/cloth.js';
import {bag,straps} from '../outfits/packs.js';
import {santaHat,beard,beardBlood} from '../outfits/headwear.js';

// cleanKnee keeps the knee crease on the thigh, so it can't poke out of a bent leg.
export function leg(hip,knee,ankle,toe,far,cleanKnee){const c=far?C.PANTSD:C.PANTS,sh=far?C.PANTSF:C.PANTSH,up=()=>pin(c,hip,knee),low=()=>pin(c,knee,ankle);
 union([[seg(hip,knee,27,27,18),c,sh,up],[seg(knee,ankle,19,19,13),c,sh,low]]);
 // knee patch, cargo pocket, creases
 const d=norm(sub(ankle,knee)),n=perp(d);shape(path([add(add(knee,n,13),d,-8),add(add(knee,n,-13),d,-6),add(add(knee,n,-12),d,26),add(add(knee,n,11),d,24)]),far?C.KNEED:C.KNEE);
 const t=norm(sub(knee,hip)),m=perp(t),a=mix(hip,knee,.45),k=far?-1:1;up();shape(path([add(a,m,8*k),add(a,m,26*k),add(add(a,m,24*k),t,30),add(add(a,m,7*k),t,32)]),c);line([add(add(a,m,8*k),t,7),add(add(a,m,25*k),t,6)],2);
 const cd=cleanKnee?t:d,cn=cleanKnee?m:n;line([add(add(knee,cn,-14),cd,-20),add(knee,cd,-12)],2);line([add(add(ankle,d,-20),n,10),add(add(ankle,d,-13),n,-6)],2);
 // boot
 const f=norm(sub(toe,ankle)),u=norm(sub(knee,ankle));const boot=path([add(add(ankle,u,20),f,-15),add(add(ankle,u,20),f,13),[...add(add(ankle,f,18),u,6),...add(toe,u,9)],[...add(add(toe,f,12),u,2),...add(toe,u,-10)],add(add(ankle,f,-13),u,-14),[...add(add(ankle,f,-22),u,-6),...add(add(ankle,u,20),f,-15)]]);
 union([[boot,far?'#1e1b1a':C.BOOT,'#161413']]);line([add(add(ankle,f,-14),u,-10),add(add(toe,f,6),u,-6)],3,'#4a4440');for(let i=0;i<3;i++)line([add(add(ankle,f,2+i*7),u,13-i*4),add(add(ankle,f,12+i*7),u,9-i*4)],2,'#77706a')}


export function glove(w,dir,far,open){const d=norm(dir),n=perp(d),k=open?.82:1,P=(x,y)=>add(add(w,d,x*k),n,y*k),c=far?C.GLOVED:C.GLOVE;
 if(open){const q=.86;w=add(w,d,0);const f=[];for(let i=0;i<4;i++)f.push([seg(P(14,-11+i*7.4),P(32-Math.abs(i-1.5)*3,-15+i*10),4.6,4.4,3.8),c]);union([[seg(P(-2,0),P(16,0),11,13,13),c,C.GLOVED],...f,[seg(P(6,10),P(16,24),5.5,5,4),c]]);}
 else{union([[path([P(-3,-12),P(17,-15),[...P(29,-13),...P(28,0)],[...P(29,15),...P(16,15)],P(-3,11)]),c,C.GLOVED]]);for(const y of [-6,1,8])line([P(19,y),P(27,y)],1.8);line([P(5,13),[...P(17,6),...P(15,-3)]],2)}
 shape(seg(P(-9,0),P(1,0),12,12.5,13),far?C.CUFFD:C.CUFF)}
export function arm(sh,el,wr,far,o={}){const sleeve=C.CLOTH;
 const upper=()=>pin(sleeve,sh,el),lower=()=>pin(sleeve,el,wr);
 const d=norm(sub(wr,el));const skin=far?C.SKIND:C.SKIN;
 union([[seg(mix(el,wr,.1),wr,12.5,13,9),skin,C.SKIND]]);
 union([[seg(sh,el,21,20,14),sleeve,'rgba(40,8,8,.45)',upper],[seg(el,mix(el,wr,.28),14,14.5,13),sleeve,'rgba(40,8,8,.45)',lower]]);
 if(far){g.save();g.fillStyle='rgba(20,10,20,.22)';g.fill(seg(sh,el,21,20,14));g.restore()}
 // rolled cuff
 if(!o.long){lower();shape(seg(mix(el,wr,.24),mix(el,wr,.36),15,15.5,14),sleeve);line([add(mix(el,wr,.3),perp(d),13),add(mix(el,wr,.3),perp(d),-13)],2);}
 // full sleeve instead: cloth down to the glove, over the bare forearm
 if(o.long){lower();shape(seg(mix(el,wr,-.02),mix(el,wr,.84),16,16.5,13),sleeve);upper();fill(seg(sh,el,19.5,18.5,12),sleeve);line([add(mix(el,wr,.05),perp(d),-13),add(mix(el,wr,.13),perp(d),3)],2)}
 if(o.band){const u=norm(sub(el,sh)),n=perp(u),a=mix(sh,el,.54),b=mix(sh,el,.82);shape(path([add(a,n,19.5),[...add(mix(a,b,.5),u,6),...add(a,n,-19.5)],add(b,n,-17),[...add(mix(a,b,.5),u,20),...add(b,n,17)]]),o.band);const m=mix(a,b,.55);shape(path([add(add(m,n,8),u,-7),add(add(m,n,-7),u,-6),add(add(m,n,-6),u,7),add(add(m,n,8),u,6)]),'#e5dfcd')}
 if(o.watch){shape(seg(mix(el,wr,.8),mix(el,wr,.93),11.5,11.5,11),'#23252a');shape(seg(mix(el,wr,.84),mix(el,wr,.89),5,5,5),'#66727c')}
 glove(wr,o.hand||d,far,o.open)}


export function rifle(p,ang){g.save();g.translate(...p);g.rotate(ang);const M='#3a3c3b',W='#7a4c2a';
 union([[path([[-66,-6],[-34,-12],[-32,6],[-66,22],[-74,18]]),W,'#59361d']]);shape(path([[-36,-13],[42,-13],[42,7],[-36,7]]),M);shape(path([[42,-11],[92,-9],[92,4],[42,6]]),W);shape(path([[92,-6],[136,-6],[136,-1],[92,-1]]),M);shape(path([[92,-14],[122,-13],[122,-9],[92,-9]]),M);shape(path([[128,-20],[133,-20],[133,-6],[128,-6]]),M);shape(path([[-20,-19],[6,-19],[6,-13],[-20,-13]]),M);
 shape(path([[-20,6],[-6,6],[-14,32],[-28,28]]),M);shape(path([[8,6],[26,6],[32,22,48,38],[34,46],[16,28,8,6]]),M);line([[-30,-4],[36,-4]],2,'#70746f');g.restore()}


// Points on the torso. t runs from the neck (0) to the hip (1), x is across it, and x > 0 is the facing side.
export function along(neck,hip){const d=norm(sub(hip,neck)),n=perp(d),L=Math.hypot(...sub(hip,neck));return (t,x)=>add(add(neck,d,t*L),n,-x)}

function torso(look,neck,hip){const P=along(neck,hip),cloth=(c)=>pin(c,neck,hip);
 cloth(C.CLOTH);look.top.shirt?.(P);
 cloth(C.PANTS);shape(path([P(.93,-29),P(.93,30),[...P(1.05,36),...P(1.16,22)],P(1.19,0),[...P(1.16,-22),...P(1.04,-34)]]),C.PANTS);
 shape(path([P(.9,-31),P(.9,32),P(1.0,32),P(1.0,-32)]),'#1d1d20');shape(path([P(.91,6),P(.91,18),P(.99,18),P(.99,6)]),'#8b8d92');
 cloth(C.VEST);look.top.side(P)}

// The pack on his back. Once he is falling or down (lean set by rig.js) it turns with him.
function pack(look,q,f,extra){const lift=(f.packY||0)+(extra.packKick||0);
 if(!q.bagAt)return look.pack.side(add(q.neck,[-44,44+lift]),0,f.packSize);
 if(q.lean<-1||q.lean>1.2)return;
 const c=Math.cos(q.lean),s=Math.sin(q.lean);look.pack.side([q.neck[0]-44*c-44*s,Math.min(q.neck[1]-44*s+44*c,-74)],q.lean,f.packSize)}

// Draws a look on a pose. Feet rest near y=0.
// f is his state: hat, beard, bag and straps put Santa's things on top of any look, hatOff and noPack take his own off,
// and the rest (grim, wide, dead, angry, ...) is his face.
export function drawBody(look,q,f={},extra={}){
 const [x,y,s]=extra.at||[0,0,look.scale];wear(look.colors);
 g.save();g.translate(x,y);g.scale(s*(extra.flip?-1:1),s);if(extra.rot)g.rotate(extra.rot);
 if(!extra.noShadow){g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(q.shadow||0,4,120,13,0,0,7);g.fill();}
 if(extra.itemBehind)extra.itemBehind();
 if(f.bag){const [bx,by,ba]=q.bagAt||[q.neck[0]-72,q.neck[1]+58,.05];bag(bx,by,1.12,ba,f.bloody)}
 else if(look.pack&&!f.noPack)pack(look,q,f,extra);
 const long=look.top.long;
 arm(q.shF,q.elF,q.wrF,true,{hand:q.hdF,open:q.openF,long});
 leg(q.hipF,q.knF,q.anF,q.toeF,true,q.cleanKnee);leg(q.hipN,q.knN,q.anN,q.toeN,false,q.cleanKnee);
 shape(seg(add(q.neck,[2,8]),add(q.head,[-2,22]),13,13,14),look.head.neck?.()||C.SKIND);torso(look,q.neck,q.hip);
 if(look.rig)look.rig.side(along(q.neck,q.hip));if(f.bag||f.straps)straps(q);if(q.held)drawGun(q.held);else if(q.gun)rifle(q.gun[0],q.gun[1]);
 head(look,q.head,q.tilt,f);
 arm(q.shN,q.elN,q.wrN,false,{hand:q.hdN,open:q.openN,watch:look.watch,band:look.band,long});
 if(extra.item)extra.item();g.restore()}

// Facing right, centred on c. His own hat goes on unless it was shot off or Santa's is in its place.
function head(look,c,tilt,f){const hat=!f.hatOff&&!f.hat&&look.headwear;
 g.save();g.translate(...c);g.rotate(tilt||0);look.head.side({...f,covered:!!hat});if(hat)hat.side();
 if(f.beard){const at=look.head.beardAt;beard(...at);if(f.bloody)beardBlood(...at)}
 if(f.hat)santaHat(...look.head.hatAt,1,f.bloody);g.restore()}

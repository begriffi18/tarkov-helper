// Ben vs Santa. Dark tone: no jokes in the drawing, no smiles, no cartoon symbols.
import {g} from '../../lib/draw.js';
import {WALK,pace,SANTA_RATE,benWalk,santaWalk,shooting,FIRES,war,victim,soldier,casing} from './cast.js';
import {drawForest} from './forest.js';
import {santaHat,beard,beardBlood,smallPack,bag,POSES,BENPAL,pal,mixQ,ik2} from '../../characters/ben.js';
import {clamp,lerp,sg,ease} from '../../lib/fx.js';
import {ITEMS} from '../../lib/props.js';
import {akm,gunPoint,AKM} from '../../lib/guns.js';
import {grade,finish,actor,flecks,bloodSpray,bloodDrops,bloodPool,glow,dust,streak,muzzle} from '../../lib/war.js';
import {lootCrate,gift,GIFT} from '../../sets/props3d.js';
import {rig,keyed,holdAkm,lowReadyGun,pickUp} from '../../characters/rig.js';
import {scavDeath,DEATH} from '../../characters/scav-death.js';
import {UNIT,setCam,proj,setNow,scene,ground,scrOf,skyClouds} from '../../sets/village.js';
// Where each miss lands on screen, and when it is fired: uneven, panicky bursts.
export const MISS=[[1150,170],[1215,520],[1060,185],[1250,450],[850,590],[1230,190],[1010,610],[1120,155],[1090,600]],MISS_AT=[0,.1,.2,.78,.88,1.42,1.52,1.62,2.1];
// When each scene starts, in seconds.
export const LOOT=3.3,LOOT_EACH=1.6,GRAB=LOOT+3*LOOT_EACH-.2,STROLL=GRAB+1.05,SEE=STROLL+2.7,GIVE=SEE+1.4,T0=GIVE+3.4;
export const CLOSE=[2.32,3.2],SNAP=[3.05,3.14],HIT=T0+3.27,DOWN=HIT+1.7,ROB=DOWN+2.4,LEAVE=ROB+3.55,RUNOUT=LEAVE+2,DUR=60;
export const LX=-5.6,LZ=8,BX=-2.2,BZ=6.3,SX=2.5,SZ=7;
// Where the stroll ends and Ben spots Santa.
const SPOT=[LX+5.13,LZ-1.35],SLANT=.12;

// Looting: reach into the crate, lift an item out, look at it, push it up into the backpack from below.
const DIG={hip:[-10,-140],lean:.87,nod:-.3,anN:[-92,-24],anF:[52,-22],ftN:.45,ftF:0,hN:[74,94],hF:[82,88]};
const TAKE=[[0,DIG],[.16,{hF:[76,97],lean:.89}],[.3,{hF:[86,84],lean:.86}],
 [.62,{hip:[-6,-204],lean:.05,nod:-.05,anN:[-52,-22],anF:[46,-22],ftN:0,hN:[96,44],hF:[62,34]}],[.92,{hN:[92,36],hF:[58,30],nod:.02}],
 [1.06,{lean:.08,nod:.05,hN:[14,108],hF:[52,70]}],[1.18,{lean:.13,hN:[-60,110],nod:.16}],[1.25,{}],[1.4,{hN:[-56,58],lean:.11}],[1.43,{}],[1.48,{lean:.3,hN:[-14,104],hF:[70,80]}],[LOOT_EACH,DIG]];
const inHand=(q,v)=>{const k=ease(sg(v,.62,.9)),n=[q.wrN[0]+(q.wrN[0]-q.elN[0])*.35,q.wrN[1]+(q.wrN[1]-q.elN[1])*.35-10*(1-sg(v,.95,1.1))],f=[q.wrF[0]+18,q.wrF[1]-14];const p=ease(sg(v,1.04,1.18));return [lerp(lerp(f[0],n[0],k),q.wrN[0]-6+26*sg(v,1.2,1.34),p),lerp(lerp(f[1],n[1],k),q.wrN[1]-34-14*sg(v,1.25,1.4),p)]};
// The last item is away: he straightens, listens, and takes his rifle from where it leans on the crate.
const GRABBING=[[0,{...DIG,hip:[-6,-204],lean:.1,nod:.1,anN:[-52,-22],anF:[46,-22],ftN:0,hN:[-56,58],hF:[58,30]}],[.14,{hN:[-10,104],hF:[50,72],lean:.04,nod:-.12}],[.3,{}],[.52,{hip:[0,-172],lean:.76,nod:-.35,hN:[60,102],hF:[70,80]}],[.6,{}]];
const LEANING={p:[92,-92],ang:-1.36};
function grabbing(v){const q=rig(keyed(GRABBING,v)),up=ease(sg(v,.58,.98)),s=mixQ(q,benWalk(0),up);return pickUp(s,LEANING,lowReadyGun(s),up,ease(sg(v,.28,.55)))}
function looting(v){const q=rig(keyed(TAKE,v));q.openN=v<.6||v>1.36;return q}

// Santa pulls a present out of his sack, holds it out, and drops it between them.
const GX=.25,GZ=6.35,DROP=1.5,LAND=1.95;
const STAND={hip:[0,-206],lean:.06,nod:0,anN:[-42,-22],anF:[44,-22],ftN:0,ftF:0,hN:[20,98],hF:[34,92]};
const GIVING=[[0,STAND],[.45,{hN:[-34,-22],lean:-.06,nod:-.12}],[.66,{hN:[-40,-8]}],[.84,{hN:[16,66],lean:0}],[1,{hN:[74,54],hF:[70,64],nod:0}],[1.2,{hN:[108,34],hF:[92,44],lean:.12}],
 [DROP,{hN:[110,26],lean:.16,nod:.08}],[1.75,{hN:[104,46],hF:[96,20]}],[2.2,{hN:[86,14],hF:[98,-22],lean:-.03,nod:-.08}],[2.75,{hN:[88,8],hF:[98,-28]}],[3.05,{hN:[62,-78],hF:[82,-70],lean:-.14,nod:-.1}],[3.4,{}]];
const present=(x=GX,y=GIFT/2,z=GZ,o={})=>gift(x,y,z,o);
// Ben kneels over the body and strips it. Hands are measured from the shoulder.
const KNEEL={hip:[-20,-150],lean:.5,nod:-.05,anN:[-84,-24],anF:[52,-22],ftN:.5,ftF:0,hN:[70,96],hF:[96,22]};
const ROBBING=[[0,KNEEL],[.3,{hF:[104,2],lean:.52}],[.5,{hF:[62,-46],lean:.4}],[.8,{hF:[26,-108],lean:.3,nod:.1}],[.95,{hF:[34,-96]}],
 [1.2,{hF:[98,62],lean:.62,nod:-.1}],[1.34,{hF:[102,64]}],[1.44,{hF:[40,14],lean:.42}],[1.7,{hF:[38,-52],lean:.34,nod:.05}],
 [2,{hF:[100,80],hN:[112,62],lean:.72,nod:-.15}],[2.16,{}],[2.55,{hip:[-6,-190],lean:.12,anN:[-56,-22],ftN:0,hF:[60,10],hN:[10,-20],nod:0}],[2.74,{hip:[-4,-196],lean:.08,anN:[-56,-22],hF:[52,70],hN:[24,72]}],[3.02,{hip:[-34,-92],lean:1,nod:-.5,anN:[-84,-22],ftN:.4,hN:[24,118],hF:[70,60]}],[3.12,{}],[3.55,{hip:[-2,-206],lean:.05,nod:-.1,anN:[-46,-22],ftN:0,hN:[24,72],hF:[52,70]}]];
const LAID={p:[-8,-14],ang:.03},laidGun=()=>({...ground(SX,SZ+.35,()=>actor(()=>akm(LAID))),bias:-1});
const droppedPack=(k,q)=>({...ground(SX-.12,SZ+.6,()=>actor(()=>smallPack([lerp((q?q.neck[0]:0)-44,-92,k),lerp((q?q.neck[1]:0)-6,-76,k*k)],-.5*k,1.45)))});
const HAT_OFF=.34,HAT_ON=.86,BEARD_OFF=1.34,BEARD_ON=1.7,PACK_OFF=1.72,SACK_OFF=2.16,SACK_ON=2.62;

// The three rounds that kill him: when each lands and where it comes out.
const WOUNDS=[0,.09,.2].map((at,i)=>({at,shot:{from:[SX+.06+i*.05,[1.16,1.3,1.02][i],SZ-.1],dir:1,n:[54,40,46][i],seed:7+i*31,power:[1.1,.9,1][i]}}));
// Blood on the ground around Santa, from the moment he is hit.
const gore=since=>since<0?[]:[...WOUNDS.map(w=>bloodDrops(since-w.at,w.shot)),bloodPool(SX+.52,SZ-.12,Math.pow(sg(since,DEATH.sit,9),.55),.95)];
export function draw(t){setNow(t);g.save();pal(BENPAL);const gear={hat:true,beard:true,bag:true},since=t-HIT,W3=war(t);let late=()=>{};
 if(t<STROLL){ // drop from the sky, then loot
  const k=ease(sg(t,.25,3.4)),dist=Math.exp(lerp(Math.log(62),Math.log(4.6),k)),pitch=lerp(1.33,.13,ease(sg(t,.4,3.6)));
  setCam(lerp(0,LX+.45,k),lerp(0,1,k),lerp(14,LZ,k),dist,pitch,lerp(-.35,.12,k)+sg(t,3.4,STROLL)*.1);
  const u=t-LOOT,g3=t-GRAB,i=clamp(Math.floor(u/LOOT_EACH),0,2),v=u<0?.15+.15*Math.sin(t*14):u-i*LOOT_EACH,q=g3>0?grabbing(g3):looting(v),held=g3<0&&u>0&&v>.3&&v<1.42;
  const item=()=>{const [x,y]=inHand(q,v);g.save();g.translate(x,y);g.rotate(-ease(sg(v,1,1.18))*1.35);g.scale(.95,.95);ITEMS[i](0,0);g.restore()},behind=v>1.08,packKick=-9*Math.max(0,1-Math.abs(v-1.39)/.09);
  scene([...W3,...lootCrate(LX+1.02,LZ+.05),...(g3<.58?[{...ground(LX,LZ,()=>actor(()=>akm(LEANING))),bias:g3>.3?-1.1:-1.4}]:[]),{...ground(LX,LZ,()=>soldier(q,{},{item:held&&!behind?item:null,itemBehind:held&&behind?item:null,packKick})),bias:g3>.3?-1.3:-.25}]);
  skyClouds(1-sg(t,.15,1.7))}
 else if(t<SEE){ // crosses the open ground under fire
  const u=t-STROLL,at=a=>{const left=(2.7-a)*WALK/Math.hypot(1,SLANT);return [SPOT[0]-left,SPOT[1]+left*SLANT]},[x,z]=at(u);setCam(x+.6,1.05,z,5.1+u*.25,.09,.16-u*.09);
  const q=benWalk(u),duck=[.55,1.25,1.95].reduce((a,at)=>a+Math.max(0,1-Math.abs(u-at-.12)/.2),0);q.head=[q.head[0]+duck*6,q.head[1]+duck*11];q.tilt+=duck*.16;
  scene([...W3,...lootCrate(LX+1.02,LZ+.05),ground(x,z,()=>soldier(holdAkm(q,lowReadyGun(q))))]);
  const hits=[[.5,190,1.5,-.5],[1.2,330,1.15,-.8],[1.9,250,1.7,-.35]].map(([a,y,dx,dz])=>{const [px,pz]=at(a);return [a,y,...scrOf(px+dx,pz+dz,0,0)]});for(const [a,y,hx,hy] of hits)dust(hx,hy,sg(u,a+.16,a+.75),1.25,a*9);
  late=()=>{for(const [a,y,hx,hy] of hits)streak([1400,y],[hx,hy],sg(u,a,a+.18))}}
 else if(t<GIVE){const u=t-SEE,[x,z]=SPOT,sx=SX+(1.4-u)*pace('walk',SANTA_RATE);
  if(u<.6){ // sees him, drops low and brings the gun up
   setCam(x+.3,1.15,z,lerp(5.3,3,ease(sg(u,.1,.55))),.06,0);const up=ease(sg(u,.04,.3)),q=mixQ(benWalk(2.7),POSES.shoot,up*.8);delete q.gun;delete q.hdN;delete q.hdF;const low=lowReadyGun(q);
   scene([...W3,ground(x,z,()=>soldier(holdAkm(q,{p:[low.p[0]+10*up,low.p[1]-16*up],ang:lerp(.42,.16,up)}),{angry:u>.1})),ground(sx,SZ+1,()=>victim(santaWalk(u),gear,-1))])}
  else{setCam(sx-.2,1.2,SZ+1,lerp(4.4,3.2,ease(sg(u,.6,1.4))),.05,.05);scene([...W3,ground(sx,SZ+1,()=>victim(santaWalk(u),gear,-1))])}}
 else if(t<T0){ // Ben walks up, Santa drops him a present, Ben raises his gun instead
  const u=t-GIVE,stop=2.1,x=BX-Math.max(0,stop-u)*WALK,settle=ease(sg(u,stop,stop+.25)),raise=ease(sg(u,2.65,3.05));
  setCam(lerp(-.9,.15,ease(sg(u,0,2.2))),1.15,6.6,lerp(6.2,6.5,sg(u,0,2.2)),.085,-.07);
  let q=mixQ(benWalk(Math.min(u,stop)),POSES.shoot,Math.max(settle*.35,raise));delete q.gun;delete q.hdN;delete q.hdF;
  const low=lowReadyGun(q);q=holdAkm(q,{p:[lerp(low.p[0],78,raise),lerp(low.p[1],-274,raise)],ang:lerp(low.ang,-.04,raise)},[.9,lerp(.35,-.1,raise)],[.95,lerp(.15,-.1,raise)]);
  const look=ease(sg(u,1.9,2.15))*(1-ease(sg(u,2.5,2.7)));q.tilt=(q.tilt||0)+look*.34;q.head=[q.head[0]+look*7,q.head[1]+look*6];
  const sq=rig(keyed(GIVING,u));sq.openN=u<.4||u>DROP;sq.openF=true;
  const hand=[SX-(sq.wrN[0]+(sq.wrN[0]-sq.elN[0])*.45)*.98*UNIT,-(sq.wrN[1]+(sq.wrN[1]-sq.elN[1])*.45)*.98*UNIT];
  let box=[];if(u>.52&&u<DROP)box=present(hand[0],hand[1],lerp(SZ+.3,SZ-.15,sg(u,.7,1)),{bias:u<.74?.5:-.5,size:lerp(.25,1,sg(u,.55,1.08)),spin:lerp(.6,0,sg(u,.7,1.2))});
  else if(u>=DROP){const p=sg(u,DROP,LAND),h0=1.02,y=lerp(h0,GIFT/2,p*p),hop=u>LAND?Math.abs(Math.sin(sg(u,LAND,LAND+.3)*Math.PI))*.05:0;box=present(lerp(SX-.62,GX,p),y+hop,lerp(SZ-.15,GZ,p),{spin:(1-p)*-1.1})}
  scene([...W3,...box,ground(x,BZ,()=>soldier(q,{angry:u>2.6})),ground(SX,SZ,()=>victim(sq,gear,-1))]);
  for(const side of [-60,60]){const [px,py]=scrOf(GX,GZ,side,4);dust(px,py,sg(u,LAND,LAND+.5),.6,side)}}
 else if(t<DOWN){ // nine wild misses, a breath over the sights, then a burst that doesn't miss
  const u=t-T0,n=MISS_AT.filter(a=>a<=u).length,last=u-MISS_AT[n-1],done=t>=HIT,firing=u<CLOSE[0],close=u>CLOSE[0]&&u<CLOSE[1];
  const burst=WOUNDS.map(w=>clamp(1-Math.abs(since-w.at+.05)/.05)),snap=SNAP.filter(a=>a<=u).pop(),kick=firing?clamp(1-last/.12):close&&snap?clamp(1-(u-snap)/.085):Math.max(...burst),jolt=burst.reduce((a,b)=>a+b,0),thud=Math.max(0,1-Math.abs(since-DEATH.sit-.04)/.08),shake=(kick>.5?(n%2?.035:-.035):0)+thud*.04;
  setCam(.15+shake,1.15+shake*.5,6.6,lerp(6.5,5.7,sg(t,T0,DOWN)),.085,lerp(-.07,.07,ease(sg(t,T0,DOWN))));
  if(close){const c=sg(u,...CLOSE);setCam(BX+.36+kick*.012,1.43+.008*Math.sin(u*9),BZ,lerp(1.5,1.3,c),.02,.02)}
  const shrug=!done&&u>1.1?Math.max(0,Math.sin(u*5)):0,alive=mixQ(rig(keyed(GIVING,9)),mixQ(POSES.ready,{...POSES.spot,hip:[-8,-206]},shrug),ease(sg(u,0,.3)));
  const sq=done?scavDeath(since,{from:alive}):alive;if(since>0&&since<.3){const j=jolt*9;sq.neck=[sq.neck[0]-j,sq.neck[1]];sq.head=[sq.head[0]-j*1.6,sq.head[1]+j*.3]}
  let q=shooting(kick,firing?Math.sin(u*13):0);const lower=ease(sg(since,.75,1.35));if(lower>0){const low=lowReadyGun(q);q=holdAkm(q,{p:[lerp(78,low.p[0],lower),lerp(-274,low.p[1],lower)],ang:lerp(-.04,.42,lower)})}
  scene([...W3,...gore(since),...present(),ground(BX,BZ,()=>soldier(q,{angry:since<.9,grit:since<.6},{},0)),ground(SX,SZ,()=>victim(sq,{...gear,dead:since>.9},since))]);
  const m=scrOf(BX,BZ,...gunPoint(q.akm,AKM.muzzle));
  for(let k=0;k<n;k++){const age=u-MISS_AT[k];if(close)break;dust(MISS[k][0],MISS[k][1],(age-.1)/.7,1.15,k*7);
   casing(BX,BZ,age,1,k)}
  for(const w of WOUNDS)bloodSpray(since-w.at,w.shot);
  if(done){const land=scrOf(SX,SZ,130,-6);for(const d of [-60,70])dust(land[0]+d,land[1],sg(since,DEATH.sit,DEATH.sit+.8),1,d)}
  late=()=>{for(let k=0;k<n;k++)streak(m,MISS[k],(u-MISS_AT[k])/.13);if(close)for(const a of SNAP)streak(m,[1400,m[1]-6],(u-a)/.05);for(const w of WOUNDS)streak(m,scrOf(SX,SZ,0,-270),sg(since,w.at-.05,w.at));muzzle(m[0],m[1],kick,1,n*3+Math.round(kick*3))}}
 else if(t<ROB){ // Santa's last breaths as Ben walks up
  const u=t-DOWN,kd=ease(sg(u,1.8,2.36)),wx=Math.min(SX-.35,SX-2.55+u*WALK*.72),x=lerp(wx,SX,kd),slow=u*.72,out=ease(sg(u,1.05,1.45));
  setCam(SX+.05,.72,SZ,lerp(3.7,3.2,ease(sg(u,0,2.4))),.11,-.06);
  const sq=scavDeath(9,{breath:Math.sin(u*8.5)*(1-out)-out,limp:out}),q=mixQ(benWalk(Math.min(slow,2.2/WALK)),rig(KNEEL),kd),low=lowReadyGun(q);
  // he lays the rifle down as he kneels
  const lay=kd<=0?holdAkm(q,low):pickUp(q,LAID,low,1-ease(sg(u,1.8,2.15)),1-ease(sg(u,2.15,2.36)));
  scene([...W3,...gore(since),...present(),ground(x,SZ+.35,()=>soldier(lay)),...(u>=2.15?[laidGun()]:[]),ground(SX,SZ,()=>victim(sq,{...gear,dead:u>1.2},since))])}
 else if(t<LEAVE){ // strips the hat, beard and sack off him
  const u=t-ROB;let q=rig(keyed(ROBBING,u));const jerk=Math.max(0,1-Math.abs(u-BEARD_OFF-.05)/.12)+.6*Math.max(0,1-Math.abs(u-HAT_OFF-.05)/.12);
  const cam=ease(sg(u,0,1.3));setCam(SX+lerp(.05,.22,cam),lerp(.72,.88,cam),SZ,lerp(3.2,3.9,cam),.11,lerp(-.06,.05,cam));
  const sq=scavDeath(9,{flat:ease(sg(u,SACK_OFF+.05,SACK_OFF+.38)),breath:-1,limp:1-.4*jerk});sq.head=[sq.head[0]+jerk*13,sq.head[1]-jerk*5];
  const grip=[q.wrF[0]+(q.wrF[0]-q.elF[0])*.3,q.wrF[1]+(q.wrF[1]-q.elF[1])*.3];
  // what he holds travels with his hand, then settles exactly where he wears it
  const ct=Math.cos(q.tilt),st=Math.sin(q.tilt),worn=(x,y)=>[q.head[0]+x*ct-y*st,q.head[1]+x*st+y*ct],place=(from,to,a0,k,s0,s1)=>{g.translate(lerp(from[0],to[0],k),lerp(from[1],to[1],k));g.rotate(lerp(a0,q.tilt,k));const s=lerp(s0,s1,k);g.scale(s,s)};
  const item=()=>{g.save();if(u>HAT_OFF&&u<HAT_ON){place([grip[0],grip[1]+14],worn(0,-42),lerp(.5,0,sg(u,HAT_OFF,HAT_ON)),ease(sg(u,HAT_ON-.22,HAT_ON)),1,1);santaHat(0,0,1,true)}
   else if(u>BEARD_OFF&&u<BEARD_ON){place([grip[0]+4,grip[1]+12],worn(8,30),lerp(-.6,0,sg(u,BEARD_OFF,BEARD_ON)),ease(sg(u,BEARD_ON-.2,BEARD_ON)),.9,.8);beard(0,0,1);beardBlood(0,0,1)}
   g.restore()};
  // he drags the sack off by its strap and swings it round behind him
  const swing=ease(sg(u,SACK_OFF,SACK_ON)),sackOn=u>SACK_OFF&&u<SACK_ON,sx=lerp(205,q.neck[0]-72,swing),sy=lerp(-110,q.neck[1]+58,swing)+Math.sin(swing*Math.PI)*34,sa=lerp(.45,.05,swing)+Math.sin(swing*Math.PI)*.5;
  const letGo=ease(sg(u,SACK_ON,SACK_ON+.2));
  if(u>SACK_OFF&&letGo<1){const s=[sx+6+Math.sin(sa)*80,sy-Math.cos(sa)*80],h=[lerp(s[0],q.wrF[0],letGo),lerp(s[1],q.wrF[1],letGo)];[q.elF,q.wrF]=ik2(q.shF,h,66,60,-1);if(letGo<.5)q.hdF=[h[0]-q.shF[0],h[1]-q.shF[1]]}
  // his own pack slips off first and stays on the ground
  const drop=sg(u,PACK_OFF,PACK_OFF+.32);
  // then he takes his rifle back
  if(u>2.9)q=pickUp(q,LAID,lowReadyGun(q),ease(sg(u,3.12,3.5)),ease(sg(u,2.9,3.1)));
  const sack=()=>bag(sx,sy,1.12,sa,true);
  scene([...W3,...gore(since),...present(),...(u<=3.12?[laidGun()]:[]),...(u>PACK_OFF?[droppedPack(drop,q)]:[]),
   {...ground(SX,SZ+.35,()=>soldier(q,{hat:u>=HAT_ON,beard:u>=BEARD_ON,bloody:true,bag:u>=SACK_ON,straps:swing>.8,noPack:u>PACK_OFF},{item,itemBehind:sackOn?sack:null},u<HAT_OFF?0:u<BEARD_OFF+.04?.5:2)),bias:u>2.9?-1.2:-.25},ground(SX,SZ,()=>victim(sq,{hat:u<HAT_OFF,beard:u<BEARD_OFF,bag:u<SACK_OFF,dead:true},since))])}
 else if(t<RUNOUT){ // walks off in Santa's gear, past the present
  const u=t-LEAVE,x=SX-.55-u*WALK,out=ease(sg(u,.2,2));setCam(lerp(.7,.2,out),.8,lerp(6.6,6.8,out),lerp(4.4,5,out),.1,lerp(-.12,-.2,out));
  const q=benWalk(u);
  scene([...W3,...gore(since),...present(),droppedPack(1),ground(x,SZ+.35,()=>soldier(holdAkm(q,lowReadyGun(q)),{hat:true,beard:true,bag:true,bloody:true},{flip:true},2)),ground(SX,SZ,()=>victim(scavDeath(9,{flat:1,breath:-1}),{dead:true},since))])}
 else late=drawForest(t-RUNOUT,W3,DUR-RUNOUT);
 // a few drops reached the present
 if(since>.15&&t<RUNOUT){const p=proj([GX,.2,GZ]);if(p){g.save();g.translate(...scrOf(GX,GZ,8,-40));g.scale(p.k*UNIT,p.k*UNIT);flecks(0,0,30,11,3);g.restore()}}
 grade();for(const [x,y,z,k] of FIRES)glow(x,y+.4,z,t,2.2*k,.32);late();finish(t,Math.max(1-sg(t,0,.5),sg(t,DUR-.9,DUR-.1)));g.restore()}

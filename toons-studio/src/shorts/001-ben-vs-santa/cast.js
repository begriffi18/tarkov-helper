// Pieces both halves of the short use: Ben, his gun handling, and the burning village.
import {g} from '../../lib/draw.js';
import {drawBen,POSES,mixQ} from '../../characters/ben.js';
import {santa} from '../../characters/santa.js';
import {wounds} from '../../characters/scavs.js';
import {walk,run,cyclesPerSecond,stride} from '../../characters/skeleton.js';
import {holdAkm} from '../../characters/rig.js';
import {actor,soak,flecks,crater,smoke,fire} from '../../lib/war.js';
import {UNIT,scrOf} from '../../sets/village.js';
// World units covered per second when the feet don't skate.
export const pace=(kind,rate=cyclesPerSecond(kind))=>rate*stride(kind)*UNIT;
export const WALK=pace('walk'),RUN=pace('run'),SANTA_RATE=1.3;
export const benRun=u=>run(u*cyclesPerSecond('run')),benWalk=u=>walk(u*cyclesPerSecond('walk')),santaWalk=u=>walk(u*SANTA_RATE);
// The shooting pose, with both hands on the gun. kick is recoil, sway is his bad aim.
export function shooting(kick=0,sway=0){const q=mixQ(POSES.shoot,POSES.shoot,0);delete q.gun;delete q.hdN;delete q.hdF;
 q.neck=[q.neck[0]-kick*8,q.neck[1]];q.head=[q.head[0]-kick*10,q.head[1]];return holdAkm(q,{p:[78-kick*16,-274],ang:-.04-kick*.2+sway*.1},[1,-.1],[1,-.1])}
// Craters, fires and smoke around the village.
export const FIRES=[[8.2,3.4,17.6,1.5],[-1.5,3,25.8,1],[12.4,2.2,9.4,1]];
export function war(t){return [crater(-3.6,11,.55,3),crater(1.2,9.3,.8,9),crater(4.6,5.4,.6,21),crater(-7.6,6.6,.5,33),crater(-.9,4.4,.45,45),
 ...FIRES.flatMap(([x,y,z,k],i)=>[fire(x,y,z,t,k,-3),smoke(x,y+.5,z,t,{size:k*.8,seed:i*.31,dark:.6,bias:-3.2})]),
 smoke(-19,1,44,t,{size:2.2,seed:.2,dark:.55}),smoke(15,1,50,t,{size:2.6,seed:.6,dark:.5}),smoke(-2,1,60,t,{size:2.4,seed:.85,dark:.4})]}
// Santa, with his wounds. since is the time from the first hit, below 0 before it.
export function victim(q,gear,since){actor(()=>santa(0,0,q,{...gear,grim:true,bloody:since>.5}),()=>wounds(q,since,-1,.98))}
// Ben, shaded. blood: 0 clean, .5 bloody hands, 1 spattered, 2 both. extra.flip makes him face left, extra.hurt is his arm wound.
export function soldier(q,f={},extra={},blood=0){const m=extra.flip?-1:1,{item,...rest}=extra;actor(()=>drawBen(0,0,1,q,{grim:true,packSize:1.45,packY:-50,...f},rest),()=>{
 if(blood>=1)flecks(m*(q.head[0]+12),q.head[1]+8,24,9,4),flecks(m*(q.neck[0]+10),q.neck[1]+60,44,16,2);
 if(extra.hurt)soak(m*(q.shN[0]*.45+q.elN[0]*.55),q.shN[1]*.45+q.elN[1]*.55,17,extra.hurt,12);
 if(blood>1||blood===.5)for(const [w,e,k] of [[q.wrN,q.elN,2],[q.wrF,q.elF,6]])if(k===2||Math.hypot(w[0]-q.head[0],w[1]-q.head[1])>78)soak(m*(w[0]+(w[0]-e[0])*.25),w[1]+(w[1]-e[1])*.25,15,1,k)},item&&(()=>{g.save();g.scale(m,1);item();g.restore()}))}
// Blood on the hands and wounded arm, seen from behind.
export const backBlood=b=>()=>{for(const [w,k] of [[b.wrL,3],[b.wrR,7]])soak(w[0],w[1]+4,15,1,k);flecks(b.elR[0],b.elR[1],26,8,5)};
// A spent case flying out of the gun. dir is the way the shooter faces.
export function casing(x,z,age,dir=1,seed=0){if(age<=0||age>.55)return;const [bx,by]=scrOf(x,z,84*dir,-292);g.save();g.translate(bx-dir*age*(150+seed*37%60),by-age*300+age*age*850);g.rotate(age*16);g.fillStyle='#9a7631';g.fillRect(-2,-6,4,12);g.restore()}

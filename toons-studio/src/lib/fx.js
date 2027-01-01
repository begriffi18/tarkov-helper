import {g,INK,path,fill,shape,line} from './draw.js';
export const W=1280,H=720,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sg=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>x*x*(3-2*x),back=x=>{x-=1;return x*x*(2.9*x+1.9)+1};
export function cloud(x,y,s){g.fillStyle='#dfe3dd';for(const [dx,dy,r] of [[0,0,34],[38,-14,40],[80,2,30]]){g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill()}}
export const wrap=(v,m)=>((v%m)+m)%m;
export function sparkle(x,y,r,a=0){const p=[];for(let i=0;i<8;i++){const d=i%2?r*.28:r,an=a+i*Math.PI/4;p.push([x+Math.cos(an)*d,y+Math.sin(an)*d])}shape(path(p),'#ffe27a')}
export function flash(x,y,k){if(k<.35)return;const p=[];for(let i=0;i<14;i++){const d=(i%2?14:44+(i*13%22))*k,an=i*Math.PI/7;p.push([x+Math.cos(an)*d*1.3,y+Math.sin(an)*d*.8])}shape(path(p),'#ffcf3f');const c=new Path2D();c.arc(x,y,12*k,0,7);fill(c,'#fff6cf')}
export function tracer(a,b,p){if(p<=0||p>=1)return;const s=Math.max(0,p-.28),u=[lerp(a[0],b[0],s),lerp(a[1],b[1],s)],v=[lerp(a[0],b[0],p),lerp(a[1],b[1],p)];line([u,v],11,INK);line([u,v],6,'#ffe27a')}
export function puff(x,y,p){if(p<=0||p>=1)return;for(let i=0;i<7;i++){const a=i*.9,d=12+p*48,o=new Path2D();o.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.7,Math.max(2,17*(1-p)),0,7);shape(o,'#d8cfae')}}
export function speed(x,y){for(let i=0;i<5;i++)line([[x-i*14,y+i*36],[x-70-i*14,y+i*36]],5,'#f3f1ea')}

export const HAZE=[190,202,204],F=900,UNIT=1.8/420;
export const rnd=s=>{const v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)};
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const tint=(h,f)=>{const c=rgb(h);return `rgb(${c.map((v,i)=>Math.round(lerp(v,HAZE[i],f)))})`};
export let CAM;
export function setCam(tx,ty,tz,dist,pitch,yaw=0){const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
 const fw=[sy*cp,-sp,cy*cp],rt=[cy,0,-sy],up=[sy*sp,cp,cy*sp];CAM={p:[tx-fw[0]*dist,ty-fw[1]*dist,tz-fw[2]*dist],fw,rt,up,pitch,dist}}
export const toCam=P=>{const v=[P[0]-CAM.p[0],P[1]-CAM.p[1],P[2]-CAM.p[2]],d=a=>v[0]*a[0]+v[1]*a[1]+v[2]*a[2];return [d(CAM.rt),d(CAM.up),d(CAM.fw)]};
export const scr=c=>[W/2+F*c[0]/c[2],H/2-F*c[1]/c[2]];
export const proj=P=>{const c=toCam(P);if(c[2]<.3)return null;const s=scr(c);return {x:s[0],y:s[1],d:c[2],k:F/c[2]}};
export const fogOf=d=>clamp((d-CAM.dist-9)/52,0,.9);
export function clipNear(pts){const c=pts.map(toCam),o=[];for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length],ia=a[2]>.3,ib=b[2]>.3;if(ia)o.push(a);if(ia!==ib){const t=(.3-a[2])/(b[2]-a[2]);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),.3])}}return o.map(scr)}
export function poly(pts,col,ow=0,f){const s=clipNear(pts);if(s.length<3)return;if(f===undefined){const c=toCam(pts[0]);f=fogOf(c[2])}
 g.beginPath();s.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=tint(col,f);g.fill();if(ow){g.lineWidth=ow;g.lineJoin='round';g.strokeStyle=tint('#1c1a1a',f);g.stroke()}}
export function seg3(a,b,col,w){let A=toCam(a),B=toCam(b);if(A[2]<.3||B[2]<.3)return;const p=scr(A),q=scr(B),k=F/((A[2]+B[2])/2);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.lineCap='round';g.lineWidth=Math.max(.6,w*k);g.strokeStyle=tint(col,fogOf((A[2]+B[2])/2));g.stroke()}
export const owAt=P=>{const c=toCam(P);return clamp(F/c[2]*.018,.5,3.2)};

/* world objects */
export const OBJ=[];export const add3=(x,z,fn,bias=0)=>OBJ.push({x,z,fn,bias});
export function beamPoly(a,b,t,col,ow){const d=[b[0]-a[0],b[2]-a[2]];const n=Math.hypot(d[0],d[1])||1;const ox=-d[1]/n*t,oz=d[0]/n*t;poly([[a[0]+ox,a[1],a[2]+oz],[b[0]+ox,b[1],b[2]+oz],[b[0]-ox,b[1]-t,b[2]-oz],[a[0]-ox,a[1]-t,a[2]-oz]],col,ow)}
export function house(x,z,w,d,h,rot,seed,kind='log'){add3(x,z,()=>{const c=Math.cos(rot),s=Math.sin(rot),P=(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c],ow=owAt([x,1,z]);
 const wall=kind==='log'?'#6a5039':'#57524a',dark='#2a211b',roof=kind==='log'?'#4f4a43':'#6d7273';const hw=w/2,hd=d/2,rh=h+d*.42;
 const sides=[[[-hw,-hd],[hw,-hd],[0,-1]],[[hw,-hd],[hw,hd],[1,0]],[[hw,hd],[-hw,hd],[0,1]],[[-hw,hd],[-hw,-hd],[-1,0]]].map(([a,b,n],i)=>{const mid=P((a[0]+b[0])/2,h/2,(a[1]+b[1])/2);return {a,b,n,i,d:toCam(mid)[2],mid}}).sort((p,q)=>q.d-p.d);
 for(const e of sides){const N=[e.n[0]*c-e.n[1]*s,e.n[0]*s+e.n[1]*c];if(N[0]*(CAM.p[0]-e.mid[0])+N[1]*(CAM.p[2]-e.mid[2])<0)continue;const {a,b}=e,Q=(t,y)=>P(lerp(a[0],b[0],t),y,lerp(a[1],b[1],t)),col=e.i%2?'#553f2d':wall;
  const jag=rnd(seed+e.i)<.3;poly([Q(0,0),Q(1,0),Q(1,h*(jag?.62:1)),Q(.62,h*(jag?.8:1)),Q(.4,h),Q(0,h)],col,ow);
  if(kind==='log'){for(let y=.28;y<h*(jag?.6:.98);y+=.28)seg3(Q(0,y),Q(1,y),'#35271b',.035);for(const t of [0,1])for(let y=.14;y<h*(jag?.6:1);y+=.28){const p=proj(Q(t,y));if(p){g.beginPath();g.arc(p.x,p.y,.13*p.k,0,7);g.fillStyle=tint('#80634a',fogOf(p.d));g.fill();g.lineWidth=ow*.6;g.strokeStyle=tint('#1c1a1a',fogOf(p.d));g.stroke()}}}
  else for(let t=.07;t<1;t+=.07)seg3(Q(t,.02),Q(t,h*(jag?.6:.98)),'#35302a',.03);
  if(e.i%2)poly([Q(0,h),Q(1,h),Q(.5,rh)],'#4b3827',ow);
  const nw=e.i%2?1:3;for(let k=0;k<nw;k++){const t=(k+1)/(nw+1),ww=.34/Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])),y0=h*.3,y1=h*.72;
   poly([Q(t-ww,y0),Q(t+ww,y0),Q(t+ww,y1),Q(t-ww,y1)],kind==='log'?'#c9c4b4':'#3a332c',ow*.7);poly([Q(t-ww*.72,y0+.07),Q(t+ww*.72,y0+.07),Q(t+ww*.72,y1-.07),Q(t-ww*.72,y1-.07)],'#1d1a18',0);if(kind==='log')seg3(Q(t,y0),Q(t,y1),'#c9c4b4',.04);if(rnd(seed+k+e.i*7)<.4)seg3(Q(t-ww*1.2,y0),Q(t+ww*1.2,y1),'#8a7157',.1)}}
 const slopes=[-1,1].map(sd=>({sd,d:toCam(P(0,h,sd*hd*.5))[2]})).sort((p,q)=>q.d-p.d);
 for(const {sd} of slopes){const R=(t,u)=>P(lerp(-hw-.25,hw+.25,t),lerp(h-.12,rh,u),sd*(hd+.3)*(1-u));const n=6;
  for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;if(rnd(seed*3+i+sd*11)<.34){poly([R(t0,0),R(t1,0),R(t1,1),R(t0,1)],'#201a16',0);for(let u=.12;u<1;u+=.2)seg3(R(t0,u),R(t1,u),'#8d765b',.07);seg3(R(t0,0),R(t0,1),'#6d5540',.1)}
   else{poly([R(t0,0),R(t1,0),R(t1,1),R(t0,1)],i%2?roof:(kind==='log'?'#5b544a':'#7b8080'),ow*.8);for(let u=.25;u<1;u+=.25)seg3(R(t0,u),R(t1,u),'#33302b',.025)}}
  seg3(R(0,0),R(0,1),'#8d765b',.13);seg3(R(1,0),R(1,1),'#8d765b',.13);seg3(R(0,1),R(1,1),'#3b2e22',.14)}
 if(rnd(seed)<.8)for(let k=0;k<4;k++){const a=rnd(seed+k*5)*6;const q=P(-hw-.4+rnd(seed+k)*w,.05,-hd-.5-rnd(seed+k*2));seg3(q,[q[0]+Math.cos(a)*1.4,.3+rnd(k+seed)*.5,q[2]+Math.sin(a)*.6],'#7a6148',.14)}
},d*.2)}
export function fence(x0,z0,x1,z1,seed){const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.3);for(let i=0;i<n;i++){if(rnd(seed+i)<.14)continue;const t=i/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),h=.75+rnd(seed+i*3)*.45,l=(rnd(seed+i*7)-.5)*.45;
 add3(x,z,()=>{seg3([x,0,z],[x+l,h,z],'#1c1a1a',.13);seg3([x,0,z],[x+l,h,z],rnd(i)<.5?'#6b655a':'#585147',.085)})}
 for(const y of [.35,.72])for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6;add3(lerp(x0,x1,(a+b)/2),lerp(z0,z1,(a+b)/2),()=>seg3([lerp(x0,x1,a),y,lerp(z0,z1,a)],[lerp(x0,x1,b),y,lerp(z0,z1,b)],'#4a4238',.07),.05)}}
export function pole(x,z,lean){add3(x,z,()=>{const t=[x+lean,6.2,z];seg3([x,0,z],t,'#1c1a1a',.3);seg3([x,0,z],t,'#5d4a39',.22);seg3([x+1.5,0,z+.3],[x+lean*.7,4.2,z],'#4d3d2f',.18);
 for(const y of [6,5.3]){const ox=lean*y/6.2;seg3([x+ox-1,y,z],[x+ox+1,y+.1,z],'#4d3d2f',.14);for(let i=-3;i<=3;i+=1.5)seg3([x+ox+i*.3,y+.05,z],[x+ox+i*.3,y+.3,z],'#d8d8d0',.09)}})}
export function pine(x,z,h,seed){add3(x,z,()=>{const p=proj([x,0,z]);if(!p)return;const hh=h*p.k*Math.max(.45,Math.cos(CAM.pitch)),wd=h*p.k*.19;if(p.x<-wd||p.x>W+wd||p.y<0||p.y-hh>H)return;const f=fogOf(p.d);
 g.beginPath();g.moveTo(p.x,p.y-hh);const n=7;for(const sd of [1,-1]){for(let j=0;j<n;j++){const i=sd>0?j:n-1-j,u=(i+1)/n,r=wd*(.25+.75*u)*(.65+rnd(seed+i*sd*13)*.6),y=p.y-hh+hh*.82*u;
   if(sd>0){g.lineTo(p.x+r,y);g.lineTo(p.x+r*.28,y-hh*.035)}else{g.lineTo(p.x-r*.28,y-hh*.035);g.lineTo(p.x-r,y)}}if(sd>0){g.lineTo(p.x+wd*.08,p.y-hh*.14);g.lineTo(p.x+wd*.09,p.y);g.lineTo(p.x-wd*.09,p.y);g.lineTo(p.x-wd*.08,p.y-hh*.14)}}
 g.closePath();g.fillStyle=tint(['#34493c','#3f5646','#2c4036'][seed%3],f);g.fill();g.lineWidth=clamp(p.k*.02,.4,2.4);g.strokeStyle=tint('#1c2622',f);g.stroke()})}
export function tuft(x,z,h,seed){add3(x,z,()=>{const p=proj([x,0,z]);if(!p||p.x<-40||p.x>W+40||p.y<-20||p.y>H+120)return;const hh=h*p.k,f=fogOf(p.d),kind=seed%23;g.lineCap='round';g.lineWidth=Math.max(.7,p.k*.022);
 g.strokeStyle=tint(kind===0?'#b59a62':['#48552f','#56632f','#3f4c2b','#6a6d38'][seed%4],f);g.beginPath();for(let i=-3;i<=3;i++){const sw=Math.sin(NOW*2.4+seed+i)*.05;g.moveTo(p.x+i*hh*.07,p.y);g.quadraticCurveTo(p.x+i*hh*.13,p.y-hh*.6,p.x+(i*.22+sw)*hh,p.y-hh*(1-Math.abs(i)*.13))}g.stroke();
 if(kind===1||kind===2){g.fillStyle=tint('#e3dfc6',f);for(let k=0;k<3;k++){g.beginPath();g.ellipse(p.x+(k-1)*hh*.22,p.y-hh*(1.15-Math.abs(k-1)*.12),hh*.11,hh*.065,0,0,7);g.fill()}}
 if(kind===0){g.fillStyle=tint('#c4a970',f);for(let k=-1;k<2;k++){g.beginPath();g.ellipse(p.x+k*hh*.2,p.y-hh*1.05,hh*.035,hh*.17,k*.3,0,7);g.fill()}}})}
export function church(x,z){add3(x,z,()=>{const q=(u,y)=>[x+u,y,z],c='#4a2f2a',ow=owAt([x,3,z]);poly([q(-4,0),q(4,0),q(4,3),q(2,4),q(-4,4)],c,ow);
 for(const [u,w,h] of [[-1.4,1.1,7],[1,1.4,8.5]]){poly([q(u-w,3),q(u+w,3),q(u+w,h-1),q(u-w,h-1)],c,ow);poly([q(u-w*1.1,h-1),q(u+w*1.1,h-1),q(u,h+2.4)],'#3a2b2a',ow);poly([q(u-.3,h+2.1),q(u-.45,h+2.8),q(u,h+3.6),q(u+.45,h+2.8),q(u+.3,h+2.1)],'#2f2a2a',ow);seg3(q(u,h+3.5),q(u,h+4.3),'#2f2a2a',.1)}})}
export function tower(x,z){add3(x,z,()=>{for(let i=0;i<7;i++){const y=i*2.4,w=2.2-i*.27,n=2.2-(i+1)*.27;for(const s of [-1,1]){seg3([x+s*w,y,z],[x+s*n,y+2.4,z],'#3c454a',.12);seg3([x+s*w,y,z],[x-s*n,y+2.4,z],'#3c454a',.07)}seg3([x-n,y+2.4,z],[x+n,y+2.4,z],'#3c454a',.07)}})}

/* layout: a field with ruins around the edges */
house(-10,15,5.5,4,2.7,.35,3);house(9.5,19,6,4.2,2.8,-.4,8);house(-3,27,5,3.8,2.5,.15,12);house(12,9,4,3.2,2.3,-1.15,5,'plank');house(-15,4,4.5,3.4,2.4,1.1,21,'plank');house(17,30,5,3.6,2.6,.3,17);house(-17,31,5,3.8,2.6,-.2,26);house(8,-9,5,3.5,2.4,.5,31);house(-12,-10,5,3.5,2.4,-.3,33,'plank');
fence(-14,11,-5,12,4);fence(4,14,12,15,40);fence(8,3,12,7,77);fence(-12,2,-9,8,91);fence(-2,21,7,22,55);
pole(-8,11,.5);pole(6.5,16,-.6);pole(14,26,.3);church(3,48);tower(-6,55);
for(let i=0;i<430;i++){const a=rnd(i+1),b=rnd(i*3+7);let x=-75+a*150,z=-35+b*108;if(Math.abs(x)<22&&z<36&&z>-20)continue;pine(x,z,4+rnd(i*5)*7,i)}
for(let i=0;i<120;i++)pine(-80+i*1.35+rnd(i)*2,66+rnd(i*2)*16,7+rnd(i*9)*8,i+500);
for(let i=0;i<2300;i++){const x=-22+rnd(i*1.7+2)*44,z=-12+rnd(i*2.3+9)*46;const clear=z>2.5&&z<9.5&&x>-8.5&&x<6.5;tuft(x,z,clear?.12+rnd(i)*.1:.3+rnd(i*4)*.5,i)}
export const PATCH=[];for(let i=0;i<170;i++){const x=-55+rnd(i*7.7)*110,z=-30+rnd(i*3.1)*95,r=1+rnd(i)*3.5,p=[];for(let k=0;k<9;k++){const a=k/9*6.283,q=r*(.6+rnd(i+k*31)*.7);p.push([x+Math.cos(a)*q,0,z+Math.sin(a)*q*.7])}PATCH.push([p,['#6c733f','#535c33','#7d7a47','#5b6638'][i%4]])}
export let NOW=0;
export function scene(extra=[]){g.fillStyle='#d9e0e1';g.fillRect(0,0,W,H);const hy=H/2-F*Math.tan(CAM.pitch);
 if(hy>0){const gr=g.createLinearGradient(0,0,0,hy);gr.addColorStop(0,'#aebfcb');gr.addColorStop(1,'#dde3e2');g.fillStyle=gr;g.fillRect(0,0,W,hy+1);for(let i=0;i<5;i++){g.globalAlpha=.6;cloud(wrap(i*330+NOW*8,1700)-200,hy-200-(i%3)*55,1.2);g.globalAlpha=1}}
 poly([[-400,0,-300],[400,0,-300],[400,0,400],[-400,0,400]],'#636c3a',0,0);
 for(const [p,c] of PATCH)poly(p,c);
 poly([[-22,0,-4],[-18,0,-4],[-5,0,4],[2,0,11],[4,0,22],[2,0,40],[.8,0,40],[2.4,0,22],[.4,0,11.6],[-7,0,4.6]],'#4b463a');
 for(let i=0;i<34;i++){const t=i/34,x=t<.45?lerp(-19,1,t/.45):lerp(1,2.6,(t-.45)/.55),z=t<.45?lerp(-3.5,11,t/.45):lerp(11,38,(t-.45)/.55);poly([[x-.55,.02,z],[x+.5,.02,z+.25],[x+.55,.02,z+.55],[x-.5,.02,z+.32]],'#8b887d',owAt([x,0,z])*.6)}
 const list=OBJ.concat(extra).map(o=>({o,d:toCam([o.x,.8,o.z])[2]+(o.bias||0)})).filter(e=>e.d>-4).sort((a,b)=>b.d-a.d);for(const e of list)e.o.fn()}
// A character or prop standing in the world.
export const ground=(x,z,fn)=>({x,z,bias:-.25,fn:()=>{const p=proj([x,0,z]);if(!p)return;g.save();g.translate(p.x,p.y);const s=p.k*UNIT;g.scale(s,s*Math.max(.5,Math.cos(CAM.pitch)));fn();g.restore()}});
export const scrOf=(x,z,lx,ly)=>{const p=proj([x,0,z]),s=p.k*UNIT;return [p.x+lx*s,p.y+ly*s]};
export function skyClouds(a){if(a<=0)return;const spread=1-a;g.save();g.globalAlpha=Math.min(1,a*1.6);for(let i=0;i<22;i++){const ang=i*2.4,r=80+(i%7)*55+spread*900,s=1.7+(i%4)*.5+spread*2.5;cloud(640+Math.cos(ang)*r*1.3-60*s,360+Math.sin(ang)*r*.75,s)}g.restore()}


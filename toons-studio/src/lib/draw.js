export let g;
export const setCtx=c=>{g=c};
export const INK='#1c1a1a',OL=3.2;
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],norm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l]},perp=a=>[-a[1],a[0]],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// A tapered, slightly muscled segment from a to b with half-widths.
export function seg(a,b,wa,wm,wb){const d=norm(sub(b,a)),n=perp(d),m=mix(a,b,.38),p=new Path2D();const P=(q,k)=>add(q,n,k);
 p.moveTo(...P(a,wa));p.quadraticCurveTo(...P(m,wm*1.12),...P(b,wb));p.quadraticCurveTo(...add(b,d,wb*1.15),...P(b,-wb));p.quadraticCurveTo(...P(m,-wm*1.12),...P(a,-wa));p.quadraticCurveTo(...add(a,d,-wa*1.15),...P(a,wa));p.closePath();return p}
export const path=(pts)=>{const p=new Path2D();p.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const q=pts[i];if(q.length===4)p.quadraticCurveTo(...q);else if(q.length===6)p.bezierCurveTo(...q);else p.lineTo(...q)}p.closePath();return p};
export function ink(p,w=OL*2){g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.strokeStyle=INK;g.stroke(p)}
export function fill(p,c){g.fillStyle=c;g.fill(p)}
export function shape(p,c){ink(p);fill(p,c)}
// Outline every piece first, then fill, so joints merge into one clean silhouette.
export function union(parts){for(const [p] of parts)ink(p);for(const [p,c,sh,pinTo] of parts){if(pinTo)pinTo();fill(p,c);if(sh){g.save();g.clip(p);g.translate(-7,4);g.globalAlpha=1;g.strokeStyle=sh;g.lineWidth=9;g.stroke(p);g.restore()}}}
export function line(pts,w=2.4,c=INK){g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const q=pts[i];q.length===4?g.quadraticCurveTo(...q):g.lineTo(...q)}g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.stroke()}


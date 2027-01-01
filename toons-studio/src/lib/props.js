import {path,shape,union,line} from './draw.js';
export const ITEMS=[(x,y)=>{shape(path([[x-34,y-16],[x-18,y-28],[x-2,y-16],[x-2,y+6],[x-18,y+18],[x-34,y+6]]),'#a7ada4');shape(path([[x-2,y-12],[x+40,y-12],[x+40,y+2],[x-2,y+2]]),'#a7ada4');for(let i=8;i<40;i+=9)line([[x+i,y-10],[x+i-3,y]],2)},
 (x,y)=>{union([[path([[x-22,y-32],[x+22,y-32],[x+22,y+26],[x-22,y+26]]),'#b9bcb0','#90948a']]);shape(path([[x-22,y-18],[x+22,y-18],[x+22,y+8],[x-22,y+8]]),'#a63a2e');shape(path([[x-22,y-32],[x,y-42,x+22,y-32],[x,y-22,x-22,y-32]]),'#d9dccf')},
 (x,y)=>{union([[path([[x-12,y-18],[x+12,y-18],[x+12,y+28],[x-12,y+28]]),'#cda443','#a47f2b']]);shape(path([[x-12,y-18],[x,y-54,x+12,y-18]]),'#b96f3d')}];

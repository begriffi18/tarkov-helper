import {drawBen,BENPAL,SANTAPAL,pal} from './ben.js';
export function santa(x,y,q,f,extra={}){pal(SANTAPAL);drawBen(x,y,.98,q,{mask:true,...f},{flip:true,coat:'#a98c58',...extra});pal(BENPAL)}

/** Perimeters divided by diameter. Drawing uses these same regular polygons. */
export function polygonPiBounds(sides:number){
 return {lower:sides*Math.sin(Math.PI/sides),upper:sides*Math.tan(Math.PI/sides)};
}
export function baselSum(terms:number){let sum=0;for(let n=1;n<=terms;n++)sum+=1/(n*n);return sum;}
/** Fourier partial sum for f(t)=pi-t, 0<t<2pi (zero at the jump). */
export function sawWave(t:number,terms:number){let y=0;for(let n=1;n<=terms;n++)y+=2*Math.sin(n*t)/n;return y;}
export function regularVertices(sides:number,radius:number,cx=170,cy=150,offset=-Math.PI/2){
 return Array.from({length:sides},(_,i)=>[cx+radius*Math.cos(offset+2*Math.PI*i/sides),cy+radius*Math.sin(offset+2*Math.PI*i/sides)]);
}

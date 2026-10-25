export const RING_RADIUS=88;
export const RING_CENTER=[360,120] as const;
export const TRIANGLE_TOP=250;

export function ringProgress(progress:number,index:number,count:number){
 return Math.max(0,Math.min(1,(progress*(count+5)-index)/6));
}

// The centerline keeps length 2πr as its curvature decreases to zero.
export function unrollPoint(radius:number,progress:number,angle:number):[number,number]{
 const p=Math.max(0,Math.min(1,progress)),bend=1-p;
 const bottom=(RING_CENTER[1]+radius)*(1-p)+(TRIANGLE_TOP+radius)*p;
 if(bend<1e-6)return [RING_CENTER[0]+radius*angle,bottom];
 return [RING_CENTER[0]+radius*Math.sin(bend*angle)/bend,bottom+radius*(Math.cos(bend*angle)-1)/bend];
}

export function ringPath(radius:number,progress:number){
 return Array.from({length:129},(_,i)=>{
  const [x,y]=unrollPoint(radius,progress,-Math.PI+2*Math.PI*i/128);
  return `${i===0?'M':'L'}${x.toFixed(3)} ${y.toFixed(3)}`;
 }).join(' ');
}

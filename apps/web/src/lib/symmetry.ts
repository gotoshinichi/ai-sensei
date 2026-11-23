export type Point=[number,number];
export type ShapeKind='rectangle'|'square'|'parallelogram'|'triangle'|'pentagon'|'hexagon';
export type Axis='vertical'|'horizontal'|'diagonal';
export const center:Point=[180,140];
function regularPolygon(sides:number):Point[]{
 return Array.from({length:sides},(_,i)=>{
  const angle=-Math.PI/2+i*2*Math.PI/sides;
  return [center[0]+80*Math.cos(angle),center[1]+80*Math.sin(angle)];
 });
}
export const shapes:Record<ShapeKind,{name:string;points:Point[];axes:number;pointSymmetric:boolean}>={
 rectangle:{name:'長方形（正方形ではない）',points:[[80,100],[280,100],[280,180],[80,180]],axes:2,pointSymmetric:true},
 square:{name:'正方形',points:[[120,80],[240,80],[240,200],[120,200]],axes:4,pointSymmetric:true},
 parallelogram:{name:'斜めの平行四辺形',points:[[80,100],[220,100],[280,180],[140,180]],axes:0,pointSymmetric:true},
 pentagon:{name:'正五角形',points:regularPolygon(5),axes:5,pointSymmetric:false},
 hexagon:{name:'正六角形',points:regularPolygon(6),axes:6,pointSymmetric:true},
 triangle:{name:'正三角形',points:[[180,60],[180+40*Math.sqrt(3),180],[180-40*Math.sqrt(3),180]],axes:3,pointSymmetric:false},
};
export function reflect([x,y]:Point,axis:Axis='vertical'):Point{
 const [cx,cy]=center;
 return axis==='vertical'?[2*cx-x,y]:axis==='horizontal'?[x,2*cy-y]:[cx+y-cy,cy+x-cx];
}
export function halfTurn([x,y]:Point):Point{return [2*center[0]-x,2*center[1]-y];}
export function overlaps(a:Point[],b:Point[]){return a.length===b.length&&a.every(([x,y])=>b.some(([u,v])=>Math.abs(x-u)<1e-7&&Math.abs(y-v)<1e-7));}

/** User-provided Earth artwork, shared by the Moon and Sun lesson diagrams. */
export default function EarthIllustration({x,y,r=28}:{x:number;y:number;r?:number}){
 return <image href="/images/science/moon/earth_illust_2334.png" x={x-r} y={y-r} width={r*2} height={r*2} preserveAspectRatio="xMidYMid meet"/>;
}

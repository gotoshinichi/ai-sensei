export type DrillQuestion = {left:[number,number];right:[number,number];op:'×'|'÷';answer:[number,number]};
export type DrillAnswer = {n:string;d:string};
export const fractionDrill:DrillQuestion[]=[
 {left:[6,1],right:[1,3],op:'×',answer:[2,1]},
 {left:[8,1],right:[1,2],op:'×',answer:[4,1]},
 {left:[12,1],right:[2,3],op:'×',answer:[8,1]},
 {left:[10,1],right:[3,5],op:'×',answer:[6,1]},
 {left:[1,3],right:[3,1],op:'×',answer:[1,1]},
 {left:[2,3],right:[3,1],op:'×',answer:[2,1]},
 {left:[3,5],right:[2,1],op:'×',answer:[6,5]},
 {left:[3,4],right:[2,1],op:'×',answer:[3,2]},
 {left:[1,1],right:[1,3],op:'÷',answer:[3,1]},
 {left:[1,1],right:[1,4],op:'÷',answer:[4,1]},
];
export function gradeDrill(answer:DrillAnswer,question:DrillQuestion){
 if(!answer.n.trim()||!answer.d.trim())return 'blank';
 if(!/^\d+$/.test(answer.n)||!/^\d+$/.test(answer.d)||Number(answer.n)>10000||Number(answer.d)<1||Number(answer.d)>10000)return 'invalid';
 return Number(answer.n)*question.answer[1]===Number(answer.d)*question.answer[0]?'correct':'incorrect';
}

export const unitTwoDrill:DrillQuestion[]=[
 {left:[1,2],right:[1,2],op:'×',answer:[1,4]},
 {left:[3,4],right:[1,2],op:'×',answer:[3,8]},
 {left:[2,3],right:[1,2],op:'×',answer:[1,3]},
 {left:[4,5],right:[1,2],op:'×',answer:[2,5]},
 {left:[1,2],right:[1,3],op:'×',answer:[1,6]},
 {left:[3,4],right:[1,3],op:'×',answer:[1,4]},
 {left:[2,3],right:[2,3],op:'×',answer:[4,9]},
 {left:[3,5],right:[2,3],op:'×',answer:[2,5]},
 {left:[5,6],right:[3,5],op:'×',answer:[1,2]},
 {left:[3,4],right:[1,1],op:'×',answer:[3,4]},
];

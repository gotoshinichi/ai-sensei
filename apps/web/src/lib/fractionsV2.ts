import {gradeDrill,type DrillQuestion,type DrillAnswer} from './fractionDrill';
const q=(a:number,b:number,c:number,d:number,op:'×'|'÷'='×'):DrillQuestion=>({left:[a,b],right:[c,d],op,answer:op==='×'?[a*c,b*d]:[a*d,b*c]});
export const courseDrills:DrillQuestion[][]=[
 [q(1,3,3,1),q(1,4,2,1),q(1,2,2,1),q(6,1,1,3),q(8,1,1,2),q(6,1,2,3),q(3,4,1,2),q(2,3,1,2),q(1,2,1,1),q(1,4,3,1)],
 [q(1,2,1,3),q(2,3,3,5),q(3,4,2,5),q(2,5,1,2),q(3,7,2,3),q(4,5,3,4),q(5,6,2,5),q(2,3,3,1),q(3,2,2,3),q(3,4,1,1)],
 [q(4,9,3,8),q(6,7,7,9),q(5,12,6,5),q(8,15,5,12),q(9,10,5,6),q(3,2,4,5),q(7,3,3,14),q(5,4,8,15),q(4,3,9,8),q(12,5,5,18)],
 [q(3,4,2,1,'÷'),q(2,3,2,1,'÷'),q(4,5,2,1,'÷'),q(3,5,3,1,'÷'),q(5,6,5,1,'÷'),q(7,8,7,1,'÷'),q(3,2,3,1,'÷'),q(5,4,5,1,'÷'),q(2,3,4,1,'÷'),q(4,3,2,1,'÷')],
 [q(1,1,1,3,'÷'),q(3,4,1,4,'÷'),q(2,3,1,2,'÷'),q(3,4,2,3,'÷'),q(4,5,2,5,'÷'),q(5,6,5,3,'÷'),q(2,3,4,5,'÷'),q(3,2,3,4,'÷'),q(1,2,3,2,'÷'),q(3,5,1,1,'÷')],
];
export const meaningChecks=[
 {prompt:'3/4枚の半分を求める式は？',options:['3/4 × 1/2','1 × 1/2','3/4 × 2'],answer:0,explanation:'もとの量は3/4枚。その半分なので1/2をかけます。'},
 {prompt:'2/3 × 3/5の計算で、分母が15になるのはなぜ？',options:['3と5を足すから','全体を3列・5行の15マスに分けるから','分子に合わせるから'],answer:1,explanation:'全体のマス数は3×5。選んだマスは2×3で6マスです。'},
 {prompt:'4/9 × 3/8で、4と8を両方4でわってよいのはなぜ？',options:['近くにある数だから','分子どうしを小さくするため','分子全体と分母全体を同じ数でわることになるから'],answer:2,explanation:'分子側と分母側を同じ数でわるので、全体の値は変わりません。'},
 {prompt:'2/3の逆数は？',options:['1/3','3/2','2/3'],answer:1,explanation:'2/3 × 3/2 = 1。かけて1になる数を探します。'},
 {prompt:'3/4 ÷ 2/3をかけ算に直すと？',options:['3/4 × 3/2','4/3 × 3/2','3/4 × 2/3'],answer:0,explanation:'逆数にするのはわる数2/3だけ。わられる数3/4はそのままです。'},
];
export type WordStep={label:string;unit:string;answer:[number,number];operation:'×'|'÷';expression:string};
export type WordQuestion={title:string;text:string;hint:string;steps:WordStep[];solution:string};
export const wordQuestions:WordQuestion[]=[
 {title:'最初のチャレンジ：ジュースを配ろう',text:'ジュースが3/4 Lあります。そのうちの2/3を友だちに配ります。コップ1杯に1/8 Lずつ入れると、配る量は何Lで、何杯分になるでしょう？',hint:'まず配る量は、もとの量の一部分です。そのあと、配る量に1杯の量が何個分あるかを考えよう。',steps:[{label:'配る量',unit:'L',answer:[1,2],operation:'×',expression:'3/4 □ 2/3'},{label:'コップの杯数',unit:'杯分',answer:[4,1],operation:'÷',expression:'配る量 □ 1/8'}],solution:'3/4 × 2/3 = 1/2 L。1/2 ÷ 1/8 = 4杯分。1/8 × 4 = 1/2 Lで確かめられます。'},
 {title:'コップの大きさが変わったら',text:'3/4 Lのジュースの2/3を配ります。今度は1杯に1/4 Lずつ入れます。配る量は何Lで、何杯分になるでしょう？',hint:'配る量は前の問題と同じ。1杯に入る量が増えると、杯数はどうなるかな？',steps:[{label:'配る量',unit:'L',answer:[1,2],operation:'×',expression:'3/4 □ 2/3'},{label:'コップの杯数',unit:'杯分',answer:[2,1],operation:'÷',expression:'配る量 □ 1/4'}],solution:'配る量は1/2 L。1/2 ÷ 1/4 = 2杯分。1杯の量が2倍になり、杯数は半分になりました。'},
 {title:'リボンでかざりを作ろう',text:'4/5 mのリボンの3/4を使います。かざり1個に1/10 mずつ使うと、使う長さは何mで、かざりは何個作れますか？',hint:'使う長さを先に求め、1個に使う長さで区切ってみよう。',steps:[{label:'使う長さ',unit:'m',answer:[3,5],operation:'×',expression:'4/5 □ 3/4'},{label:'かざりの個数',unit:'個',answer:[6,1],operation:'÷',expression:'使う長さ □ 1/10'}],solution:'4/5 × 3/4 = 3/5 m。3/5 ÷ 1/10 = 6個。1/10 × 6 = 3/5 mです。'},
 {title:'3人で同じ量に分けよう',text:'3/4 Lのジュースを3人で等しく分けます。1人分は何Lですか？',hint:'3人で等しく分けた1人分です。全体の量の何分の1になるかな？',steps:[{label:'1人分の量',unit:'L',answer:[1,4],operation:'÷',expression:'3/4 □ 3'}],solution:'3/4 ÷ 3 = 1/4 L。1/4 × 3 = 3/4 Lで全体の量に戻ります。'},
 {title:'ジュースを3本集めよう',text:'1本に2/3 L入ったジュースが3本あります。全部で何Lありますか？',hint:'同じ量が3つ分あります。全体は1本分より多くなるはずです。',steps:[{label:'全部の量',unit:'L',answer:[2,1],operation:'×',expression:'2/3 □ 3'}],solution:'2/3 × 3 = 2 L。同じ量を3回足しても2 Lになります。'},
 {title:'重さから棒の長さを考えよう',text:'1 mの重さが3/4 kgの棒があります。同じ太さの棒で、重さが1/2 kgなら長さは何mですか？',hint:'1 mより軽いので長さは1 mより短いはず。「1 mの重さ×長さ＝全体の重さ」から考えよう。',steps:[{label:'棒の長さ',unit:'m',answer:[2,3],operation:'÷',expression:'1/2 □ 3/4'}],solution:'1/2 ÷ 3/4 = 2/3 m。3/4 × 2/3 = 1/2 kgなので元の重さに戻ります。'},
];

export function gradeWordStep(answer:DrillAnswer & {op:string},step:WordStep){
 const status=gradeDrill(answer,{left:[1,1],right:[1,1],op:'×',answer:step.answer});
 const operatorCorrect=answer.op===step.operation;
 return {status,operatorCorrect,correct:status==='correct'&&operatorCorrect};
}

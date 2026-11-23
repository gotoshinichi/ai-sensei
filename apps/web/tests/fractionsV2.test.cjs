const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const root=path.resolve(__dirname,'../src');
const cache=new Map();
function load(filename){
 filename=path.resolve(filename);
 if(filename.endsWith('.json'))return JSON.parse(fs.readFileSync(filename,'utf8'));
 if(cache.has(filename))return cache.get(filename).exports;
 const mod={exports:{}};cache.set(filename,mod);
 const compiled=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 function localRequire(name){
  if(!name.startsWith('.')&&!name.startsWith('@/'))return createRequire(filename)(name);
  const base=name.startsWith('@/')?path.join(root,name.slice(2)):path.resolve(path.dirname(filename),name);
  const target=[base,base+'.tsx',base+'.ts',base+'.json'].find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());
  if(!target)throw Error('Missing module '+name);
  return load(target);
 }
 new Function('require','module','exports',compiled)(localRequire,mod,mod.exports);
 return mod.exports;
}
const {courseDrills,wordQuestions,gradeWordStep}=load(path.join(root,'lib/fractionsV2.ts'));
const {gradeDrill}=load(path.join(root,'lib/fractionDrill.ts'));
const course=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-fractions/v2/course.json'));

test('scaling course contains thirty checked questions, all stages and a C geometry entry',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-scaling/v1/course.json'));
 const {default:Lesson,ScalingIntro}=load(path.join(root,'components/ScalingLesson.tsx'));
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const Menu=load(path.join(root,'features/grade6/MathCurriculum.tsx')).default;
 const expected=[['辺A′B′','90','6 cm、8 cm、10 cm','拡大図ではない','対応する角の大きさ','縮図'],['3','15','4','4','1.5','3'],['8','6','横も縦も同じ倍率にする','90','1.5','10'],['100','3','5','10','図の長さ：実際の長さ','2'],['40','30','3','16','1：250','40 mを4000 cmに直し、500でわる']];
 assert.equal(data.units.length,5);
 data.units.forEach((u,i)=>{
  assert.equal(u.questions.length,6);
  u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});
  for(const interactive of [false,true]){
   const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));
   assert.ok(html.includes('<svg'));assert.ok(!html.includes('NaN'));assert.ok(!html.includes('Infinity'));
   assert.equal(/<button|<select|<input/.test(html),interactive);
  }
 });
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'scaling'}));
 assert.ok(intro.includes('Unit 5'));assert.ok(intro.includes('C 図形'));assert.ok(!intro.includes('横40 m'));
 const illustration=renderToStaticMarkup(React.createElement(ScalingIntro));assert.ok(illustration.includes('1：500'));assert.ok(illustration.includes('横8 cm'));
 const menu=renderToStaticMarkup(React.createElement(Menu,{statistics:null,onBack:()=>{}}));
 assert.match(menu,/<button><strong>拡大図と縮図<\/strong>/);
});

test('scaling triangles share a fixed grid, preserve uniform scale and show construction stages',()=>{
 const {ScalingTriangle}=load(path.join(root,'components/ScalingLesson.tsx'));
 const points=(factor)=>{
  const html=renderToStaticMarkup(React.createElement(ScalingTriangle,{sx:factor}));
  return html.match(/<polygon points="([^"]+)"/)[1].split(' ').map(p=>p.split(',').map(Number));
 };
 for(const factor of [0.5,1,1.5,2,3]){
  const [a,b,c]=points(factor);assert.equal(b[0]-a[0],60*factor);assert.equal(a[1]-c[1],45*factor);
  assert.equal((b[0]-a[0])/(a[1]-c[1]),4/3);
 }
 const first=renderToStaticMarkup(React.createElement(ScalingTriangle,{stage:1,prime:true}));
 assert.ok(!first.includes('<polygon'));assert.equal((first.match(/<circle/g)||[]).length,1);
 const final=renderToStaticMarkup(React.createElement(ScalingTriangle,{stage:3,prime:true}));assert.ok(final.includes('<polygon'));assert.equal((final.match(/<circle/g)||[]).length,3);
});

test('balance reading boxes only explain the operations in the selected unit',()=>{
 const Lesson=load(path.join(root,'components/BalanceLesson.tsx')).default;
 const add=renderToStaticMarkup(React.createElement(Lesson,{mode:'balance-add'}));
 const multiply=renderToStaticMarkup(React.createElement(Lesson,{mode:'balance-multiply'}));
 assert.ok(add.includes('<h3>同じ数を足す</h3>'));assert.ok(add.includes('<h3>同じ数をひく</h3>'));
 assert.ok(!add.includes('同じ数をかける'));assert.ok(!add.includes('同じ数でわる'));
 assert.ok(multiply.includes('<h3>同じ数をかける</h3>'));assert.ok(multiply.includes('<h3>同じ数でわる</h3>'));
 assert.ok(!multiply.includes('同じ数を足す'));assert.ok(!multiply.includes('同じ数をひく'));
});

test('inverse diagrams keep the same area and slope comparison uses fixed axes',()=>{
 const Rectangle=load(path.join(root,'components/ConstantAreaRectangle.tsx')).default;
 for(const width of [1,2,3,3.5,6,12]){
  const html=renderToStaticMarkup(React.createElement(Rectangle,{width}));
  const rect=html.match(/<rect[^>]*width="([\d.]+)" height="([\d.]+)"/);
  assert.ok(rect);assert.ok(Math.abs(Number(rect[1])*Number(rect[2])-12*24*24)<1e-7);
  assert.ok(html.includes('面積は12 cm²'));
 }
 const Visuals=load(path.join(root,'components/ProportionVisuals.tsx')).default;
 const inverse=renderToStaticMarkup(React.createElement(Visuals,{mode:'inverse',interactive:true}));
 assert.ok(inverse.includes('constant-area'));assert.ok(!inverse.includes('1人分'));assert.ok(inverse.includes('横の長さ（cm）'));
 const slope=renderToStaticMarkup(React.createElement(Visuals,{mode:'direct-graph',interactive:true}));
 assert.ok(slope.includes('1分あたりの水の量'));assert.ok(slope.includes('目盛りは固定'));assert.ok(slope.includes('max="4"'));
});

test('balance history retains added operations before simplification on both sides',()=>{
 const {initialBalance,operate}=load(path.join(root,'lib/balance.ts'));
 const {BalanceHistory,AppliedOperation}=load(path.join(root,'components/BalanceLesson.tsx'));
 const before=initialBalance(0),after=operate(before,'−',8);
 const html=renderToStaticMarkup(React.createElement(BalanceHistory,{items:[{state:before,label:'はじめの式'},{state:after,before,op:'−',n:8,label:'両辺に同じ操作：−8'}]}));
 const plain=html.replace(/<[^>]*>/g,'').replace(/\s/g,'');
 assert.ok(plain.includes('x+3−8＝7−8'));
 assert.ok(plain.includes('整理するとx−5＝−1'));
 assert.equal((html.match(/class="balance-added-operation"/g)||[]).length,2);
 for(const op of ['×','÷']){
  const row=renderToStaticMarkup(React.createElement(AppliedOperation,{before,op,n:2})).replace(/<[^>]*>/g,'').replace(/\s/g,'');
  assert.ok(row.includes(`（x+3）${op}2＝（7）${op}2`));
 }
});

test('proportion rules use a fraction and the correspondence table shows divisions in bordered cells',()=>{
 const {default:Visuals,ProportionRules}=load(path.join(root,'components/ProportionVisuals.tsx'));
 const rules=renderToStaticMarkup(React.createElement(ProportionRules));
 assert.ok(rules.includes('x分のy'));assert.ok(rules.includes('反比例：かけると一定'));
 const html=renderToStaticMarkup(React.createElement(Visuals,{mode:'direct'}));
 assert.ok(html.includes('class="proportion-table"'));assert.equal((html.match(/scope="row"/g)||[]).length,3);
 assert.ok(html.includes('4 ÷ 2'));assert.ok(html.includes('0ではわれない'));
});

test('equations precede balance diagrams, line breaks render as rows and variables differ from multiplication',()=>{
 const Steps=load(path.join(root,'components/CalculationSteps.tsx')).default;
 const Lesson=load(path.join(root,'components/BalanceLesson.tsx')).default;
 const MathText=load(path.join(root,'components/MathText.tsx')).default;
 for(const separator of ['\n','\\n']){
  const html=renderToStaticMarkup(React.createElement(Steps,{text:`x + 3 = 7${separator}x = 4`,inlineChain:true}));
  assert.equal((html.match(/class="calculation-group"/g)||[]).length,2);
  assert.ok(!html.includes('\\n'));assert.ok(html.includes('<var class="math-variable">x</var>'));
 }
 for(const mode of ['balance-meaning','balance-add','balance-multiply','balance-combine']){
  const html=renderToStaticMarkup(React.createElement(Lesson,{mode}));
  assert.ok(!html.includes('\\n'));assert.ok(html.indexOf('balance-key-equation')<html.indexOf('balance-picture'));
 }
 const html=renderToStaticMarkup(React.createElement(MathText,{text:'x × y / example / X'}));
 assert.equal((html.match(/<var /g)||[]).length,3);
 assert.ok(html.includes(' × '));assert.ok(html.includes('example'));
});

test('balance operations preserve solutions and allow addition, subtraction, multiplication and division',()=>{
 const {initialBalance,operate,solved}=load(path.join(root,'lib/balance.ts'));
 const value=(s,x)=>s.a.n/s.a.d*x+s.b.n/s.b.d;
 for(const [i,x] of [4,6,4,6,4,6,6].entries()){
  let state=initialBalance(i);
  for(const [op,n] of [['+',3],['−',8],['×',4],['÷',3],['÷',7],['×',7]]){
   state=operate(state,op,n);assert.ok(Math.abs(value(state.left,x)-value(state.right,x))<1e-10);
  }
 }
 let state=operate(initialBalance(4),'−',3);state=operate(state,'÷',2);
 assert.ok(solved(state));assert.deepEqual(state.right.b,{n:4,d:1});
 assert.ok(solved(operate(initialBalance(1),'+',2)));
 assert.ok(solved(operate(initialBalance(3),'×',2)));
 assert.throws(()=>operate(state,'÷',0));
});

test('equations course exposes six lessons, diagrams, choices and a hidden introduction solution',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-equations/v1/course.json'));
 const Lesson=load(path.join(root,'components/BalanceLesson.tsx')).default;
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 assert.equal(data.units.length,6);
 const expected=[['x + 3','7','7 = x + 3','両方に2 gずつ足す','4','左辺と右辺が等しい'],['7','11','6','10','7','9'],['6','12','4','14','7/2','15'],['4','6','7','10','5','3'],['x = 7 − 3','x = 4 + 2','x = 13 − 8','x = 9 + 5','x = 15 − 6','x = 12 − 4'],['x = 12 ÷ 3','x = 3 × 2','x = 20 ÷ 5','x = 6 × 4','x = (11 − 3) ÷ 2','x = (4 + 2) × 3']];
 data.units.forEach((u,i)=>{
  u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(o=>o===q.answer).length,1);});
  for(const interactive of [false,true]){
   const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));
   assert.ok(html.includes(interactive?'balance-pans':i>=4?'transfer-example':'<svg'));assert.equal(html.includes('両辺に適用する'),interactive);
  }
 });
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'equations'}));
 assert.ok(intro.includes('箱1個の重さ'));assert.ok(!intro.includes('箱1個4 g'));
});

test('five sets of ten calculations, with no premature fraction division',()=>{
 assert.equal(courseDrills.length,5);
 const expected=[[[1,1],[1,2],[1,1],[2,1],[4,1],[4,1],[3,8],[1,3],[1,2],[3,4]],[[1,6],[2,5],[3,10],[1,5],[2,7],[3,5],[1,3],[2,1],[1,1],[3,4]],[[1,6],[2,3],[1,2],[2,9],[3,4],[6,5],[1,2],[2,3],[3,2],[2,3]],[[3,8],[1,3],[2,5],[1,5],[1,6],[1,8],[1,2],[1,4],[1,6],[2,3]],[[3,1],[3,1],[4,3],[9,8],[2,1],[1,2],[5,6],[2,1],[1,3],[3,5]]];
 courseDrills.forEach((set,i)=>{assert.equal(set.length,10);set.forEach((q,j)=>{
  assert.equal(q.op,i<3?'×':'÷');if(i===3)assert.equal(q.right[1],1);
  const [n,d]=expected[i][j];assert.equal(gradeDrill({n:String(n),d:String(d)},q),'correct');
  assert.equal(gradeDrill({n:String(n*2),d:String(d*2)},q),'correct');
 });});
});
test('all final exercises are word problems; both operation and value must match',()=>{
 assert.equal(wordQuestions.length,6);
 const expected=[[[1,2],[4,1]],[[1,2],[2,1]],[[3,5],[6,1]],[[1,4]],[[2,1]],[[2,3]]];
 wordQuestions.forEach((q,i)=>{assert.ok(q.text.length>25);q.steps.forEach((s,j)=>{
  const [n,d]=expected[i][j];
  assert.equal(gradeWordStep({n:String(n*2),d:String(d*2),op:s.operation},s).correct,true);
  assert.equal(gradeWordStep({n:String(n),d:String(d),op:s.operation==='×'?'÷':'×'},s).correct,false);
  assert.equal(gradeWordStep({n:'',d:'1',op:''},s).status,'blank');
  assert.equal(gradeWordStep({n:'2',d:'0',op:s.operation},s).status,'invalid');
 });});
});
test('all six lessons render with diagrams and the appropriate exercise form',()=>{
 const Lesson=load(path.join(root,'components/FractionCourseLesson.tsx')).default;
 assert.equal(course.units.length,6);assert.equal(new Set(course.units.map(u=>u.id)).size,6);
 course.units.forEach((u,index)=>{
  const html=renderToStaticMarkup(React.createElement(Lesson,{index,onStage:()=>{}}));
  assert.ok(html.includes(u.title));assert.match(html,/<figure/);
  assert.ok(html.includes(index===5?'文章題の答え合わせ':'10問の答え合わせ'));
  assert.ok(!html.includes('NaN'));assert.ok(!html.includes('Infinity'));
  assert.ok(!html.includes('ピザ'));
 });
});
test('chocolate diagrams preserve the whole and distinguish the selected portion',()=>{
 const {ChocolateModel,AreaModel}=load(path.join(root,'components/FractionVisuals.tsx'));
 const bar=renderToStaticMarkup(React.createElement(ChocolateModel,{parts:4,taken:3}));
 assert.ok(bar.includes('板チョコ1枚を4等分して3つ取った図'));
 assert.equal((bar.match(/class="area-taken"/g)||[]).length,3);
 assert.equal((bar.match(/class="area-outside"/g)||[]).length,1);
 for(const d of [2,3,4]){
  const area=renderToStaticMarkup(React.createElement(AreaModel,{a:3,b:4,c:1,d}));
  assert.ok(area.includes(`全体${4*d}マス、もとの量${3*d}マス、取った量3マス`));
 }
 const Lesson=load(path.join(root,'components/FractionCourseLesson.tsx')).default;
 const html=renderToStaticMarkup(React.createElement(Lesson,{index:0,onStage:()=>{}}));
 assert.ok(html.includes('1 ÷ 4 × 3'));
 assert.ok(html.includes('÷4 は ×'));
 assert.ok(html.includes('その量を2等分した1つ分を取る'));
});
test('Introduction shows the challenge and six navigation entries, without its solution',()=>{
 const Fractions=load(path.join(root,'components/Fractions.tsx')).default;
 const html=renderToStaticMarkup(React.createElement(Fractions));
 assert.ok(html.includes('ジュースを、何杯分配れるかな？'));
 assert.ok(html.includes('Unit 6'));assert.ok(!html.includes('Unit 7'));
 assert.ok(!html.includes('4杯分'));assert.ok(!html.includes('文章題の結果'));
});

test('new number courses expose four units and accept equivalent numeric answers',()=>{
 const {default:Course,numericAnswer}=load(path.join(root,'components/NumberCourses.tsx'));
 for(const topic of ['mixed','expressions']){
  const html=renderToStaticMarkup(React.createElement(Course,{topic}));
  assert.ok(html.includes('Unit 4'));assert.ok(!html.includes('Unit 5'));
  const data=load(path.resolve(__dirname,`../../../content/courses/math-grade6/math-grade6-${topic}/v1/course.json`));
  assert.equal(data.units.length,4);
  for(const u of data.units){assert.equal(u.questions.length,6);for(const q of u.questions){if(q.options){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);}else assert.notEqual(numericAnswer(q.answer),null);assert.ok(q.explanation.length>0);}}
 }
 assert.equal(numericAnswer('２／４'),0.5);
 assert.equal(numericAnswer('0.25'),0.25);
 for(const s of ['', '1/0','Infinity','2+3','3/4/5'])assert.equal(numericAnswer(s),null);
});

test('four choices contain one correct value and no equivalent duplicates',()=>{
 const {answerOptions}=load(path.join(root,'components/AnswerChoices.tsx'));
 for(const answer of ['0','1','3/4','6/15','0.25','680'])for(let seed=0;seed<4;seed++){
  const options=answerOptions(answer,seed);assert.equal(options.length,4);
  const values=options.map(s=>{const [n,d=1]=s.split('/').map(Number);return n/d;});
  assert.equal(new Set(values).size,4);assert.equal(options.filter(s=>s===answer).length,1);
 }
});

test('calculation layout separates sentences and keeps each equality chain on one row',()=>{
 const Steps=load(path.join(root,'components/CalculationSteps.tsx')).default;
 const conversion=renderToStaticMarkup(React.createElement(Steps,{inlineChain:true,text:'1 ÷ 10 = 1/10 = 0.1。1 ÷ 100 = 1/100 = 0.01。0.75 = 75/100 = 3/4。'}));
 assert.equal((conversion.match(/class="calculation-row"/g)||[]).length,3);
 assert.ok(!conversion.includes('。'));assert.ok(conversion.includes('aria-label="4分の3"'));
 const vertical=renderToStaticMarkup(React.createElement(Steps,{text:'0.5 + 1/3 = 1/2 + 1/3 = 5/6'}));
 assert.equal((vertical.match(/class="calculation-row"/g)||[]).length,1);
 assert.equal((vertical.match(/＝/g)||[]).length,2);
});

test('expression lessons introduce boxes and keep substitution instructions outside formulas',()=>{
 const Example=load(path.join(root,'components/ExpressionExample.tsx')).default;
 const boxes=renderToStaticMarkup(React.createElement(Example,{mode:'notebooks'}));
 assert.ok(boxes.includes('120 × □'));for(const v of [120,240,360])assert.ok(boxes.includes(`${v}円`));
 for(const n of [1,7,10]){
  const html=renderToStaticMarkup(React.createElement(Example,{mode:'substitute',n}));
  assert.ok(html.includes(`(${n} + 2) × 3`));assert.ok(html.includes(`全部で${(n+2)*3}個`));assert.ok(!html.includes('→'));
 }
});

test('shipping example keeps y on the first line and units outside equations',()=>{
 const Example=load(path.join(root,'components/ShippingExample.tsx')).default;
 for(const [n,total] of [[3,440],[5,680]]){
  const html=renderToStaticMarkup(React.createElement(Example,{n}));
  assert.ok(html.replace(/<[^>]*>/g,'').includes(`y ＝ 120 × ${n} + 80`));
  assert.ok(html.includes(`xに${n}を代入します`));
  assert.ok(html.includes(`答え　${total}円`));
  assert.ok(!html.includes('→'));
  for(const row of html.matchAll(/class="calculation-row">(.*?)<\/span><\/span>/g))assert.ok(!row[1].includes('円'));
 }
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-expressions/v1/course.json'));
 data.units[3].questions.forEach((q,i)=>{
  assert.equal(q.expressionOptions.length,4);assert.equal(new Set(q.expressionOptions).size,4);
  assert.equal(q.expressionOptions.filter(x=>x===q.expression).length,1);
  assert.equal(Number(q.answer),[440,680,380,700,24,4][i]);
  assert.ok(q.prompt.includes('それぞれ選んでください'));assert.ok(q.unit);
 });
});

test('proportion course renders its introduction, diagrams and thirty-three unique four-choice questions',()=>{
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const Visuals=load(path.join(root,'components/ProportionVisuals.tsx')).default;
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-proportion/v1/course.json'));
 const html=renderToStaticMarkup(React.createElement(Course,{topic:'proportion'}));
 assert.ok(html.includes('Unit 5'));assert.ok(html.includes('集まる水は？'));assert.ok(!html.includes('1人分は4'));
 assert.equal(data.units.length,5);
 const expected=[['6','2','y = 100 × x','0','1個80円の品物の個数と代金','3'],['2','(4, 8)','原点を通る直線になる','y = 3 × x','15','0'],['4','1/2','y = 12 ÷ x','12','3','1/3'],['4','2','x × y','原点を通らない曲線になる','8','6 cmから3 cmになる'],['12','4','比例しない','反比例','4 × 3 = 12','半分になる']];
 expected[1].push('毎分4 L','3','横軸と縦軸の目盛りをそろえる');
 data.units.forEach((u,i)=>{
  assert.equal(u.questions.length,i===1?9:6);
  u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});
  for(const interactive of [false,true]){const figure=renderToStaticMarkup(React.createElement(u.mode==='ratio-scale'?load(path.join(root,'components/RatioScaleLesson.tsx')).default:Visuals,{mode:u.mode,interactive}));assert.ok(figure.includes('<table'));assert.ok(!figure.includes('NaN'));assert.ok(!figure.includes('Infinity'));assert.equal(figure.includes('type="range"'),interactive);}
 });
 const Menu=load(path.join(root,'features/grade6/MathCurriculum.tsx')).default;
 const menu=renderToStaticMarkup(React.createElement(Menu,{statistics:null,onBack:()=>{}}));
 assert.ok(menu.indexOf('B 変化と関係')<menu.indexOf('C 図形'));
});

test('ratio course precedes proportion and covers equivalent ratios, reference quantities and cross products',()=>{
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const Visuals=load(path.join(root,'components/RatioVisuals.tsx')).default;
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-ratio/v1/course.json'));
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'ratio'}));
 assert.ok(intro.includes('Unit 6'));assert.ok(intro.includes('シロップ3つ分'));assert.ok(!intro.includes('360'));
 const expected=[['2：4','3対5','5：3','6','100：50','左と右が何の量を表すか'],['1：2','6：10','3：2','2：3','等しくない','シロップ6杯と水12杯'],['1/2','1/3','3/4','比の値がどちらも1/2だから','3/2','何をもとにする量とするか'],['25','20','50%','1：3','150','60'],['3','6','2','20','150','10を5でわるので15も5でわる'],['4と1','4','15 × 2 = 10 × x','360','240','3×9と4×6が違うので等しくない']];
 expected[5].push('600 × 4/6','400','200','90','15','8');
 expected[3].push('20','25','40');
 expected.splice(5,0,['1/2','4 × 5/10','2','6','3','20']);
 assert.equal(data.units.length,7);
 data.units.forEach((u,i)=>{assert.equal(u.questions.length,i===6?12:i===3?9:6);u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});
 for(const interactive of [false,true]){const html=renderToStaticMarkup(React.createElement(u.mode==='ratio-scale'?load(path.join(root,'components/RatioScaleLesson.tsx')).default:Visuals,{mode:u.mode,interactive}));assert.ok(!html.includes('NaN'));assert.ok(!html.includes('Infinity'));assert.equal(html.includes('type="range"'),interactive);}
 });
 const percent=renderToStaticMarkup(React.createElement(Visuals,{mode:'ratio-percent'}));assert.ok(percent.includes('25'));assert.ok(percent.includes('20'));assert.ok(percent.includes('水の量'));assert.ok(percent.includes('全体'));
 const Menu=load(path.join(root,'features/grade6/MathCurriculum.tsx')).default;
 const menu=renderToStaticMarkup(React.createElement(Menu,{statistics:null,onBack:()=>{}}));assert.ok(menu.indexOf('<strong>比</strong>')<menu.indexOf('<strong>比例と反比例</strong>'));
});

test('unrolled ring centerlines retain circumference and end at triangle rows',()=>{
 const {unrollPoint,ringProgress,RING_CENTER,TRIANGLE_TOP}=load(path.join(root,'lib/circleUnroll.ts'));
 for(const radius of [1,40,88])for(const progress of [0,0.25,0.5,0.75,1]){
  let length=0,previous=unrollPoint(radius,progress,-Math.PI);
  for(let i=1;i<=2000;i++){const p=unrollPoint(radius,progress,-Math.PI+2*Math.PI*i/2000);length+=Math.hypot(p[0]-previous[0],p[1]-previous[1]);previous=p;}
  assert.ok(Math.abs(length-2*Math.PI*radius)<0.001);
  if(progress===1){assert.ok(Math.abs(previous[0]-RING_CENTER[0]-Math.PI*radius)<1e-10);assert.equal(previous[1],TRIANGLE_TOP+radius);}
 }
 for(const count of [16,32,64])for(let i=0;i<count;i++){assert.equal(ringProgress(0,i,count),0);assert.equal(ringProgress(1,i,count),1);}
 const {CircleUnrollPicture}=load(path.join(root,'components/CircleUnroll.tsx'));
 for(const progress of [0,0.5,1]){const html=renderToStaticMarkup(React.createElement(CircleUnrollPicture,{progress,count:32}));assert.ok(!html.includes('NaN'));assert.ok(html.includes('高さ：半径'));}
});

test('estimation lessons distinguish approximate shapes, rounding and area bounds',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-estimation/v1/course.json'));
 const {default:Lesson,roundTo,pondPoints}=load(path.join(root,'components/EstimationLesson.tsx'));
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 for(const [n,p,result] of [[248,10,250],[248,100,200],[345,10,350],[149,100,100],[150,100,200],[19.6,1,20],[29.7,1,30]])assert.equal(roundTo(n,p),result);
 const expected=[['250','200','350','100','約20 m','一の位'],['概形','約600 m²','約48 m²','池より大きい','はみ出す部分と足りない部分の広さを比べる','みなした形・式・約を付けた答えを示す'],['4','13','約52 m²','大きめになる','各マスに入る部分が平均で半分くらいか','約16 m²'],['384 m²以上','816 m²以下','約900 m²','384','816','範囲には合うが、正確だと決まったわけではない'],['約30 m','約20 m','20 × 30','約600 m²','みなした形・使った長さ・丸め方','境界や寸法を詳しく測り直す']];
 assert.equal(data.units.length,5);
 data.units.forEach((u,i)=>{assert.equal(u.questions.length,6);u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});for(const interactive of [false,true]){const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));assert.ok(html.includes('<svg'));assert.ok(!html.includes('NaN'));assert.equal(/<input|<select|<button/.test(html),interactive);}});
 // Verify the illustrated enclosing rectangle and the whole inner rectangle.
 const inside=(x,y)=>{let hit=false;for(let i=0,j=pondPoints.length-1;i<pondPoints.length;j=i++){const [a,b]=pondPoints[i],[c,d]=pondPoints[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;};
 for(const [x,y] of pondPoints){assert.ok(x>=0&&x<=34&&y>=0&&y<=24);}
 for(let x=5;x<=29;x+=0.5)for(let y=4;y<=20;y+=0.5)assert.ok(inside(x,y));
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'estimation'}));assert.ok(intro.includes('Unit 5'));assert.ok(!intro.includes('600'));assert.equal(data.units[4].writingTasks[0].id,'explain');
});

test('volume lessons check base area, height, capacity and conserved water volume',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-volume/v1/course.json'));
 const {default:Lesson,PrismPicture,CylinderPicture,volumeValue}=load(path.join(root,'components/VolumeLesson.tsx'));
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const expected=[['1辺1 cmの立方体1個分','6','24','40','2つの底面の間の垂直な距離','底面積 × 高さ'],['三角柱','6','30','36','(4 × 3 ÷ 2) × 5','2'],['円','4','12.56','37.68','141.3','4 × 4 × 3.14 × 2'],['1','1','1.5','2000','容器の内側の寸法','1'],['942','150','6.28','6','200 cm³あふれる','水の体積']];
 assert.equal(data.units.length,5);
 data.units.forEach((u,i)=>{assert.equal(u.questions.length,6);u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});for(const interactive of [false,true]){const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));assert.ok(html.includes('<svg'));assert.ok(!html.includes('NaN'));assert.equal(/<input|<select/.test(html),interactive);}});
 assert.equal(volumeValue(3*3*3.14,5),141.3);assert.equal(volumeValue(5*5*3.14,12),942);
 for(const width of [10,15,20]){const depth=942/(10*width);assert.ok(depth<20);assert.ok(Math.abs(10*width*depth-942)<1e-8);const html=renderToStaticMarkup(React.createElement(PrismPicture,{width,depth:10,height:20,water:depth,capacity:true}));assert.ok(html.includes(`水の深さ${depth} cm`));}
 const cylinder=renderToStaticMarkup(React.createElement(CylinderPicture,{radius:5,height:12,diameter:true}));assert.ok(cylinder.includes('直径10 cm'));
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'volume'}));assert.ok(intro.includes('Unit 5'));assert.ok(!intro.includes('6.28'));assert.ok(!intro.includes('942'));
 const Writing=load(path.join(root,'components/WritingPractice.tsx')).default;
 const html=renderToStaticMarkup(React.createElement(Writing,{topic:'volume',unit:5,tasks:data.units[4].writingTasks}));assert.ok(html.includes('説明を送ってAI添削を見る'));assert.ok(html.includes('<textarea'));
});

test('circle curriculum has checked answers, diagrams and a final explanation task',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-circle/v1/course.json'));
 const {default:Lesson,circleArea,CirclePieces}=load(path.join(root,'components/CircleLesson.tsx'));
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const expected=[['面積','8','6','cm²','どの向きでも等しい','1辺1 cmの正方形の広さ'],['4','半径','3より大きく4より小さい','せまくなる','3.14はπの近似値','10π cm'],['3.14','12.56','28.26','50.24','78.5','113.04','153.86','200.96','78.5','153.86','254.34','314'],['12.56','28.26','50.24','78.5','3 × 3 × 3.14','78.5 m²'],['4','9','1/4','9','円周は2倍、面積は4倍','1/4'],['5','50.24','28.26','56.52','15.7','大きい円の面積から花だんの面積を引く','57','13.76','56.52','18.24']];
 assert.equal(data.units.length,6);
 data.units.forEach((u,i)=>{
  assert.equal(u.questions.length,expected[i].length);
  u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});
  for(const interactive of [false,true]){const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));assert.ok(html.includes('<svg'));assert.ok(!html.includes('NaN'));assert.equal(/<input|<select/.test(html),interactive);}
 });
 for(const count of [8,16,32,64]){
  const html=renderToStaticMarkup(React.createElement(CirclePieces,{count}));assert.equal((html.match(/<path /g)||[]).length,count*2);assert.ok(!html.includes('NaN'));
 }
 for(const r of [1,2,3,4,5,6,8,9])assert.ok(Math.abs(circleArea(r)-3.14*r*r)<1e-10);
 assert.ok(Math.abs(circleArea(5)-circleArea(4)-28.26)<1e-10);
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'circle'}));assert.ok(intro.includes('Unit 6'));assert.ok(intro.includes('直径8'));assert.ok(!intro.includes('28.26'));
 assert.equal(data.units[5].writingTasks[0].id,'explain');
});

test('symmetry transforms distinguish reflection from half-turns',()=>{
 const {shapes,reflect,halfTurn,overlaps}=load(path.join(root,'lib/symmetry.ts'));
 for(const [kind,s] of Object.entries(shapes)){
  assert.equal(overlaps(s.points,s.points.map(halfTurn)),s.pointSymmetric,kind);
  for(const p of s.points){halfTurn(halfTurn(p)).forEach((v,i)=>assert.ok(Math.abs(v-p[i])<1e-7));}
 }
 for(const [kind,axis,expected] of [['rectangle','vertical',true],['rectangle','diagonal',false],['square','diagonal',true],['parallelogram','vertical',false],['triangle','vertical',true],['pentagon','vertical',true],['pentagon','horizontal',false],['hexagon','vertical',true],['hexagon','horizontal',true]]){
  assert.equal(overlaps(shapes[kind].points,shapes[kind].points.map(p=>reflect(p,axis))),expected);
 }
 assert.deepEqual(reflect([120,110]),[240,110]);assert.deepEqual(halfTurn([120,110]),[240,170]);
});

test('symmetry lessons render diagrams and thirty unambiguous questions',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-symmetry/v1/course.json'));
 const Lesson=load(path.join(root,'components/SymmetryLesson.tsx')).default;
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const expected=[['線対称','対称の軸','4','2','重ならない','軸で折って重なるか調べる'],['右2マス','90','3','もとの点','同じ高さで、軸の反対側に同じ距離を取る','4'],['180','対称の中心','2本の対角線が交わる点','右下の頂点','中心のまわりに180°回す','ある'],['右2マス、下1マス','対称の中心','4','5','左3マス、下2マス','もとのO'],['線対称でも点対称でもある','2','点対称だが線対称ではない','点対称ではない','示した軸で折ると、対応する点と辺が重なる','結ぶ線が中心を通り、中心までの距離が等しい']];
 assert.equal(data.units.length,5);
 data.units.forEach((u,i)=>{
  assert.equal(u.questions.length,6);
  u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});
  for(const interactive of [false,true]){const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));assert.ok(html.includes('<svg'));assert.ok(!html.includes('NaN'));assert.equal(html.includes('<button'),interactive);}
 });
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'symmetry'}));assert.ok(intro.includes('Unit 5'));assert.ok(intro.includes('公園のマーク'));
});

test('final writing activities are available for scaling, proportion and symmetry',()=>{
 const Writing=load(path.join(root,'components/WritingPractice.tsx')).default;
 for(const topic of ['scaling','proportion','symmetry']){
  const data=load(path.resolve(__dirname,`../../../content/courses/math-grade6/math-grade6-${topic}/v1/course.json`));
  const tasks=data.units[4].writingTasks;assert.equal(tasks.length,1);assert.ok(tasks[0].rubric);
  const html=renderToStaticMarkup(React.createElement(Writing,{topic,unit:5,tasks}));assert.ok(html.includes('説明を送ってAI添削を見る'));assert.ok(html.includes('<textarea'));
 }
});

test('ratio writing prompts, illustrations and whole-share fractions are available',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-ratio/v1/course.json'));
 const Writing=load(path.join(root,'components/WritingPractice.tsx')).default;
 const {default:Pictures,WholeRatioPicture}=load(path.join(root,'components/RatioReadingPictures.tsx'));
 const Visuals=load(path.join(root,'components/RatioVisuals.tsx')).default;
 data.units.forEach((u,i)=>{
  assert.equal(u.writingTasks.length,i===6?2:1);
  const html=renderToStaticMarkup(React.createElement(Writing,{unit:i+1,tasks:u.writingTasks}));
  assert.ok(html.includes('説明を送ってAI添削を見る'));assert.ok(html.includes('maxLength="2000"'));assert.ok(html.includes('disabled'));
  if(i<5)assert.ok(renderToStaticMarkup(React.createElement(Pictures,{mode:u.mode})).includes('<svg'));
 });
 const cross=renderToStaticMarkup(React.createElement(Visuals,{mode:'ratio-cross'}));assert.ok(cross.includes('ratio-inner'));assert.ok(cross.includes('ratio-outer'));
 const whole=renderToStaticMarkup(React.createElement(WholeRatioPicture));assert.ok(whole.includes('6分の4'));assert.ok(whole.includes('水400 mL'));assert.ok(whole.includes('シロップ200 mL'));
});
test('statistical inquiry keeps bins, medians and conclusions consistent',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-inquiry/v1/course.json'));
 const {default:Lesson,summarizeReading}=load(path.join(root,'components/InquiryLesson.tsx'));
 assert.deepEqual(summarizeReading(data.dataset.A),{sum:150,mean:15,median:15,bins:[2,4,3,1,0,0,0]});
 assert.deepEqual(summarizeReading(data.dataset.B),{sum:150,mean:15,median:10,bins:[4,3,2,0,0,0,1]});
 assert.deepEqual(summarizeReading([60,10,0,20]).bins,[1,1,1,0,0,0,1]);
 assert.equal(summarizeReading([20,0,10]).median,10);
 assert.equal(data.units.length,5);
 data.units.forEach(u=>{
  assert.equal(u.questions.length,5);
  u.questions.forEach(q=>{assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);assert.ok(q.prompt.endsWith('選んでください。'));});
  for(const interactive of [false,true]){
   const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));
   assert.ok(!html.includes('NaN'));assert.equal(html.includes('<select'),interactive);
   if(!interactive)assert.ok(html.includes('<svg')||html.includes('<table'));
  }
 });
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'inquiry'}));
 assert.ok(intro.includes('Unit 5'));assert.ok(intro.includes('架空'));assert.ok(!intro.includes('平均15分'));
 const Writing=load(path.join(root,'components/WritingPractice.tsx')).default;
 const writing=renderToStaticMarkup(React.createElement(Writing,{topic:'inquiry',unit:5,tasks:data.units[4].writingTasks}));
 assert.ok(writing.includes('<textarea'));assert.ok(writing.includes('説明を送ってAI添削を見る'));
});
test('probability counts ordered and unordered outcomes and checks every answer',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-probability/v1/course.json'));
 const {default:Lesson,arrangements,pairs,matchingCards}=load(path.join(root,'components/ProbabilityLesson.tsx'));
 assert.deepEqual(arrangements(['A','B','C'],3).map(p=>p.join('')),['ABC','ACB','BAC','BCA','CAB','CBA']);
 assert.deepEqual(pairs(['A','B','C','D']).map(p=>p.join('')),['AB','AC','AD','BC','BD','CD']);
 assert.equal(arrangements(['A','B','C','D'],2).length,12);
 assert.deepEqual(matchingCards('even'),[2,4,6]);assert.deepEqual(matchingCards('large'),[5,6]);assert.deepEqual(matchingCards('impossible'),[]);assert.equal(matchingCards('all').length,6);
 const expected=[['6通り','6通り','飲み物とパンの一つの組み合わせ','順序を決めて表に書く','12通り'],['6通り','2通り','6個','別の並び方として数える','AまたはC'],['6通り','同じ組として1回だけ数える','12通り','3通り','同じ人を2人として選べないから'],['1/2','1/3','0','1','必ず1回当たるとは限らない'],['1/2','1/3','Aルール','3/10','3通り']];
 assert.equal(data.units.length,5);
 data.units.forEach((u,i)=>{
  assert.equal(u.questions.length,5);
  u.questions.forEach((q,j)=>{assert.equal(q.answer,expected[i][j]);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);});
  for(const interactive of [false,true]){const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode,interactive}));assert.ok(!html.includes('NaN'));assert.equal(html.includes('<select'),interactive);assert.ok(html.includes('<svg')||html.includes('<table'));}
 });
 const Course=load(path.join(root,'components/NumberCourses.tsx')).default;
 const intro=renderToStaticMarkup(React.createElement(Course,{topic:'probability'}));assert.ok(intro.includes('Unit 5'));assert.ok(intro.includes('発展'));assert.ok(!intro.includes('Aルールのほうが当たりやすい'));
 const Writing=load(path.join(root,'components/WritingPractice.tsx')).default;
 assert.ok(renderToStaticMarkup(React.createElement(Writing,{topic:'probability',unit:5,tasks:data.units[4].writingTasks})).includes('説明を送ってAI添削を見る'));
});
test('domain reviews cover all topics, split into complete sets and retry only missed answers',()=>{
 const {reviewDomains,reviewSets,reviewResult}=load(path.join(root,'lib/domainReview.ts'));
 const Review=load(path.join(root,'components/DomainReview.tsx')).default;
 const expectedTopics=[4,2,5,3];
 for(const [i,d] of reviewDomains.entries()){
  const count=d.id==="C"?50:40;assert.equal(d.questions.length,count);assert.equal(new Set(d.questions.map(q=>q.id)).size,count);
  assert.equal(new Set(d.questions.map(q=>q.topic)).size,expectedTopics[i]);
  const sets=reviewSets(d.questions);assert.equal(sets.length,count/10);assert.ok(sets.every(s=>s.length===10));
  assert.equal(new Set(sets.flat().map(q=>q.id)).size,count);
  for(const q of d.questions){assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>v===q.answer).length,1);assert.ok(q.explanation);assert.ok(q.prompt.endsWith('選んでください。'));}
  for(const c of new Set(d.questions.map(q=>q.category))){const subset=reviewSets(d.questions,c).flat();assert.ok(subset.every(q=>q.category===c));assert.equal(subset.length,d.questions.filter(q=>q.category===c).length);}
  const qs=sets[0],answers={[qs[0].id]:qs[0].answer,[qs[1].id]:qs[1].options.find(o=>o!==qs[1].answer)};
  const result=reviewResult(qs,answers);assert.equal(result.correct,1);assert.equal(result.unanswered,8);assert.equal(result.retry.length,9);assert.ok(!result.retry.includes(qs[0]));
  assert.equal(reviewResult(qs,Object.fromEntries(qs.map(q=>[q.id,q.answer]))).retry.length,0);
  const html=renderToStaticMarkup(React.createElement(Review,{domain:d.id}));assert.ok(html.includes('全'+count+'問'));assert.ok(html.includes('セット4'));assert.ok(!html.includes('正しい答え：'));
 }
 const number=s=>{const [a,b='1']=s.split('/');return Number(a)/Number(b)};
 const a=reviewDomains[0].questions;
 for(let i=1;i<=5;i++){assert.ok(Math.abs(number(a[(i-1)*2].answer)-i/(i+1)*2/3)<1e-10);assert.equal(number(a[(i-1)*2+1].answer),i);assert.ok(Math.abs(number(a[10+(i-1)*2].answer)-(i/4+1/3))<1e-10);}
 const c=reviewDomains[2].questions;
 for(let i=2;i<=5;i++){assert.ok(Math.abs(number(c[16+(i-2)*2].answer)-i*i*3.14)<1e-10);assert.ok(Math.abs(number(c[24+(i-2)*2+1].answer)-12.56*i)<1e-10);}
 const d=reviewDomains[3].questions;
 for(let i=1;i<=4;i++){assert.equal(number(d[(i-1)*4].answer),i+2);assert.equal(number(d[(i-1)*4+1].answer),i+2.5);const q=d[(i-1)*4+3];assert.equal(number(q.answer),[2,3,2,1][i-1]);assert.equal(q.chart.bins.reduce((a,b)=>a+b,0),8);}
 const Menu=load(path.join(root,'features/grade6/MathCurriculum.tsx')).default;
 const menu=renderToStaticMarkup(React.createElement(Menu,{statistics:null,onBack:()=>{}}));for(const title of reviewDomains.map(d=>d.title))assert.ok(menu.includes(title+' まとめの練習問題'));
});
test('polygon bounds enclose pi and Fourier waves agree with the Basel partial sums',()=>{
 const {polygonPiBounds,regularVertices,baselSum,sawWave}=load(path.join(root,'lib/piExploration.ts'));
 let prev={lower:0,upper:4};
 for(const n of [6,12,24,48,96,192,384]){
  const b=polygonPiBounds(n);assert.ok(b.lower<Math.PI&&Math.PI<b.upper);assert.ok(b.lower>prev.lower&&b.upper<prev.upper);prev=b;
  const vertices=regularVertices(n,100,0,0);assert.equal(vertices.length,n);
  const perimeter=vertices.reduce((s,p,i)=>s+Math.hypot(p[0]-vertices[(i+1)%n][0],p[1]-vertices[(i+1)%n][1]),0);
  assert.ok(Math.abs(perimeter/200-b.lower)<1e-10);
 }
 assert.ok(Math.abs(polygonPiBounds(6).lower-3)<1e-10);
 assert.equal(polygonPiBounds(96).lower.toFixed(2),'3.14');assert.equal(polygonPiBounds(96).upper.toFixed(2),'3.14');
 assert.equal(baselSum(2),1.25);assert.ok(Math.sqrt(6*baselSum(1000))<Math.PI);
 for(const n of [1,5,20,50]){
  const count=2048;let avg=0;for(let i=0;i<count;i++)avg+=sawWave(i*2*Math.PI/count,n)**2/count;
  assert.ok(Math.abs(avg-2*baselSum(n))<1e-10);
  assert.ok(Math.abs(sawWave(0,n))<1e-10);assert.ok(Math.abs(sawWave(2*Math.PI,n))<1e-10);
 }
 const Wave=load(path.join(root,'components/PiWave.tsx')).default;
 const html=renderToStaticMarkup(React.createElement(Wave));assert.ok(html.includes('バーゼル問題'));assert.ok(html.includes('6分のπ²'));assert.ok(html.includes('円と波を動かす'));assert.ok(!html.includes('NaN'));
});



test('geometry review diagrams match independently calculated areas and volumes',()=>{
 const {reviewDomains}=load(path.join(root,'lib/domainReview.ts'));
 const Figure=load(path.join(root,'components/GeometryReviewFigure.tsx')).default;
 const items=reviewDomains.find(d=>d.id==='C').questions.filter(q=>q.geometry);
 assert.equal(items.length,10);
 for(const q of items){
  const {kind,size:s,height:h,inner:r}=q.geometry;
  const expected=kind==='half-cylinder'?Math.PI*s*s*h/2:kind==='quarter-cylinder'?Math.PI*s*s*h/4:kind==='three-quarter-cylinder'?Math.PI*s*s*h*3/4:kind==='hollow-cylinder'?Math.PI*(s*s-r*r)*h:kind==='lens'?s*s*(Math.PI/2-1):kind==='square-minus-circle'?s*s-Math.PI*(s/2)**2:kind==='semicircle'?Math.PI*(s/2)**2/2:s*s*(Math.PI/4-0.5);
  // Independent geometric formula, with the exercise's stipulated pi approximation.
  const exact314=kind==='half-cylinder'?3.14*s*s*h/2:kind==='quarter-cylinder'?3.14*s*s*h/4:kind==='three-quarter-cylinder'?3.14*s*s*h*3/4:kind==='hollow-cylinder'?3.14*(s*s-r*r)*h:kind==='lens'?s*s*(3.14/2-1):kind==='square-minus-circle'?s*s-3.14*(s/2)**2:kind==='semicircle'?3.14*(s/2)**2/2:s*s*(3.14/4-0.5);
  assert.ok(Math.abs(Number(q.answer)-exact314)<1e-9,q.id);assert.ok(Math.abs(expected-exact314)<0.3,q.id);
  const html=renderToStaticMarkup(React.createElement(Figure,{figure:q.geometry}));
  assert.ok(html.includes('role="img"'));assert.ok(html.includes('色のついた部分'));assert.ok(!html.includes('NaN'));assert.ok(!html.includes(q.answer));
 }
});

test('sharing diagrams use one fixed litre scale and conserve the amount across people',()=>{
 const {SharingModel}=load(path.join(root,'components/FractionVisuals.tsx'));
 for(const [n,d] of [[3,4],[2,3],[4,5],[1,2]])for(const people of [2,3,4,5]){
  const html=renderToStaticMarkup(React.createElement(SharingModel,{n,d,people}));
  const widths=[...html.matchAll(/<rect[^>]*width="([^"]+)"[^>]*fill="#d6a650"/g)].map(m=>Number(m[1]));
  assert.equal(widths.length,people+1);
  assert.ok(Math.abs(widths[0]/360-n/d)<1e-12);
  assert.ok(Math.abs(widths.slice(1).reduce((a,b)=>a+b,0)-widths[0])<1e-10);
  assert.ok(widths.slice(1).every(w=>Math.abs(w-widths[0]/people)<1e-12));
  const initial=renderToStaticMarkup(React.createElement(SharingModel,{n,d,people,divided:false}));
  assert.ok(initial.includes('まだ分けていません'));assert.ok(!initial.includes('人目'));
 }
});

test('fraction division diagrams preserve the dividend and distinguish partial groups',()=>{
 const {DivisionPicture,EquivalentChocolate}=load(path.join(root,'components/FractionDivisionMeaning.tsx'));
 for(const [a,b,c,d,expectedGroups] of [[1,1,1,3,3],[3,4,1,4,3],[1,2,1,4,2],[3,4,1,2,2],[3,4,2,3,2]]){
  const html=renderToStaticMarkup(React.createElement(DivisionPicture,{a,b,c,d}));
  const result=html.match(/<svg[^>]*aria-label="もとの量を1個分ずつ区切った図[^]*?<\/svg>/)[0];
  const widths=[...result.matchAll(/<rect[^>]*? width="([\d.]+)"/g)].map(m=>Number(m[1])).slice(1);
  assert.equal(widths.length,expectedGroups);
  assert.ok(Math.abs(widths.reduce((s,n)=>s+n,0)-360*a/b)<1e-8);
  assert.ok(widths.every(w=>w<=360*c/d+1e-8));
  assert.equal(result.includes('一部分'),a*d%(b*c)!==0);
  const initial=renderToStaticMarkup(React.createElement(DivisionPicture,{a,b,c,d,reveal:false}));
  assert.ok(!initial.includes('個目'));assert.ok(!initial.includes('答えは'));
 }
 const equivalent=renderToStaticMarkup(React.createElement(EquivalentChocolate));
 for(const [d,n] of [[2,1],[4,2],[6,3]])assert.ok(equivalent.includes(`板チョコ1枚を${d}等分して${n}つ取った図`));
});

test('word problems provide fifty checked equations, worked steps and geometry diagrams',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-wordproblems/v1/course.json'));
 const {default:Lesson,WordProblemsIntro,wordProblemValue}=load(path.join(root,'components/WordProblemsLesson.tsx'));
 const expected=[[23,32,18,15,18,25,30,50,42,50],[5,7,6,8,7,24,40,36,35,54],[20,10,8,10,6,12,15,10,18,12],[10,18,25,20,35,7,9,12,8,10],[5,4,6,3,20,6,6,10,24,10]];
 const value=(s,x)=>{const expression=s.replaceAll('x',String(x)).replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/');assert.match(expression,/^[\d\s.+*/()\-]+$/);return Function(`return (${expression})`)();};
 const holds=(s,x)=>{const [l,r]=s.split('=');return Math.abs(value(l,x)-value(r,x))<1e-8};
 assert.equal(data.units.length,5);
 data.units.forEach((u,i)=>{
  assert.equal(u.questions.length,10);
  u.questions.forEach((q,j)=>{
   const x=expected[i][j];assert.equal(Number(q.answer),x);
   assert.ok(holds(q.expression,x));assert.ok(holds(q.check,x));
   assert.equal(q.expressionOptions.filter(e=>holds(e,x)).length,1);
   assert.equal(new Set(q.options).size,4);assert.equal(new Set(q.expressionOptions).size,4);
   assert.ok(q.options.includes(q.answer));
   for(const step of q.steps)assert.ok(holds(step.equation,x));
   assert.equal(wordProblemValue(q.model,x),q.model.target);
   assert.ok(!holds(q.expression,x+1));
  });
  assert.equal(u.examples.length,4);
  for(const e of u.examples){
   assert.ok(holds(e.translations.at(-1).expression,Number(e.answer)));
   assert.ok(holds(e.check,Number(e.answer)));
   for(const step of e.steps)assert.ok(holds(step.equation,Number(e.answer)));
  }
  const html=renderToStaticMarkup(React.createElement(Lesson,{mode:u.mode}));
  assert.ok(!/<select|<input|<button/.test(html));
  assert.equal((html.match(/文章をそのまま式にしてみよう/g)||[]).length,4);
  assert.ok(html.indexOf(u.examples[0].story)<html.indexOf('文章をそのまま式にしてみよう'));
  assert.ok(html.includes('できた式を使って、答えを求めよう'));

 });
 const intro=renderToStaticMarkup(React.createElement(WordProblemsIntro));assert.ok(intro.includes('100'));assert.ok(intro.includes('20人'));assert.ok(!intro.includes('答え'));
 const menu=renderToStaticMarkup(React.createElement(load(path.join(root,'features/grade6/MathCurriculum.tsx')).default,{statistics:null,onBack:()=>{}}));
 assert.ok(menu.indexOf('等式の性質：天秤で考えよう')<menu.indexOf('文章をそのまま式であらわそう'));
 const courseHtml=renderToStaticMarkup(React.createElement(load(path.join(root,'components/NumberCourses.tsx')).default,{topic:'wordproblems'}));assert.ok(courseHtml.includes('Unit 5'));assert.ok(courseHtml.includes('先生に'));
});

test('word problems skip the lab but keep assessment stage 2 for the teacher',()=>{
 const {lessonStages}=load(path.join(root,'components/NumberCourses.tsx'));
 assert.deepEqual(lessonStages('wordproblems'),[{id:0,label:'読んでみよう'},{id:2,label:'練習問題'}]);
 assert.equal(lessonStages('equations').length,3);
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-wordproblems/v1/course.json'));
 const first=data.units[0].examples[0];
 assert.equal(first.story,'ある数に12をたすと35です。ある数はなんでしょう？');
 assert.deepEqual(first.translations.map(r=>r.expression),['x','x + 12','x + 12 = 35']);
 assert.equal(first.steps[0].equation,'x = 35 − 12');
});

test('word problems express division as multiplication by a stacked reciprocal',()=>{
 const data=load(path.resolve(__dirname,'../../../content/courses/math-grade6/math-grade6-wordproblems/v1/course.json'));
 const Lesson=load(path.join(root,'components/WordProblemsLesson.tsx')).default;
 assert.ok(!JSON.stringify(data).includes('÷'));
 assert.equal(data.units[1].questions[5].expression,'x × 1/6 = 4');
 assert.equal(data.units[2].questions[0].expression,'(100 − x) × 1/20 = 4');
 assert.ok(data.units[1].examples[0].steps.some(s=>s.equation==='x = 600 × 1/120'));
 for(const mode of ['wordproblems-2','wordproblems-3']){
  const html=renderToStaticMarkup(React.createElement(Lesson,{mode}));
  assert.ok(html.includes('class="math-fraction"'));assert.ok(html.includes('逆数'));assert.ok(!html.includes('÷'));
 }
});

test('line symmetry drawing offers discrete position buttons and point symmetry retains rotation controls',()=>{
 const Lesson=load(path.join(root,'components/SymmetryLesson.tsx')).default;
 const line=renderToStaticMarkup(React.createElement(Lesson,{mode:'symmetry-line-draw',interactive:true}));
 assert.ok(!line.includes('type="range"'));
 for(const direction of ['左','上'])for(const n of direction==='左'?[1,2,3,4]:[1,2,3])assert.ok(line.includes(`${direction}に${n}マス`));
 assert.equal((line.match(/aria-pressed="true"/g)||[]).length,2);
 const point=renderToStaticMarkup(React.createElement(Lesson,{mode:'symmetry-point',interactive:true}));
 assert.ok(point.includes('180°回して比べる'));
 const Rotation=load(path.join(root,'components/SymmetryRotation.tsx')).default;
 const moving=renderToStaticMarkup(React.createElement(Rotation,{kind:'rectangle',onComplete:()=>{}}));
 assert.ok(moving.includes('symmetry-rotating-copy'));assert.ok(moving.includes('180°回転'));
});


test('regular pentagons and hexagons have equal sides and complete vertex labels',()=>{
 const {shapes}=load(path.join(root,'lib/symmetry.ts'));
 const {SymmetryShape}=load(path.join(root,'components/SymmetryLesson.tsx'));
 for(const [kind,count] of [['pentagon',5],['hexagon',6]]){
  const shape=shapes[kind];assert.equal(shape.points.length,count);assert.equal(shape.axes,count);
  const lengths=shape.points.map(([x,y],i)=>Math.hypot(x-shape.points[(i+1)%count][0],y-shape.points[(i+1)%count][1]));
  assert.ok(lengths.every(n=>Math.abs(n-lengths[0])<1e-7));
  const html=renderToStaticMarkup(React.createElement(SymmetryShape,{kind,operation:'point',display:'separate'}));
  for(const label of 'ABCDEF'.slice(0,count))assert.ok(html.includes(label+'′'));
  assert.ok(!html.includes('undefined'));
 }
});

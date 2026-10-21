const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../src/lib/fractionDrill.ts'),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const loaded={exports:{}};
new Function('exports','module',compiled)(loaded.exports,loaded);
const {fractionDrill,gradeDrill}=loaded.exports;

test('ten practice questions have the expected numerical answers',()=>{
 const expected=[[2,1],[4,1],[8,1],[6,1],[1,1],[2,1],[6,5],[3,2],[3,1],[4,1]];
 assert.equal(fractionDrill.length,10);
 expected.forEach(([n,d],i)=>assert.equal(gradeDrill({n:String(n),d:String(d)},fractionDrill[i]),'correct'));
});
test('equivalent unreduced and improper fractions are accepted',()=>{
 assert.equal(gradeDrill({n:'12',d:'10'},fractionDrill[6]),'correct');
 assert.equal(gradeDrill({n:'6',d:'4'},fractionDrill[7]),'correct');
 assert.equal(gradeDrill({n:'8',d:'4'},fractionDrill[0]),'correct');
});
test('unanswered fields and invalid values remain distinct from wrong answers',()=>{
 const q=fractionDrill[0];
 for(const answer of [{n:'',d:'1'},{n:'2',d:''},{n:' ',d:'1'}])assert.equal(gradeDrill(answer,q),'blank');
 for(const answer of [{n:'2',d:'0'},{n:'-2',d:'1'},{n:'1.5',d:'1'},{n:'NaN',d:'1'},{n:'10001',d:'1'},{n:'2',d:'10001'},{n:'2',d:'1.5'}])assert.equal(gradeDrill(answer,q),'invalid');
 assert.equal(gradeDrill({n:'0',d:'1'},q),'incorrect');
 assert.equal(gradeDrill({n:'3',d:'1'},q),'incorrect');
});
test('correcting an answer recomputes its status without changing the question',()=>{
 const q=fractionDrill[0];
 assert.equal(gradeDrill({n:'3',d:'1'},q),'incorrect');
 assert.equal(gradeDrill({n:'2',d:'1'},q),'correct');
 assert.deepEqual(q.answer,[2,1]);
});
const {unitTwoDrill}=loaded.exports;
test('Unit 2 has ten multiplication problems with independently checked answers',()=>{
 const expected=[[1,4],[3,8],[1,3],[2,5],[1,6],[1,4],[4,9],[2,5],[1,2],[3,4]];
 assert.equal(unitTwoDrill.length,10);
 expected.forEach(([n,d],i)=>{
  const q=unitTwoDrill[i];
  assert.equal(q.op,'×');
  assert.equal(q.left[0]*q.right[0]*d,q.left[1]*q.right[1]*n);
  assert.equal(gradeDrill({n:String(n),d:String(d)},q),'correct');
  assert.equal(gradeDrill({n:String(n*2),d:String(d*2)},q),'correct');
 });
});

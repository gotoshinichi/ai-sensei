const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const ts=require('../apps/web/node_modules/typescript');
const filename=path.resolve('apps/web/src/features/grade5/mathContent.ts');
const compiled=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{esModuleInterop:true,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const api={};new Function('require','exports',compiled)(createRequire(filename),api);
let cases=0;
function arithmetic(s){s=s.trim().replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-');if(!/^[\d\s.()+*/-]+$/.test(s))throw Error(s);return Function('return ('+s+')')();}
for(const c of api.grade5Courses)for(const u of c.units){
 const l=u.lab;
 for(let value=l.min;value<=l.max+1e-8;value+=l.step){
  const n=Number(value.toFixed(6)),r=api.labResult(l,n);
  if(/NaN|Infinity|undefined/.test(r.detail+r.formula))throw Error(u.id);
  for(const line of r.formula.split('\n')){
   if(!line||line.includes('余り'))continue;
   const sides=line.split('=').map(arithmetic);
   if(sides.some(x=>Math.abs(x-sides[0])>1e-6))throw Error(u.id+': '+line);
  }
  cases++;
 }
}
console.log(`PASS: ${cases} lab states; finite output and exact published equations`);

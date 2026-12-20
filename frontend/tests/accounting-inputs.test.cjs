const {test}=require('node:test'); const assert=require('node:assert/strict'); const ts=require('typescript'); const fs=require('node:fs'); const vm=require('node:vm');
const code=ts.transpileModule(fs.readFileSync(__dirname+'/../src/lib/accounting-inputs.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const box={exports:{}}; vm.runInNewContext(code,box); const api=box.exports;
test('seven dataset inputs pass through unchanged including zero; missing and out-of-range inputs block evaluation',()=>{let d=api.createFinancialDraft();assert.equal(Object.keys(d.values).length,7);assert.equal(api.assessReadiness(d).ready,false);for(const k of Object.keys(d.values))d.values[k]='0.25';d.values.debt_ratio_percent='0';assert.equal(api.assessReadiness(d).ready,true);assert.equal(api.toFinancialData(d).debt_ratio_percent,0);d.values.debt_ratio_percent='1.5';assert.equal(api.assessReadiness(d).ready,false);d.values.debt_ratio_percent='';assert.equal(api.assessReadiness(d).ready,false);});
test('every demo profile is complete and ready to evaluate',()=>{
  const demoCode=ts.transpileModule(fs.readFileSync(__dirname+'/../src/lib/demo-profiles.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  const demoBox={exports:{},require:()=>api}; vm.runInNewContext(demoCode,demoBox);
  const profiles=demoBox.exports.DEMO_PROFILES;
  assert.equal(new Set(profiles.map(p=>p.meta.company_name)).size,profiles.length);
  for(const p of profiles)assert.equal(api.assessReadiness(p.draft).ready,true,p.label);
});

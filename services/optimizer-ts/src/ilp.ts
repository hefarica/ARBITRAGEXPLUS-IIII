import GLPK from 'glpk.js';

export function selectRoutes(cands:any[], riskBudget=0.5, k=5){
  const glpk = GLPK(); // Call GLPK to get the GLPK object
  const obj = { direction: glpk.GLP_MAX, name:'obj', vars: cands.map((c,i)=>({name:`x${i}`,coef:c.gain})) };
  const subjectTo = [
    { name:'risk', vars:cands.map((c,i)=>({name:`x${i}`,coef:c.risk})), bnds:{type:glpk.GLP_UP,ub:riskBudget,lb:0} },
    { name:'k', vars:cands.map((c,i)=>({name:`x${i}`,coef:1})), bnds:{type:glpk.GLP_UP,ub:k,lb:0} },
  ];
  const res = glpk.solve({ name:'ilp', objective: obj, subjectTo, binaries: cands.map((_,i)=>`x${i}`) });
  const pick: number[] = [];
  if (res.result?.vars) {
    for (const varName in res.result.vars) {
      if (Object.prototype.hasOwnProperty.call(res.result.vars, varName)) {
        const value = res.result.vars[varName];
        if (value > 0.5) {
          pick.push(parseInt(varName.slice(1)));
        }
      }
    }
  }
  return pick;
}


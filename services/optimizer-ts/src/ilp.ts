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



export function rankRoutes(routes: any[]): any[] {
  // Implementación de la lógica de clasificación de rutas
  // Utilizar una métrica de puntuación similar a la del motor Rust
  return routes.sort((a, b) => {
    const adjusted_risk_a = Math.max(a.risk_score, 0.0001);
    const sharpe_ratio_a = a.profit_usd / adjusted_risk_a;
    const profit_per_leg_a = a.profit_usd / a.legs;
    const score_a = (sharpe_ratio_a * 0.7) + (profit_per_leg_a * 0.3);

    const adjusted_risk_b = Math.max(b.risk_score, 0.0001);
    const sharpe_ratio_b = b.profit_usd / adjusted_risk_b;
    const profit_per_leg_b = b.profit_usd / b.legs;
    const score_b = (sharpe_ratio_b * 0.7) + (profit_per_leg_b * 0.3);

    return score_b - score_a; // Ordenar de mayor a menor puntuación
  });
}


const fs=require('fs'),path=require('path');
const cfg=JSON.parse(fs.readFileSync('SCRIPTS/expected-structure.json','utf8'));
let ok=true,missing=[];function ex(p){return fs.existsSync(path.resolve(p));}
for(const p of cfg.mustExist){ if(!ex(p)){ ok=false; missing.push(p);} }
if(!ok){ console.error('❌ Faltan rutas:'); for(const m of missing) console.error(' - '+m); process.exit(1);} else {console.log('✅ Estructura OK');}

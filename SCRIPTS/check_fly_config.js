const fs=require('fs');
if(!fs.existsSync('fly.toml')){console.error('❌ Falta fly.toml');process.exit(1);}const s=fs.readFileSync('fly.toml','utf8');
for(const k of ['internal_port','processes','app = "arbitragexplus-iiii"']){ if(!s.includes(k)){ console.error('❌ fly.toml incompleto: '+k); process.exit(1);} }
console.log('✅ fly.toml OK (básico)');

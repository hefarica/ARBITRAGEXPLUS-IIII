import { ethers } from 'ethers';
import Redis from 'ioredis';
import pino from 'pino';

const log = pino({ level: process.env.LOG_LEVEL || 'info' });
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

async function main(){
  while(true){
    const raw = await redis.get('axp:routes');
    const routes = raw ? JSON.parse(raw) : [];
    const armed = routes.filter((r:any)=> r.estado === 'ARMED').sort((a:any,b:any)=> a.prioridad - b.prioridad);
    if (armed.length){
      const r = armed[0];
      log.info({ msg: 'EXEC candidate', r });
      // Aquí: dry-run / simulación gas & slippage antes de ejecutar en cadena
      // En prod: firmar con HSM o key mgmt, nunca hardcode
    }
    await new Promise(r=> setTimeout(r, 5000));
  }
}
main().catch(e=>{ log.error(e); process.exit(1); });

import fastify from 'fastify';
import fastifyCors from '@fastify/cors';
const app = fastify();
await app.register(fastifyCors, { origin: ['https://alpha-flux-terminal.fly.dev','https://arbitragexplus-lb.fly.dev']});
app.get('/', async()=>({message:'API is running'}));
app.get('/health', async()=>({status:'ok'}));
const port = Number(process.env.PORT)||3000; const host='0.0.0.0';
app.listen({port,host},(err,addr)=>{ if(err){console.error(err);process.exit(1);} console.log(`Server ${addr}`);});

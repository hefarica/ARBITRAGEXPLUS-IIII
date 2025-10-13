const fastify = require('fastify');
const app = fastify();

app.get('/', async () => ({ message: 'ArbitrageX LB alive' }));
app.get('/health', async () => ({ status: 'ok' }));

app.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' }, (err, addr) => {
  if (err) { console.error(err); process.exit(1); }
  console.log('LB listening at', addr);
});

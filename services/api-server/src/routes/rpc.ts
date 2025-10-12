import { FastifyInstance } from "fastify";
import { z } from "zod";
import { getCache, setCache } from "../redis";

const RpcLatencySchema = z.object({
  url: z.string().url(),
  latency_ms: z.number(),
  status: z.string(),
});

export async function rpcRoutes(app: FastifyInstance) {
  app.get("/rpc/latency", async (request, reply) => {
    const cachedLatencies = await getCache<z.infer<typeof RpcLatencySchema>[]>("rpc_latencies");
    if (cachedLatencies) {
      return { rpcs: cachedLatencies };
    }

    const rpcEndpoints = [
      "https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID",
      "https://rpc.ankr.com/eth",
    ];

    const latencies = await Promise.all(rpcEndpoints.map(async (url) => {
      const start = Date.now();
      try {
        await new Promise(resolve => setTimeout(resolve, Math.random() * 100 + 50)); // Simular latencia
        const end = Date.now();
        return { url, latency_ms: end - start, status: "ok" };
      } catch (error) {
        app.log.error(`Error al hacer ping a RPC ${url}:`, error);
        return { url, latency_ms: -1, status: "error" };
      }
    }));

    await setCache("rpc_latencies", latencies, 60); // Cache por 1 minuto
    return { rpcs: z.array(RpcLatencySchema).parse(latencies) };
  });
}


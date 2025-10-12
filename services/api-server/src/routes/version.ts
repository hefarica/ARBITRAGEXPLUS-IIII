import type { FastifyInstance } from "fastify";
import { readFileSync } from "fs";
import { join } from "path";

// Intenta leer el package.json para obtener la versión
let packageVersion = "unknown";
try {
  const packageJsonPath = join(process.cwd(), "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));
  packageVersion = packageJson.version || "unknown";
} catch (error) {
  console.error("Error reading package.json for version:", error);
}

export async function versionRoutes(app: FastifyInstance) {
  app.get("/version", async () => {
    return {
      service: "ARBITRAGEXPLUS API Server",
      version: packageVersion,
      buildSha: process.env.RENDER_GIT_COMMIT || "unknown", // Para Render
      timestamp: new Date().toISOString(),
    };
  });
}


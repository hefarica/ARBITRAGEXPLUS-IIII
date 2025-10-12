import jwt from "jsonwebtoken";
import { env } from "../env.js";
import { FastifyRequest, FastifyReply } from "fastify";

export function withAuth(req: FastifyRequest, rep: FastifyReply, done: (err?: Error) => void) {
  // Priorizar la validación por API Key si está configurada
  if (env.API_KEY && env.API_KEY !== "super_secret_api_key") {
    const apiKey = req.headers["x-api-key"];
    if (!apiKey || apiKey !== env.API_KEY) {
      return rep.status(401).send({ error: "Unauthorized", message: "Invalid API Key" });
    }
    return done();
  }

  // Fallback a JWT si no hay API Key configurada o es la predeterminada
  const hdr = req.headers.authorization;
  if (!hdr || !hdr.startsWith("Bearer ")) {
    return rep.status(401).send({ error: "Unauthorized", message: "Missing or malformed Authorization header" });
  }
  
  const token = hdr.slice("Bearer ".length);
  try {
    const decoded = jwt.verify(token, env.API_JWT_SECRET);
    (req as any).user = decoded;
    done();
  } catch (e) {
    rep.status(401).send({ error: "Unauthorized", message: "Invalid token" });
  }
}

export function generateToken(payload: any): string {
  return jwt.sign(payload, env.API_JWT_SECRET, { expiresIn: "24h" });
}

export function verifyToken(token: string): any {
  return jwt.verify(token, env.API_JWT_SECRET);
}


import jwt from "jsonwebtoken";
import { env } from "../env.js";
import { FastifyRequest, FastifyReply } from "fastify";

export function withAuth(req: FastifyRequest, rep: FastifyReply, done: (err?: Error) => void) {
  const hdr = req.headers.authorization;
  if (!hdr || !hdr.startsWith("Bearer ")) {
    return rep.status(401).send({ error: "missing token" });
  }
  
  const token = hdr.slice("Bearer ".length);
  try {
    const decoded = jwt.verify(token, env.API_JWT_SECRET);
    (req as any).user = decoded;
    done();
  } catch (e) {
    rep.status(401).send({ error: "invalid token" });
  }
}

export function generateToken(payload: any): string {
  return jwt.sign(payload, env.API_JWT_SECRET, { expiresIn: "24h" });
}

export function verifyToken(token: string): any {
  return jwt.verify(token, env.API_JWT_SECRET);
}


import { z } from "zod";

export const SignalMsg = z.object({
  type: z.literal("signal"),
  routeId: z.string(),
  ts: z.string(), // ISO
  gainPct: z.number(),
  riskSigma: z.number(),
  sharpe: z.number(),
  dGdL: z.number(),
});

export const SolverMsg = z.object({
  type: z.literal("solver"),
  results: z.array(z.object({
    routeId: z.string(),
    binvar: z.number().int(), // 0 | 1
    priority: z.number().int(), // 1..N
  }))
});

export const ExecResultMsg = z.object({
  type: z.literal("exec_result"),
  routeId: z.string(),
  ts: z.string(),
  txHash: z.string().optional(),
  status: z.enum(["sent", "confirmed", "reverted", "skipped"]),
  reason: z.string().optional(),
  gasUsed: z.string().optional(),
  profitActual: z.string().optional()
});

export const ExecRequestMsg = z.object({
  type: z.literal("exec_request"),
  routeId: z.string(),
  amount: z.number()
});

export type SignalMsgT = z.infer<typeof SignalMsg>;
export type SolverMsgT = z.infer<typeof SolverMsg>;
export type ExecResultMsgT = z.infer<typeof ExecResultMsg>;
export type ExecRequestMsgT = z.infer<typeof ExecRequestMsg>;

export const AnyMsg = z.discriminatedUnion("type", [SignalMsg, SolverMsg, ExecResultMsg]);
export type AnyMsgT = z.infer<typeof AnyMsg>;


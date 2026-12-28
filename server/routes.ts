import type { Express } from "express";
import { createServer } from "node:http";

export async function registerRoutes(app: Express) {
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  return createServer(app);
}

import type { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

// Load the 5 pins once at startup, fail fast if one is missing
const PINS = new Map<number, string>();
for (const id of [1, 2, 3, 4, 5]) {
  const pin = process.env[`USER_${id}_PIN`];
  if (!pin) throw new Error(`USER_${id}_PIN is missing in .env`);
  PINS.set(id, pin);
}

// Hash both sides so the buffers always have equal length, then compare in constant time
function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

export function verifyCredentials(userId: number, pin: string): boolean {
  const expected = PINS.get(userId);
  return !!expected && safeEqual(pin, expected);
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  let raw = readCookie(req, "auth"); // format: "<userId>:<pin>"

  // Fallback to Authorization: Bearer <userId>:<pin> for cross-origin deployments
  if (!raw) {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      raw = authHeader.slice(7).trim();
    }
  }

  if (!raw) return res.status(401).json({ error: "Not authenticated" });

  const [idPart, ...pinParts] = raw.split(":");
  const userId = Number(idPart);
  const pin = pinParts.join(":");

  if (!Number.isInteger(userId) || !verifyCredentials(userId, pin)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  req.userId = userId;
  next();
}

export const requireSelf =
  (param: string) => (req: Request, res: Response, next: NextFunction) => {
    if (Number(req.params[param]) !== req.userId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };

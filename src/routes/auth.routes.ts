import { Router, type CookieOptions, type Request } from "express";
import { authMiddleware, verifyCredentials } from "../middleware/auth.middleware.js";
import { prisma } from "../db.js";

const router = Router();

function getAuthCookieOptions(req: Request): CookieOptions {
  const isHttps =
    req.secure ||
    req.headers["x-forwarded-proto"] === "https" ||
    process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

router.get("/users", async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true },
      orderBy: { id: "asc" },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { userId, pin } = req.body ?? {};
    const numericId = Number(userId);
    const pinStr = String(pin ?? "");

    if (!verifyCredentials(numericId, pinStr)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = await prisma.user.findUnique({
      where: { id: numericId },
      select: { id: true, username: true },
    });

    const token = `${numericId}:${pinStr}`;
    res.cookie("auth", token, getAuthCookieOptions(req));
    res.json({
      ok: true,
      user: user ?? { id: numericId, username: `User ${numericId}` },
      token,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  const { maxAge: _maxAge, ...clearOpts } = getAuthCookieOptions(req);
  res.clearCookie("auth", clearOpts);
  res.json({ ok: true });
});

router.get("/me", authMiddleware, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
      select: { id: true, username: true },
    });
    res.json({
      userId: req.userId,
      username: user?.username ?? `User ${req.userId}`,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

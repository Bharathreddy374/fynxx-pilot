const bcrypt = require("bcryptjs");
const prisma = require("../config/db");
const { generateTokens, verifyRefreshToken } = require("../utils/jwt");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// ─── SIGNUP ────────────────────────────────────────────────
const signup = asyncHandler(async (req, res) => {
  const { name, email, password, instagramUrl, followerCount } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError("Email already registered", 409);

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      instagramUrl: instagramUrl || null,
      followerCount: followerCount || null,
      status: "PENDING_VERIFICATION",
      role: "USER",
    },
    select: { id: true, name: true, email: true, status: true },
  });

  res.status(201).json({
    success: true,
    message: "Signup successful. Your account is pending admin verification.",
    data: user,
  });
});

// ─── LOGIN ─────────────────────────────────────────────────
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.deletedAt) throw new AppError("Invalid credentials", 401);

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError("Invalid credentials", 401);

  const payload = { userId: user.id, role: user.role };
  const { accessToken, refreshToken } = generateTokens(payload);

  // Store refresh token
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7d
  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt },
  });

  res.json({
    success: true,
    data: {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    },
  });
});

// ─── REFRESH TOKEN ─────────────────────────────────────────
const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError("Invalid refresh token", 401);
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!stored || stored.expiresAt < new Date()) {
    if (stored) await prisma.refreshToken.delete({ where: { id: stored.id } });
    throw new AppError("Refresh token expired", 401);
  }

  // Rotate: delete old, issue new
  await prisma.refreshToken.delete({ where: { id: stored.id } });

  const payload = { userId: decoded.userId, role: decoded.role };
  const tokens = generateTokens(payload);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({
    data: { token: tokens.refreshToken, userId: decoded.userId, expiresAt },
  });

  res.json({ success: true, data: tokens });
});

// ─── LOGOUT ────────────────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } }).catch(() => {});
  }
  res.json({ success: true, message: "Logged out" });
});

// ─── ME (current user profile) ─────────────────────────────
const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      instagramUrl: true,
      followerCount: true,
      rejectionReason: true,
      createdAt: true,
    },
  });
  res.json({ success: true, data: user });
});

module.exports = { signup, login, refresh, logout, me };

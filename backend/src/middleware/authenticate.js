const { verifyAccessToken } = require("../utils/jwt");
const AppError = require("../utils/AppError");
const prisma = require("../config/db");

/**
 * Authenticate JWT from Authorization header.
 * Attaches req.user = { id, role, status }
 */
async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, status: true, deletedAt: true },
    });

    if (!user || user.deletedAt) {
      throw new AppError("User not found", 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return next(new AppError("Invalid or expired token", 401));
    }
    next(err);
  }
}

module.exports = authenticate;

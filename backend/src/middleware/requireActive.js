const AppError = require("../utils/AppError");

/**
 * Block users whose status is not ACTIVE.
 * Must be placed AFTER authenticate middleware.
 */
function requireActive(req, _res, next) {
  if (req.user.role === "ADMIN") return next(); // admins always pass
  if (req.user.status !== "ACTIVE") {
    return next(
      new AppError(
        `Your account is ${req.user.status.toLowerCase().replace("_", " ")}. Please wait for admin approval.`,
        403
      )
    );
  }
  next();
}

module.exports = requireActive;

const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const { notify } = require("../utils/notify");

// ─── LIST USERS ───────────────────────────────────────────
const listUsers = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = { role: "USER", deletedAt: null };
  if (status) where.status = status;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        instagramUrl: true,
        followerCount: true,
        status: true,
        rejectionReason: true,
        createdAt: true,
        verifiedAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: parseInt(limit),
    }),
    prisma.user.count({ where }),
  ]);

  res.json({ success: true, data: users, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
});

// ─── APPROVE / REJECT USER ───────────────────────────────
const reviewUser = asyncHandler(async (req, res) => {
  const { action, reason } = req.body;
  const userId = req.params.id;
  const adminId = req.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== "USER") throw new AppError("User not found", 404);

  if (action === "APPROVE") {
    await prisma.user.update({
      where: { id: userId },
      data: { status: "ACTIVE", verifiedAt: new Date(), verifiedBy: adminId, rejectionReason: null },
    });
    await logAudit({ adminId, action: "USER_APPROVED", entityType: "User", entityId: userId });
    await notify(userId, "VERIFICATION", "Account Approved", "Your account has been verified. Welcome to Fynxx!");
  } else {
    await prisma.user.update({
      where: { id: userId },
      data: { status: "REJECTED", rejectionReason: reason, verifiedBy: adminId },
    });
    await logAudit({ adminId, action: "USER_REJECTED", entityType: "User", entityId: userId, details: { reason } });
    await notify(userId, "VERIFICATION", "Account Rejected", `Your account was rejected: ${reason}`);
  }

  res.json({ success: true, message: `User ${action.toLowerCase()}d` });
});

module.exports = { listUsers, reviewUser };

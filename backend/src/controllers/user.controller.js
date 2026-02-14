const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

// ─── UPDATE PROFILE ───────────────────────────────────────
const updateProfile = asyncHandler(async (req, res) => {
  const { instagramUrl, name } = req.body;
  const data = {};
  if (instagramUrl !== undefined) data.instagramUrl = instagramUrl;
  if (name !== undefined) data.name = name;

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      instagramUrl: true,
      followerCount: true,
      status: true,
    },
  });

  res.json({ success: true, data: user });
});

// ─── GET NOTIFICATIONS ────────────────────────────────────
const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      skip,
      take: parseInt(limit),
    }),
    prisma.notification.count({ where: { userId: req.user.id } }),
    prisma.notification.count({ where: { userId: req.user.id, isRead: false } }),
  ]);

  res.json({
    success: true,
    data: notifications,
    meta: { total, unreadCount, page: parseInt(page), limit: parseInt(limit) },
  });
});

// ─── MARK NOTIFICATION READ ──────────────────────────────
const markRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.id, id: req.params.id },
    data: { isRead: true },
  });
  res.json({ success: true });
});

// ─── MARK ALL READ ────────────────────────────────────────
const markAllRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.id, isRead: false },
    data: { isRead: true },
  });
  res.json({ success: true });
});

// ─── DASHBOARD SUMMARY ───────────────────────────────────
const dashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [walletTx, cashbackCounts, notifications] = await Promise.all([
    prisma.walletTransaction.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { balance: true },
    }),
    prisma.cashbackRequest.groupBy({
      by: ["status"],
      where: { userId },
      _count: true,
    }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  const cashbackSummary = {
    SUBMITTED: 0,
    UNDER_REVIEW: 0,
    APPROVED: 0,
    REJECTED: 0,
    PAID: 0,
  };
  cashbackCounts.forEach((c) => {
    cashbackSummary[c.status] = c._count;
  });

  res.json({
    success: true,
    data: {
      walletBalance: walletTx ? walletTx.balance.toString() : "0.00",
      cashbackSummary,
      unreadNotifications: notifications,
    },
  });
});

module.exports = { updateProfile, getNotifications, markRead, markAllRead, dashboardSummary };

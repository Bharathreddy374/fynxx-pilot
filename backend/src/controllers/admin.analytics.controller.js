const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getAnalytics = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    verifiedUsers,
    pendingUsers,
    cashbackTotals,
    pendingWithdrawals,
    brandActivity,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "USER", deletedAt: null } }),
    prisma.user.count({ where: { role: "USER", status: "ACTIVE", deletedAt: null } }),
    prisma.user.count({ where: { role: "USER", status: "PENDING_VERIFICATION", deletedAt: null } }),

    prisma.cashbackRequest.groupBy({
      by: ["status"],
      _count: true,
      _sum: { approvedAmount: true },
    }),

    prisma.withdrawal.aggregate({
      where: { status: "PENDING" },
      _count: true,
      _sum: { amount: true },
    }),

    prisma.cashbackRequest.groupBy({
      by: ["brandId"],
      _count: true,
      _sum: { approvedAmount: true },
    }),
  ]);

  // Enrich brand activity with names
  const brandIds = brandActivity.map((b) => b.brandId);
  const brands = await prisma.brand.findMany({
    where: { id: { in: brandIds } },
    select: { id: true, name: true },
  });
  const brandMap = Object.fromEntries(brands.map((b) => [b.id, b.name]));

  const cashbackSummary = {};
  cashbackTotals.forEach((c) => {
    cashbackSummary[c.status] = {
      count: c._count,
      totalAmount: c._sum.approvedAmount?.toString() || "0",
    };
  });

  res.json({
    success: true,
    data: {
      users: { total: totalUsers, verified: verifiedUsers, pending: pendingUsers },
      cashback: cashbackSummary,
      withdrawals: {
        pendingCount: pendingWithdrawals._count,
        pendingAmount: pendingWithdrawals._sum.amount?.toString() || "0",
      },
      brandActivity: brandActivity.map((b) => ({
        brandId: b.brandId,
        brandName: brandMap[b.brandId] || "Unknown",
        requestCount: b._count,
        totalApproved: b._sum.approvedAmount?.toString() || "0",
      })),
    },
  });
});

module.exports = { getAnalytics };

const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const { notify } = require("../utils/notify");

// ─── LIST CASHBACK REQUESTS ──────────────────────────────
const listCashbacks = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = {};
  if (status) where.status = status;

  const [cashbacks, total] = await Promise.all([
    prisma.cashbackRequest.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, instagramUrl: true } },
        brand: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: parseInt(limit),
    }),
    prisma.cashbackRequest.count({ where }),
  ]);

  res.json({
    success: true,
    data: cashbacks.map((c) => ({
      ...c,
      approvedAmount: c.approvedAmount?.toString() || null,
    })),
    meta: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// ─── GET SINGLE CASHBACK (ADMIN VIEW) ────────────────────
const getCashbackDetail = asyncHandler(async (req, res) => {
  const cashback = await prisma.cashbackRequest.findUnique({
    where: { id: req.params.id },
    include: {
      user: {
        select: {
          id: true, name: true, email: true, instagramUrl: true, followerCount: true,
          _count: { select: { cashbackRequests: true } },
        },
      },
      brand: { select: { id: true, name: true, logoUrl: true } },
    },
  });

  if (!cashback) throw new AppError("Cashback request not found", 404);

  res.json({
    success: true,
    data: { ...cashback, approvedAmount: cashback.approvedAmount?.toString() || null },
  });
});

// ─── REVIEW CASHBACK ─────────────────────────────────────
const reviewCashback = asyncHandler(async (req, res) => {
  const { action, approvedAmount, reason } = req.body;
  const cashbackId = req.params.id;
  const adminId = req.user.id;

  const cashback = await prisma.cashbackRequest.findUnique({ where: { id: cashbackId } });
  if (!cashback) throw new AppError("Cashback request not found", 404);
  if (cashback.status !== "SUBMITTED" && cashback.status !== "UNDER_REVIEW") {
    throw new AppError(`Cannot review a cashback in ${cashback.status} status`, 400);
  }

  if (action === "APPROVE") {
    // Use transaction: update cashback + credit wallet
    await prisma.$transaction(async (tx) => {
      await tx.cashbackRequest.update({
        where: { id: cashbackId },
        data: {
          status: "APPROVED",
          approvedAmount,
          reviewedBy: adminId,
          reviewedAt: new Date(),
        },
      });

      // Get current balance
      const lastTx = await tx.walletTransaction.findFirst({
        where: { userId: cashback.userId },
        orderBy: { createdAt: "desc" },
        select: { balance: true },
      });
      const currentBalance = lastTx ? parseFloat(lastTx.balance.toString()) : 0;

      await tx.walletTransaction.create({
        data: {
          userId: cashback.userId,
          type: "CREDIT_CASHBACK",
          amount: approvedAmount,
          balance: currentBalance + approvedAmount,
          referenceId: cashbackId,
          description: `Cashback approved for request ${cashbackId}`,
        },
      });
    });

    await logAudit({ adminId, action: "CASHBACK_APPROVED", entityType: "CashbackRequest", entityId: cashbackId, details: { approvedAmount } });
    await notify(cashback.userId, "CASHBACK", "Cashback Approved", `Your cashback of ₹${approvedAmount} has been approved!`);
  } else {
    await prisma.cashbackRequest.update({
      where: { id: cashbackId },
      data: {
        status: "REJECTED",
        rejectionReason: reason,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      },
    });

    await logAudit({ adminId, action: "CASHBACK_REJECTED", entityType: "CashbackRequest", entityId: cashbackId, details: { reason } });
    await notify(cashback.userId, "CASHBACK", "Cashback Rejected", `Your cashback request was rejected: ${reason}`);
  }

  res.json({ success: true, message: `Cashback ${action.toLowerCase()}d` });
});

module.exports = { listCashbacks, getCashbackDetail, reviewCashback };

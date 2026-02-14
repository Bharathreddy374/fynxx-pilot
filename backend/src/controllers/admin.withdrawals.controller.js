const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");
const { notify } = require("../utils/notify");

// ─── LIST WITHDRAWALS ────────────────────────────────────
const listWithdrawals = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = {};
  if (status) where.status = status;

  const [withdrawals, total] = await Promise.all([
    prisma.withdrawal.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, upiId: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: parseInt(limit),
    }),
    prisma.withdrawal.count({ where }),
  ]);

  res.json({
    success: true,
    data: withdrawals.map((w) => ({ ...w, amount: w.amount.toString() })),
    meta: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// ─── PROCESS WITHDRAWAL ──────────────────────────────────
const processWithdrawal = asyncHandler(async (req, res) => {
  const { action, utr, reason } = req.body;
  const withdrawalId = req.params.id;
  const adminId = req.user.id;

  const withdrawal = await prisma.withdrawal.findUnique({ where: { id: withdrawalId } });
  if (!withdrawal) throw new AppError("Withdrawal not found", 404);

  if (action === "APPROVE") {
    if (withdrawal.status !== "PENDING") throw new AppError("Can only approve pending withdrawals", 400);
    await prisma.withdrawal.update({
      where: { id: withdrawalId },
      data: { status: "APPROVED", processedBy: adminId, processedAt: new Date() },
    });
    await logAudit({ adminId, action: "WITHDRAWAL_APPROVED", entityType: "Withdrawal", entityId: withdrawalId });
    await notify(withdrawal.userId, "WITHDRAWAL", "Withdrawal Approved", "Your withdrawal has been approved and will be processed soon.");
  } else if (action === "MARK_PAID") {
    if (withdrawal.status !== "APPROVED" && withdrawal.status !== "PENDING") {
      throw new AppError("Can only mark approved/pending withdrawals as paid", 400);
    }

    await prisma.$transaction(async (tx) => {
      await tx.withdrawal.update({
        where: { id: withdrawalId },
        data: { status: "PAID", utr, processedBy: adminId, processedAt: new Date() },
      });

      // Debit wallet
      const lastTx = await tx.walletTransaction.findFirst({
        where: { userId: withdrawal.userId },
        orderBy: { createdAt: "desc" },
        select: { balance: true },
      });
      const currentBalance = lastTx ? parseFloat(lastTx.balance.toString()) : 0;
      const amount = parseFloat(withdrawal.amount.toString());

      await tx.walletTransaction.create({
        data: {
          userId: withdrawal.userId,
          type: "DEBIT_WITHDRAWAL",
          amount: amount,
          balance: currentBalance - amount,
          referenceId: withdrawalId,
          description: `Withdrawal paid – UTR: ${utr}`,
        },
      });
    });

    await logAudit({ adminId, action: "WITHDRAWAL_PAID", entityType: "Withdrawal", entityId: withdrawalId, details: { utr } });
    await notify(withdrawal.userId, "WITHDRAWAL", "Withdrawal Paid", `Your withdrawal of ₹${withdrawal.amount} has been paid. UTR: ${utr}`);
  } else if (action === "REJECT") {
    if (withdrawal.status !== "PENDING") throw new AppError("Can only reject pending withdrawals", 400);
    await prisma.withdrawal.update({
      where: { id: withdrawalId },
      data: { status: "REJECTED", rejectionReason: reason, processedBy: adminId, processedAt: new Date() },
    });
    await logAudit({ adminId, action: "WITHDRAWAL_REJECTED", entityType: "Withdrawal", entityId: withdrawalId, details: { reason } });
    await notify(withdrawal.userId, "WITHDRAWAL", "Withdrawal Rejected", `Your withdrawal was rejected: ${reason}`);
  }

  res.json({ success: true, message: `Withdrawal ${action.toLowerCase().replace("_", " ")}` });
});

module.exports = { listWithdrawals, processWithdrawal };

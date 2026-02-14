const { Decimal } = require("@prisma/client/runtime/library");
const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

// ─── GET WALLET BALANCE ───────────────────────────────────
const getBalance = asyncHandler(async (req, res) => {
  const lastTx = await prisma.walletTransaction.findFirst({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    select: { balance: true },
  });

  res.json({
    success: true,
    data: { balance: lastTx ? lastTx.balance.toString() : "0.00" },
  });
});

// ─── GET TRANSACTION HISTORY ──────────────────────────────
const getTransactions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [txns, total] = await Promise.all([
    prisma.walletTransaction.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      skip,
      take: parseInt(limit),
    }),
    prisma.walletTransaction.count({ where: { userId: req.user.id } }),
  ]);

  res.json({
    success: true,
    data: txns.map((t) => ({
      ...t,
      amount: t.amount.toString(),
      balance: t.balance.toString(),
    })),
    meta: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// ─── REQUEST WITHDRAWAL ───────────────────────────────────
const requestWithdrawal = asyncHandler(async (req, res) => {
  const { amount, upiId } = req.body;
  const userId = req.user.id;

  // Get current balance
  const lastTx = await prisma.walletTransaction.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { balance: true },
  });

  const currentBalance = lastTx ? parseFloat(lastTx.balance.toString()) : 0;
  if (amount > currentBalance) {
    throw new AppError("Insufficient balance", 400);
  }

  // Check for pending withdrawals
  const pendingWithdrawal = await prisma.withdrawal.findFirst({
    where: { userId, status: { in: ["PENDING", "APPROVED"] } },
  });
  if (pendingWithdrawal) {
    throw new AppError("You already have a pending withdrawal request", 400);
  }

  const withdrawal = await prisma.withdrawal.create({
    data: { userId, amount, upiId, status: "PENDING" },
  });

  res.status(201).json({
    success: true,
    data: { ...withdrawal, amount: withdrawal.amount.toString() },
  });
});

// ─── MY WITHDRAWALS ───────────────────────────────────────
const myWithdrawals = asyncHandler(async (req, res) => {
  const withdrawals = await prisma.withdrawal.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
  });

  res.json({
    success: true,
    data: withdrawals.map((w) => ({ ...w, amount: w.amount.toString() })),
  });
});

module.exports = { getBalance, getTransactions, requestWithdrawal, myWithdrawals };

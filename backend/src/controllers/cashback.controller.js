const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

// ─── SUBMIT CASHBACK REQUEST ──────────────────────────────
const submitCashback = asyncHandler(async (req, res) => {
  const { brandId, socialPostUrl, note } = req.body;

  // Verify brand exists
  const brand = await prisma.brand.findFirst({
    where: { id: brandId, isActive: true, deletedAt: null },
  });
  if (!brand) throw new AppError("Brand not found or inactive", 404);

  // File is required
  if (!req.file) throw new AppError("Invoice file is required", 400);

  const cashback = await prisma.cashbackRequest.create({
    data: {
      userId: req.user.id,
      brandId,
      socialPostUrl,
      invoiceFileUrl: `/uploads/${req.file.filename}`,
      note: note || null,
      status: "SUBMITTED",
    },
    include: { brand: { select: { name: true } } },
  });

  res.status(201).json({ success: true, data: cashback });
});

// ─── LIST MY CASHBACK REQUESTS ────────────────────────────
const myCashbacks = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = { userId: req.user.id };
  if (status) where.status = status;

  const [cashbacks, total] = await Promise.all([
    prisma.cashbackRequest.findMany({
      where,
      include: { brand: { select: { id: true, name: true, logoUrl: true } } },
      orderBy: { createdAt: "desc" },
      skip,
      take: parseInt(limit),
    }),
    prisma.cashbackRequest.count({ where }),
  ]);

  res.json({
    success: true,
    data: cashbacks,
    meta: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// ─── GET SINGLE CASHBACK ──────────────────────────────────
const getCashback = asyncHandler(async (req, res) => {
  const cashback = await prisma.cashbackRequest.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: { brand: { select: { id: true, name: true, logoUrl: true } } },
  });

  if (!cashback) throw new AppError("Cashback request not found", 404);
  res.json({ success: true, data: cashback });
});

module.exports = { submitCashback, myCashbacks, getCashback };

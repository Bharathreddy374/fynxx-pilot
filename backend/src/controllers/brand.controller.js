const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

// ─── LIST ACTIVE BRANDS ────────────────────────────────────
const listBrands = asyncHandler(async (req, res) => {
  const brands = await prisma.brand.findMany({
    where: { isActive: true, deletedAt: null },
    select: {
      id: true,
      name: true,
      logoUrl: true,      brandLink: true,      termsStory: true,
      termsPost: true,
      termsReel: true,
      cashbackProcess: true,
    },
    orderBy: { name: "asc" },
  });

  res.json({ success: true, data: brands });
});

// ─── GET SINGLE BRAND ──────────────────────────────────────
const getBrand = asyncHandler(async (req, res) => {
  const brand = await prisma.brand.findFirst({
    where: { id: req.params.id, isActive: true, deletedAt: null },
    select: {
      id: true,
      name: true,
      logoUrl: true,      brandLink: true,      termsStory: true,
      termsPost: true,
      termsReel: true,
      cashbackProcess: true,
    },
  });

  if (!brand) {
    return res.status(404).json({ success: false, message: "Brand not found" });
  }

  // Check if current user is interested
  const interest = await prisma.brandInterest.findUnique({
    where: { userId_brandId: { userId: req.user.id, brandId: brand.id } },
  });

  res.json({ success: true, data: { ...brand, isInterested: !!interest } });
});

// ─── TOGGLE INTEREST ───────────────────────────────────────
const toggleInterest = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const brandId = req.params.id;

  const existing = await prisma.brandInterest.findUnique({
    where: { userId_brandId: { userId, brandId } },
  });

  if (existing) {
    await prisma.brandInterest.delete({ where: { id: existing.id } });
    return res.json({ success: true, data: { interested: false } });
  }

  await prisma.brandInterest.create({ data: { userId, brandId } });
  res.json({ success: true, data: { interested: true } });
});

module.exports = { listBrands, getBrand, toggleInterest };

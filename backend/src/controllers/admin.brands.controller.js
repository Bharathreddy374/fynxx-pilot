const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { logAudit } = require("../utils/audit");

// ─── LIST ALL BRANDS (ADMIN) ─────────────────────────────
const listBrands = asyncHandler(async (req, res) => {
  const brands = await prisma.brand.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: brands });
});

// ─── CREATE BRAND ────────────────────────────────────────
const createBrand = asyncHandler(async (req, res) => {
  const { name, brandLink, termsStory, termsPost, termsReel, cashbackProcess } = req.body;

  let logoUrl = null;
  if (req.file) {
    logoUrl = req.file.supabaseUrl;
  }

  const brand = await prisma.brand.create({
    data: { name, logoUrl, brandLink, termsStory, termsPost, termsReel, cashbackProcess },
  });

  await logAudit({
    adminId: req.user.id,
    action: "BRAND_CREATED",
    entityType: "Brand",
    entityId: brand.id,
    details: { name },
  });

  res.status(201).json({ success: true, data: brand });
});

// ─── UPDATE BRAND ────────────────────────────────────────
const updateBrand = asyncHandler(async (req, res) => {
  const brandId = req.params.id;
  const { name, brandLink, termsStory, termsPost, termsReel, cashbackProcess } = req.body;

  const brand = await prisma.brand.findFirst({ where: { id: brandId, deletedAt: null } });
  if (!brand) throw new AppError("Brand not found", 404);

  const data = {};
  if (name !== undefined) data.name = name;
  if (brandLink !== undefined) data.brandLink = brandLink;
  if (termsStory !== undefined) data.termsStory = termsStory;
  if (termsPost !== undefined) data.termsPost = termsPost;
  if (termsReel !== undefined) data.termsReel = termsReel;
  if (cashbackProcess !== undefined) data.cashbackProcess = cashbackProcess;
  if (req.file) data.logoUrl = req.file.supabaseUrl;

  const updated = await prisma.brand.update({ where: { id: brandId }, data });

  await logAudit({ adminId: req.user.id, action: "BRAND_UPDATED", entityType: "Brand", entityId: brandId });

  res.json({ success: true, data: updated });
});

// ─── DEACTIVATE / SOFT DELETE ────────────────────────────
const deactivateBrand = asyncHandler(async (req, res) => {
  const brandId = req.params.id;
  await prisma.brand.update({
    where: { id: brandId },
    data: { isActive: false, deletedAt: new Date() },
  });

  await logAudit({ adminId: req.user.id, action: "BRAND_DEACTIVATED", entityType: "Brand", entityId: brandId });

  res.json({ success: true, message: "Brand deactivated" });
});

module.exports = { listBrands, createBrand, updateBrand, deactivateBrand };

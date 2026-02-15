const { Router } = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { upload, uploadToSupabase } = require("../middleware/upload");
const {
  userActionSchema,
  cashbackReviewSchema,
  withdrawalActionSchema,
  brandCreateSchema,
  brandUpdateSchema,
} = require("../validators/admin.validators");

const { listUsers, reviewUser } = require("../controllers/admin.users.controller");
const { listCashbacks, getCashbackDetail, reviewCashback } = require("../controllers/admin.cashback.controller");
const { listWithdrawals, processWithdrawal } = require("../controllers/admin.withdrawals.controller");
const { listBrands, createBrand, updateBrand, deactivateBrand } = require("../controllers/admin.brands.controller");
const { getAnalytics } = require("../controllers/admin.analytics.controller");

const router = Router();

// All admin routes require auth + ADMIN role
router.use(authenticate, authorize("ADMIN"));

// ── Users ──
router.get("/users", listUsers);
router.patch("/users/:id/review", validate(userActionSchema), reviewUser);

// ── Cashback ──
router.get("/cashbacks", listCashbacks);
router.get("/cashbacks/:id", getCashbackDetail);
router.patch("/cashbacks/:id/review", validate(cashbackReviewSchema), reviewCashback);

// ── Withdrawals ──
router.get("/withdrawals", listWithdrawals);
router.patch("/withdrawals/:id/process", validate(withdrawalActionSchema), processWithdrawal);

// ── Brands ──
router.get("/brands", listBrands);
router.post("/brands", upload.single("logo"), uploadToSupabase, validate(brandCreateSchema), createBrand);
router.put("/brands/:id", upload.single("logo"), uploadToSupabase, validate(brandUpdateSchema), updateBrand);
router.delete("/brands/:id", deactivateBrand);

// ── Analytics ──
router.get("/analytics", getAnalytics);

module.exports = router;

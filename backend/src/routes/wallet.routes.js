const { Router } = require("express");
const authenticate = require("../middleware/authenticate");
const requireActive = require("../middleware/requireActive");
const validate = require("../middleware/validate");
const { withdrawalRequestSchema } = require("../validators/user.validators");
const {
  getBalance,
  getTransactions,
  requestWithdrawal,
  myWithdrawals,
} = require("../controllers/wallet.controller");

const router = Router();

router.use(authenticate, requireActive);

router.get("/balance", getBalance);
router.get("/transactions", getTransactions);
router.post("/withdraw", validate(withdrawalRequestSchema), requestWithdrawal);
router.get("/withdrawals", myWithdrawals);

module.exports = router;

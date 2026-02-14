const { Router } = require("express");
const authenticate = require("../middleware/authenticate");
const requireActive = require("../middleware/requireActive");
const validate = require("../middleware/validate");
const upload = require("../middleware/upload");
const { cashbackSubmitSchema } = require("../validators/user.validators");
const { submitCashback, myCashbacks, getCashback } = require("../controllers/cashback.controller");

const router = Router();

router.use(authenticate, requireActive);

router.post(
  "/",
  upload.single("invoice"),
  validate(cashbackSubmitSchema),
  submitCashback
);
router.get("/", myCashbacks);
router.get("/:id", getCashback);

module.exports = router;

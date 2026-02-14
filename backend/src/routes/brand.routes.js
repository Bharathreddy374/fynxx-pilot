const { Router } = require("express");
const authenticate = require("../middleware/authenticate");
const requireActive = require("../middleware/requireActive");
const { listBrands, getBrand, toggleInterest } = require("../controllers/brand.controller");

const router = Router();

router.use(authenticate, requireActive);

router.get("/", listBrands);
router.get("/:id", getBrand);
router.post("/:id/interest", toggleInterest);

module.exports = router;

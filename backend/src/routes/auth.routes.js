const { Router } = require("express");
const { signup, login, refresh, logout, me } = require("../controllers/auth.controller");
const validate = require("../middleware/validate");
const authenticate = require("../middleware/authenticate");
const { signupSchema, loginSchema, refreshSchema } = require("../validators/auth.validators");

const router = Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", validate(refreshSchema), refresh);
router.post("/logout", logout);
router.get("/me", authenticate, me);

module.exports = router;

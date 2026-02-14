const { Router } = require("express");
const authenticate = require("../middleware/authenticate");
const requireActive = require("../middleware/requireActive");
const validate = require("../middleware/validate");
const { profileUpdateSchema } = require("../validators/user.validators");
const {
  updateProfile,
  getNotifications,
  markRead,
  markAllRead,
  dashboardSummary,
} = require("../controllers/user.controller");

const router = Router();

router.use(authenticate);

// Dashboard – allow even pending users to see status
router.get("/dashboard", dashboardSummary);

// These require active status
router.put("/profile", requireActive, validate(profileUpdateSchema), updateProfile);
router.get("/notifications", getNotifications);
router.patch("/notifications/:id/read", markRead);
router.patch("/notifications/read-all", markAllRead);

module.exports = router;

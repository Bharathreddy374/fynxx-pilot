const prisma = require("../config/db");

/**
 * Create a notification for a user.
 */
async function notify(userId, type, title, message) {
  try {
    await prisma.notification.create({
      data: { userId, type, title, message },
    });
  } catch (err) {
    console.error("Notification write failed:", err.message);
  }
}

module.exports = { notify };

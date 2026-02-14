const prisma = require("../config/db");

/**
 * Write an audit log entry for any admin action.
 * Fire-and-forget — does not throw on failure.
 */
async function logAudit({ adminId, action, entityType, entityId, details = null }) {
  try {
    await prisma.auditLog.create({
      data: { adminId, action, entityType, entityId, details },
    });
  } catch (err) {
    console.error("Audit log write failed:", err.message);
  }
}

module.exports = { logAudit };

const { z } = require("zod");

const userActionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  reason: z.string().min(1).max(500).optional(),
}).refine(
  (data) => data.action !== "REJECT" || (data.reason && data.reason.length > 0),
  { message: "Rejection reason is required", path: ["reason"] }
);

const cashbackReviewSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  approvedAmount: z.coerce.number().positive().optional(),
  reason: z.string().min(1).max(500).optional(),
}).refine(
  (data) => data.action !== "REJECT" || (data.reason && data.reason.length > 0),
  { message: "Rejection reason is required", path: ["reason"] }
).refine(
  (data) => data.action !== "APPROVE" || (data.approvedAmount && data.approvedAmount > 0),
  { message: "Approved amount is required", path: ["approvedAmount"] }
);

const withdrawalActionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT", "MARK_PAID"]),
  utr: z.string().min(1).optional(),
  reason: z.string().min(1).max(500).optional(),
}).refine(
  (data) => data.action !== "MARK_PAID" || (data.utr && data.utr.length > 0),
  { message: "UTR is required to mark as paid", path: ["utr"] }
).refine(
  (data) => data.action !== "REJECT" || (data.reason && data.reason.length > 0),
  { message: "Rejection reason is required", path: ["reason"] }
);

const brandCreateSchema = z.object({
  name: z.string().min(1).max(200),
  termsStory: z.string().max(2000).optional(),
  termsPost: z.string().max(2000).optional(),
  termsReel: z.string().max(2000).optional(),
  cashbackProcess: z.string().max(2000).optional(),
});

const brandUpdateSchema = brandCreateSchema.partial();

module.exports = {
  userActionSchema,
  cashbackReviewSchema,
  withdrawalActionSchema,
  brandCreateSchema,
  brandUpdateSchema,
};

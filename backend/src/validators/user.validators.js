const { z } = require("zod");

const cashbackSubmitSchema = z.object({
  brandId: z.string().uuid(),
  socialPostUrl: z.string().url(),
  note: z.string().max(500).optional(),
});

const withdrawalRequestSchema = z.object({
  amount: z.coerce.number().positive().min(1),
  upiId: z.string().min(3).max(100),
});

const profileUpdateSchema = z.object({
  instagramUrl: z.string().url().optional().or(z.string().min(3).max(100)),
  name: z.string().min(2).max(100).optional(),
});

module.exports = { cashbackSubmitSchema, withdrawalRequestSchema, profileUpdateSchema };

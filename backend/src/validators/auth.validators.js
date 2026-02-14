const { z } = require("zod");

const signupSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  instagramUrl: z.string().url().optional().or(z.string().min(3).max(100)),
  followerCount: z.coerce.number().int().min(0).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

module.exports = { signupSchema, loginSchema, refreshSchema };

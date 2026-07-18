const { z } = require('zod');

const email = z.string().trim().email().transform((value) => value.toLowerCase());
const password = z.string().min(8).max(72);
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  fullName: z.string().trim().min(1).max(100).optional(),
  email,
  password,
}).refine((value) => value.name || value.fullName, {
  message: 'Name is required.',
  path: ['name'],
});

const loginSchema = z.object({ email, password: z.string().min(1).max(72) });
const forgotPasswordSchema = z.object({ email });
const profileSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  fullName: z.string().trim().min(1).max(100).optional(),
  avatarUrl: z.string().url().max(500).nullable().optional(),
  preferences: z.record(z.any()).optional(),
});

const newsTopHeadlinesSchema = z.object({
  country: z.string().trim().regex(/^[a-z]{2}$/i).default('us'),
  category: z.enum(['general', 'world', 'nation', 'business', 'technology', 'entertainment', 'sports', 'science', 'health']).default('general'),
  lang: z.string().trim().regex(/^[a-z]{2}$/i).default('en'),
  max: z.coerce.number().int().min(1).max(100).default(10),
});

const newsSearchSchema = z.object({
  q: z.string().trim().min(1).max(200),
  lang: z.string().trim().regex(/^[a-z]{2}$/i).default('en'),
  max: z.coerce.number().int().min(1).max(100).default(10),
  sortby: z.enum(['publishedAt', 'relevance']).default('publishedAt'),
});

const newsletterSchema = z.object({
  email,
  name: z.string().trim().max(100).optional(),
  preferences: z.record(z.any()).optional(),
});

const articleListSchema = paginationSchema.extend({
  q: z.string().trim().max(200).optional(),
  category: z.string().trim().max(80).optional(),
  source: z.string().trim().max(120).optional(),
});

const articlePayloadSchema = z.record(z.any());
const adminPayloadSchema = z.record(z.any());
const idParamSchema = z.object({ id: z.string().trim().min(1).max(200) });

module.exports = {
  adminPayloadSchema,
  articleListSchema,
  articlePayloadSchema,
  forgotPasswordSchema,
  idParamSchema,
  loginSchema,
  newsletterSchema,
  newsSearchSchema,
  newsTopHeadlinesSchema,
  paginationSchema,
  password,
  profileSchema,
  registerSchema,
};

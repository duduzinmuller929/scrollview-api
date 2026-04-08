import { z } from "zod/v4";

export const registerSchema = z.object({
  name: z.string().trim().min(1, {
    message: "O nome e obrigatório.",
  }),
  email: z
    .string()
    .trim()
    .email({
      message: "O email e invalído",
    })
    .min(1, {
      message: "O email e obrigatório",
    }),
  password: z.string().trim().min(8, {
    message: "A senha deve ter no miníno 8 caracteres.",
  }),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email({
      message: "O email e invalído",
    })
    .min(1, {
      message: "O email e obrigatório",
    }),
  password: z.string().trim().min(8, {
    message: "A senha deve ter no miníno 8 caracteres.",
  }),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export const verifyEmailQuerySchema = z.object({
  token: z.string(),
});

export const userIdSchema = z.object({
  id: z.uuid(),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, {
      message: "O nome e obrigatório.",
    })
    .optional(),
  email: z
    .string()
    .trim()
    .email({
      message: "O email e invalído",
    })
    .min(1, {
      message: "O email e obrigatório",
    })
    .optional(),
  password: z
    .string()
    .trim()
    .min(8, {
      message: "A senha deve ter no miníno 8 caracteres.",
    })
    .optional(),
});

export const updateUserBodySchema = updateUserSchema.partial();

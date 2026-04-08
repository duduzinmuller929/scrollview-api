import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod/v4";

import { authMiddleware } from "../../middleware/auth";
import {
  createUserController,
  deleteUserController,
  getUserProfileController,
  loginUserController,
  logoutUserController,
  oauthCallbackController,
  redirectOAuthController,
  refreshAccessTokenController,
  updateUserController,
  uploadProfilePhotoController,
  verifyUserEmailController,
} from "./users.controller";
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  updateUserBodySchema,
  verifyEmailQuerySchema,
} from "./users.schemas";
import type { OAuthCallbackQuery } from "./users.types";

export async function userRoutes(app: FastifyInstance) {
  app.post(
    "/users/register",
    {
      schema: {
        summary: "Cria um novo usuário",
        tags: ["Usuários"],
        body: registerSchema,
        response: {
          201: z.object({
            message: z.string(),
            user: z.object({
              id: z.string(),
              name: z.string(),
              email: z.string(),
            }),
          }),
          400: z.object({
            message: z.string(),
          }),
        },
      },
    },
    createUserController,
  );
  app.get(
    "/users/auth/google",
    {
      schema: {
        summary: "Redireciona para a página de autenticação do Google",
        tags: ["Usuários"],
      },
    },
    (req: FastifyRequest, reply: FastifyReply) => redirectOAuthController("google", req, reply),
  );
  app.get(
    "/users/auth/google/callback",
    {
      schema: {
        summary: "Callback da autenticação do Google",
        tags: ["Usuários"],
      },
    },
    (req: FastifyRequest<{ Querystring: OAuthCallbackQuery }>, reply: FastifyReply) =>
      oauthCallbackController("google", req, reply),
  );
  app.get(
    "/users/auth/instagram",
    {
      schema: {
        summary: "Redireciona para a página de autenticação do Instagram",
        tags: ["Usuários"],
      },
    },
    (req: FastifyRequest, reply: FastifyReply) => redirectOAuthController("instagram", req, reply),
  );
  app.get(
    "/users/auth/instagram/callback",
    {
      schema: {
        summary: "Callback da autenticação do Instagram",
        tags: ["Usuários"],
      },
    },
    (req: FastifyRequest<{ Querystring: OAuthCallbackQuery }>, reply: FastifyReply) =>
      oauthCallbackController("instagram", req, reply),
  );
  app.get(
    "/users/auth/tiktok",
    {
      schema: {
        summary: "Redireciona para a página de autenticação do TikTok",
        tags: ["Usuários"],
      },
    },
    (req, reply) => redirectOAuthController("tiktok", req, reply),
  );
  app.get(
    "/users/auth/tiktok/callback",
    {
      schema: {
        summary: "Callback da autenticação do TikTok",
        tags: ["Usuários"],
      },
    },
    (req: FastifyRequest<{ Querystring: OAuthCallbackQuery }>, reply: FastifyReply) =>
      oauthCallbackController("tiktok", req, reply),
  );
  app.get(
    "/users/me",
    {
      preHandler: authMiddleware,
      schema: {
        summary: "Obter perfil do usuário autenticado",
        tags: ["Usuários"],
      },
    },
    (req: FastifyRequest, reply: FastifyReply) => getUserProfileController(req, reply),
  );
  app.post(
    "/users/login",
    {
      schema: {
        summary: "Login do usuário",
        tags: ["Usuários"],
        body: loginSchema,
      },
    },
    loginUserController,
  );
  app.delete(
    "/users/logout",
    {
      preHandler: authMiddleware,
      schema: {
        summary: "Logout do usuário",
        tags: ["Usuários"],
      },
    },
    logoutUserController,
  );
  app.post(
    "/users/refresh",
    {
      schema: {
        summary: "Atualizar token de acesso",
        tags: ["Usuários"],
        body: refreshTokenSchema,
        response: {
          200: z.object({
            message: z.string(),
          }),
          401: z.object({
            message: z.string(),
          }),
        },
      },
    },
    refreshAccessTokenController,
  );
  app.get(
    "/users/verify-email",
    {
      schema: {
        summary: "Verificar e-mail do usuário",
        tags: ["Usuários"],
        querystring: verifyEmailQuerySchema,
      },
    },
    verifyUserEmailController,
  );
  app.put(
    "/users/update",
    {
      preHandler: authMiddleware,
      schema: {
        summary: "Atualizar dados do usuário",
        tags: ["Usuários"],
        body: updateUserBodySchema,
      },
    },
    updateUserController,
  );
  app.post(
    "/users/upload-profile-photo",
    {
      preHandler: authMiddleware,
      schema: {
        summary: "Upload de foto de perfil (multipart) ou atualizar com URL (JSON)",
        tags: ["Usuários"],
        consumes: ["multipart/form-data", "application/json"],
        response: {
          200: z.object({
            message: z.string(),
            profile_photo_url: z.string(),
            file_key: z.string(),
          }),
          400: z.object({
            message: z.string(),
          }),
          500: z.object({
            message: z.string(),
          }),
        },
      },
    },
    uploadProfilePhotoController,
  );
  app.delete(
    "/users/delete",
    {
      preHandler: authMiddleware,
      schema: {
        summary: "Deletar o próprio usuário",
        tags: ["Usuários"],
      },
    },
    deleteUserController,
  );
}

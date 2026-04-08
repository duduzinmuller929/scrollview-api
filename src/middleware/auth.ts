import type { FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";

import { findUserById } from "../modules/users/users.repository";
import { notFound, unauthorized } from "../utils/https";

export async function authMiddleware(req: FastifyRequest, reply: FastifyReply) {
  try {
    const token = req.cookies?.auth_token;
    if (!token) return unauthorized(reply, { message: "No token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const user = await findUserById(decoded.id);
    if (!user) return notFound(reply);

    req.user = { id: user.id };
  } catch {
    return unauthorized(reply, { message: "Invalid token" });
  }
}

declare module "fastify" {
  interface FastifyRequest {
    user: { id: string };
  }
}

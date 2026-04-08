import type { Prisma } from "@prisma/client";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import crypto from "crypto";

import { PLAN_SLUG } from "../../constants/plans";
import { prisma } from "../../plugins/prisma";
import { UserNotFoundError } from "./users.errors";
import type { RefreshTokenType, UserAuthProviderType, UserType } from "./users.types";

export async function createUser(createUserParams: UserType) {
  return prisma.$transaction(async (tx) => {
    const freePlan = await tx.plan.findUnique({ where: { slug: PLAN_SLUG.free } });
    if (!freePlan) {
      throw new Error("Free plan not found");
    }

    return tx.user.create({
      data: {
        name: createUserParams.name,
        email: createUserParams.email,
        password: createUserParams.password,
        avatarUrl: createUserParams.avatarUrl ?? null,
        verified: createUserParams.verified ?? false,
        cpfCnpj: createUserParams.cpfCnpj ?? null,
        provider: "local",
        createdAt: createUserParams.createdAt,
        subscriptions: {
          create: {
            planId: freePlan.id,
            status: "active",
            provider: "internal",
          },
        },
      },
    });
  });
}

export async function createUserAuthProvider(createUserAuthProviderParams: UserAuthProviderType) {
  const randomPassword = crypto.randomBytes(32).toString("hex");

  return prisma.$transaction(async (tx) => {
    const freePlan = await tx.plan.findUnique({ where: { slug: PLAN_SLUG.free } });
    if (!freePlan) {
      throw new Error("Free plan not found.");
    }

    return tx.user.create({
      data: {
        name: createUserAuthProviderParams.name,
        email: createUserAuthProviderParams.email,
        password: randomPassword,
        provider: createUserAuthProviderParams.provider,
        avatarUrl: createUserAuthProviderParams.avatarUrl ?? null,
        subscriptions: {
          create: {
            planId: freePlan.id,
            status: "active",
            provider: "internal",
          },
        },
      },
    });
  });
}

export async function findUserByEmail(email: string) {
  return await prisma.user.findUnique({
    where: {
      email,
    },
  });
}

export async function findUserById(id: string) {
  return await prisma.user.findUnique({
    where: {
      id,
    },
  });
}

export async function saveRefreshToken(saveRefreshTokenParams: RefreshTokenType) {
  const tokenHash = crypto.createHash("sha256").update(saveRefreshTokenParams.token).digest("hex");

  return await prisma.refreshToken.upsert({
    where: { userId: saveRefreshTokenParams.userId },
    update: {
      tokenHash,
      expiresAt: saveRefreshTokenParams.expiresAt,
      revoked: false,
    },
    create: {
      tokenHash,
      userId: saveRefreshTokenParams.userId,
      expiresAt: saveRefreshTokenParams.expiresAt,
      revoked: false,
    },
  });
}

export async function revokeRefreshToken(token: string) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  return await prisma.refreshToken.updateMany({
    where: { tokenHash },
    data: { revoked: true },
  });
}

export async function revokeAllUserTokens(userId: string) {
  return await prisma.refreshToken.updateMany({
    where: { userId },
    data: { revoked: true },
  });
}

export async function isRefreshTokenValid(token: string) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const result = await prisma.refreshToken.findMany({
    where: {
      tokenHash,
      revoked: false,
    },
  });

  return result[0] ?? null;
}

export async function markUserAsVerified(userId: string) {
  return await prisma.user.update({
    where: { id: userId },
    data: { verified: true },
  });
}

export async function updateUser(
  userId: string,
  updateUserParams: Partial<Prisma.UserUpdateInput>,
) {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: updateUserParams,
    });

    return user;
  } catch (error) {
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new UserNotFoundError(userId);
      }
    }

    throw error;
  }
}

export async function updateUserProfilePhoto(userId: string, avatarUrl: string) {
  const result = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl },
  });

  return result ?? null;
}

export async function deleteUser(userId: string) {
  try {
    return await prisma.user.delete({
      where: { id: userId },
    });
  } catch (error) {
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new UserNotFoundError(userId);
      }
    }

    throw error;
  }
}

import argon2 from "argon2";
import type { FastifyInstance } from "fastify";
import jwt from "jsonwebtoken";

import { generateAccessToken, generateRefreshToken } from "../../adapters/jwt";
import { generateEmailVerificationToken } from "../../utils/email-verification";
import { getSignedFileUrl, uploadFile } from "../../utils/s3";
import { sendVerificationEmail } from "../../utils/send-email";
import {
  EmailAlreadyInUseError,
  FreePlanAssignmentError,
  InvalidCredentialsError,
  InvalidRefreshTokenError,
  UserNotCreatedError,
  UserNotFoundError,
  UserNotFoundLogin,
  UserNotUpdatedError,
  UserProfilePhotoError,
} from "./users.errors";
import {
  createUser,
  createUserAuthProvider,
  deleteUser,
  findUserByEmail,
  findUserById,
  isRefreshTokenValid,
  markUserAsVerified,
  revokeAllUserTokens,
  revokeRefreshToken,
  saveRefreshToken,
  updateUser,
  updateUserProfilePhoto,
} from "./users.repository";
import type { UpdateUserData, UserAuthProviderType, UserType } from "./users.types";

export async function registerUser(_app: FastifyInstance, createUserParams: UserType) {
  const existingUser = await findUserByEmail(createUserParams.email);

  if (existingUser) {
    throw new EmailAlreadyInUseError(createUserParams.email);
  }

  const passwordHash = await argon2.hash(createUserParams.password);

  const userDb = await createUser({
    ...createUserParams,
    password: passwordHash,
  });

  if (!userDb) {
    throw new UserNotCreatedError();
  }

  const user: UserType = {
    id: userDb.id,
    name: userDb.name,
    email: userDb.email,
    password: userDb.password,
    verified: !!userDb.verified,
    createdAt: userDb.createdAt,
  };

  try {
    await sendVerificationEmail(user.email, generateEmailVerificationToken(user.id));
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Erro ao enviar email de verificação:", errorMessage);
  }

  return user;
}

export async function verifyUserEmail(userId: string) {
  await markUserAsVerified(userId);
}

export async function loginUser(_app: FastifyInstance, email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) throw new UserNotFoundLogin();

  const valid = await argon2.verify(user.password, password);
  if (!valid) throw new InvalidCredentialsError();

  if (!user.avatarUrl) {
    const defaultImageUrl = "https://imgur.com/5Q9j39l";
    await updateUserProfilePhoto(user.id, defaultImageUrl);
    user.avatarUrl = defaultImageUrl;
  }

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  await saveRefreshToken({
    userId: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return { user, accessToken, refreshToken };
}

export async function logoutUser(_app: FastifyInstance, userId: string, refreshToken?: string) {
  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }
}

export async function refreshAccessToken(_app: FastifyInstance, oldRefreshToken: string) {
  try {
    const decoded = jwt.verify(oldRefreshToken, process.env.JWT_SECRET!) as {
      id: string;
    };
    const userId = decoded.id;

    const validToken = await isRefreshTokenValid(oldRefreshToken);
    if (!validToken) throw new InvalidRefreshTokenError();

    await revokeRefreshToken(oldRefreshToken);

    const newAccessToken = generateAccessToken(userId);
    const newRefreshToken = generateRefreshToken(userId);

    await saveRefreshToken({
      userId: userId,
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  } catch {
    throw new InvalidRefreshTokenError();
  }
}

export async function getUserProfile(userId: string) {
  const user = await findUserById(userId);
  if (!user) throw new UserNotFoundError(userId);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    password: user.password,
    avatarUrl: user.avatarUrl,
    verified: user.verified,
    createdAt: user.createdAt,
  } as UserType;
}

export async function updateUserService(_app: FastifyInstance, data: UpdateUserData) {
  const user = await findUserById(data.id);
  if (!user) throw new UserNotFoundError(data.id);

  const updatedUser = await updateUser(user.id, data);
  if (!updatedUser) throw new UserNotUpdatedError(user.id);

  return updatedUser;
}

export async function deleteUserService(
  _app: FastifyInstance,
  targetUserId: string,
  refreshToken?: string,
) {
  const targetUser = await findUserById(targetUserId);
  if (!targetUser) throw new UserNotFoundError(targetUserId);

  await revokeAllUserTokens(targetUserId);

  await deleteUser(targetUserId);

  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }
}

export async function uploadProfilePhoto(userId: string, fileBuffer: Buffer, fileName: string) {
  const user = await findUserById(userId);
  if (!user) throw new UserNotFoundError(userId);

  const fileExtension = fileName.split(".").pop() || "jpg";
  const fileKey = `profile-photos/${userId}/${Date.now()}.${fileExtension}`;

  await uploadFile(process.env.MINIO_BUCKET_NAME!, fileKey, fileBuffer);

  const profilePhotoUrl = await getSignedFileUrl(
    process.env.MINIO_BUCKET_NAME!,
    fileKey,
    24 * 60 * 60,
  );

  const updatedUser = await updateUserProfilePhoto(userId, profilePhotoUrl);
  if (!updatedUser) throw new UserProfilePhotoError();

  return {
    profile_photo_url: profilePhotoUrl,
    file_key: fileKey,
  };
}

export async function registerOrLoginOAuthUser(
  _app: FastifyInstance,
  createUserAuthProviderParams: UserAuthProviderType,
  data: UpdateUserData,
) {
  const user = await findUserByEmail(createUserAuthProviderParams.email);

  if (!user) {
    const userDb = await createUserAuthProvider(createUserAuthProviderParams);
    if (!userDb) throw new UserNotCreatedError();

    const updatedUser = await updateUser(userDb.id, data);
    if (!updatedUser) throw new FreePlanAssignmentError();
  } else {
    if (!user.verified) {
      await markUserAsVerified(user.id);
      user.verified = true;
    }
    if (createUserAuthProviderParams.avatarUrl && !user.avatarUrl) {
      const avatarUrl = createUserAuthProviderParams.avatarUrl;
      await updateUserProfilePhoto(user.id, avatarUrl);
      user.avatarUrl = avatarUrl;
    }

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    await saveRefreshToken({
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        verified: !!user.verified,
        createdAt: user.createdAt,
      } as UserType,
      accessToken,
      refreshToken,
    };
  }
}

export type UserType = {
  id: string;
  name: string;
  email: string;
  password: string;
  avatarUrl?: string | undefined;
  verified?: boolean;
  cpfCnpj?: string | undefined;
  createdAt: Date;
};

export type GetUserProfileBody = { id: string };
export type OAuthCallbackQuery = { code?: string; error?: string };
export type OAuthProvider = "google" | "instagram" | "tiktok";

export type UserAuthProviderType = {
  id: string;
  name: string;
  email: string;
  provider: "google" | "instagram" | "tiktok";
  avatarUrl?: string;
};

export type RefreshTokenType = {
  userId: string;
  token: string;
  revoked?: boolean;
  expiresAt: Date;
};

export type UpdateUserData = {
  id: string;
  name?: string | undefined;
  email?: string | undefined;
  password?: string | undefined;
  avatarUrl?: string | null;
  verified?: boolean;
  cpfCnpj?: string | undefined;
  createdAt?: Date;
};

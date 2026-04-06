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
  name?: string;
  email?: string;
  password?: string;
  avatarUrl?: string | null;
  verified?: boolean;
  cpfCnpj?: string | null;
  createdAt?: Date;
};

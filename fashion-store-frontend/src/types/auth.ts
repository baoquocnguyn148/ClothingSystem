export type AuthUser = {
  id: string;
  email: string;
  fullName?: string;
  roles: string[];
};

export type AuthTokens = {
  accessToken: string;
  refreshToken?: string;
  expiresAtUtc?: string;
};

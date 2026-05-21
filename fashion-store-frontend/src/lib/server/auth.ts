import { jwtVerify, SignJWT } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/server/prisma";

const encoder = new TextEncoder();
const accessSecret = encoder.encode(process.env.JWT_SECRET ?? "CHANGE_ME_VERCEL_JWT_SECRET_AT_LEAST_32_CHARS");
const refreshSecret = encoder.encode(process.env.REFRESH_TOKEN_SECRET ?? process.env.JWT_SECRET ?? "CHANGE_ME_VERCEL_REFRESH_SECRET_AT_LEAST_32_CHARS");

export type SessionUser = {
  id: string;
  email: string;
  fullName?: string | null;
  roles: string[];
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

async function getUserRoles(userId: string) {
  const rows = await prisma.userRole.findMany({
    where: { userId },
    include: { role: true },
  });
  return rows.map((row) => row.role.name);
}

export async function createAccessToken(user: SessionUser) {
  return new SignJWT({ email: user.email, roles: user.roles, fullName: user.fullName })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(accessSecret);
}

export async function createRefreshToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(refreshSecret);
}

export async function hashToken(token: string) {
  const bytes = await crypto.subtle.digest("SHA-256", encoder.encode(token));
  return Array.from(new Uint8Array(bytes))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function issueTokenPair(user: SessionUser) {
  const accessToken = await createAccessToken(user);
  const refreshToken = await createRefreshToken(user.id);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: await hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    accessToken,
    refreshToken,
    expiresAtUtc: new Date(Date.now() + 30 * 60 * 1000),
    userId: user.id,
    email: user.email,
    roles: user.roles,
  };
}

export async function getSessionUser(request?: NextRequest): Promise<SessionUser | null> {
  const header = request?.headers.get("authorization");
  const bearer = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;
  const cookieToken = request ? request.cookies.get("accessToken")?.value : (await cookies()).get("accessToken")?.value;
  const token = bearer ?? cookieToken;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, accessSecret);
    const id = String(payload.sub ?? "");
    if (!id) return null;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user || !user.isActive) return null;

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      roles: await getUserRoles(user.id),
    };
  } catch {
    return null;
  }
}

export async function requireUser(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) throw new Response("Unauthorized", { status: 401 });
  return user;
}

export async function requireRole(request: NextRequest, roles: string[]) {
  const user = await requireUser(request);
  const allowed = user.roles.some((role) => roles.includes(role));
  if (!allowed) throw new Response("Forbidden", { status: 403 });
  return user;
}

export async function findUserWithRoles(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;
  return {
    user,
    roles: await getUserRoles(user.id),
  };
}

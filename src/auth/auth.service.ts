import { db } from "../db/index.js";
import { users, passwordResets } from "../db/schema/index.js";
import { hashPassword, comparePassword } from "../utils/hash.js";
import { signAccessToken, signRefreshToken } from "../utils/jwt.js";
import crypto from "crypto";
import { eq } from "drizzle-orm";

export const register = async (data: any) => {
  data.password = await hashPassword(data.password);
  const [user] = await db.insert(users).values(data).returning();
  return user;
};

export const login = async (email: string, password: string) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !(await comparePassword(password, user.password)))
    throw new Error("Invalid credentials");

  return {
    accessToken: signAccessToken(user.id),
    refreshToken: signRefreshToken(user.id),
  };
};

export const forgotPassword = async (userId: string) => {
  const token = crypto.randomBytes(32).toString("hex");
  await db.insert(passwordResets).values({
    userId,
    token,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
  });
  return token;
};
export const resetPassword = async (
  userId: string,
  newPassword: string
) => {
  const hashedPassword = await hashPassword(newPassword);
  await db
    .update(users)
    .set({ password: hashedPassword })
    .where(eq(users.id, userId));
  await db
    .delete(passwordResets)
    .where(eq(passwordResets.userId, userId));
};
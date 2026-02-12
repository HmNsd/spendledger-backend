import { db } from "../config/database";
import { users, passwordResets } from "../db/schema/index";
import { hashPassword, comparePassword } from "../utils/hash";
import { signAccessToken, signRefreshToken } from "../utils/jwt";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { PASSWORD_RESET_EXPIRY } from "../constants";

export const createUser = async (data: any) => {
  data.password = await hashPassword(data.password);
  const [user] = await db.insert(users).values(data).returning();
  return user;
};
export const authenticateUser = async (email: string, password: string) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !(await comparePassword(password, user.password)))
    throw new Error("Invalid credentials");

  return {
    accessToken: signAccessToken(user.id.toString()),
    refreshToken: signRefreshToken(user.id.toString()),
  };
};

export const initiatePasswordReset = async (email: string) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  
  if (!user) {
    throw new Error("User not found");
  }

  const token = crypto.randomBytes(32).toString("hex");
  await db.insert(passwordResets).values({
    userId: user.id,
    token,
    expiresAt: new Date(Date.now() + PASSWORD_RESET_EXPIRY),
  });
  return token;
};

export const updatePasswordWithToken = async (
  token: string,
  newPassword: string
) => {
  const [resetRecord] = await db
    .select()
    .from(passwordResets)
    .where(eq(passwordResets.token, token));
    
  if (!resetRecord || !resetRecord.expiresAt || resetRecord.expiresAt < new Date()) {
    throw new Error("Invalid or expired token");
  }
  
  if (!resetRecord.userId) {
    throw new Error("Invalid reset record");
  }
  
  const hashedPassword = await hashPassword(newPassword);
  await db
    .update(users)
    .set({ password: hashedPassword })
    .where(eq(users.id, resetRecord.userId));
  await db
    .delete(passwordResets)
    .where(eq(passwordResets.userId, resetRecord.userId));
};

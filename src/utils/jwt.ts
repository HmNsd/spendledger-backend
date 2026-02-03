import jwt, {
  type JwtPayload,
  type SignOptions,
  type Secret,
} from "jsonwebtoken";
import crypto from "crypto";

// Types
export interface AccessTokenPayload {
  sub: string;
  type: "access";
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: "refresh";
}

// Env helpers
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
  return value;
}

const ACCESS_SECRET: Secret = requireEnv("JWT_ACCESS_SECRET");
const REFRESH_SECRET: Secret = requireEnv("JWT_REFRESH_SECRET");

/**
 * IMPORTANT:
 * Explicitly type expiresIn to SignOptions["expiresIn"]
 * to satisfy jsonwebtoken overload resolution
 */
const ACCESS_EXPIRES: SignOptions["expiresIn"] =
  (process.env.JWT_ACCESS_EXPIRES as SignOptions["expiresIn"]) ?? "15m";

const REFRESH_EXPIRES: SignOptions["expiresIn"] =
  (process.env.JWT_REFRESH_EXPIRES as SignOptions["expiresIn"]) ?? "7d";

// Options 
const baseOptions: SignOptions = {
  issuer: "spendledger",
  audience: "spendledger-api",
};

const verifyOptions = {
  issuer: "spendledger",
  audience: "spendledger-api",
};

// Token creators
export const signAccessToken = (userId: string): string => {
  return jwt.sign(
    { sub: userId, type: "access" },
    ACCESS_SECRET,
    {
      ...baseOptions,
      expiresIn: ACCESS_EXPIRES,
    }
  );
};

export const signRefreshToken = (userId: string) => {
  const jti = crypto.randomUUID();

  const token = jwt.sign(
    { sub: userId, jti, type: "refresh" },
    REFRESH_SECRET,
    {
      ...baseOptions,
      expiresIn: REFRESH_EXPIRES,
    }
  );

  return { token, jti };
};

/* ------------------------------------------------------------------ */
/* Verification                                                       */
/* ------------------------------------------------------------------ */

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(
    token,
    ACCESS_SECRET,
    verifyOptions
  ) as JwtPayload;

  if (decoded.type !== "access") {
    throw new Error("Invalid access token");
  }

  return decoded as AccessTokenPayload;
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded = jwt.verify(
    token,
    REFRESH_SECRET,
    verifyOptions
  ) as JwtPayload;

  if (decoded.type !== "refresh" || !decoded.jti) {
    throw new Error("Invalid refresh token");
  }

  return decoded as RefreshTokenPayload;
};

// Rotation
export const rotateTokens = (userId: string) => {
  const accessToken = signAccessToken(userId);
  const { token: refreshToken, jti } = signRefreshToken(userId);

  return { accessToken, refreshToken, refreshTokenId: jti };
};

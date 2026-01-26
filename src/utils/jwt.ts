import jwt, {
  type JwtPayload,
  type SignOptions,
  type Secret,
} from "jsonwebtoken";
import crypto from "crypto";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export interface AccessTokenPayload {
  sub: string;
  type: "access";
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: "refresh";
}

/* ------------------------------------------------------------------ */
/* Secrets                                                            */
/* ------------------------------------------------------------------ */

const ACCESS_SECRET = process.env['JWT_ACCESS_SECRET'] as Secret;
const REFRESH_SECRET = process.env['JWT_REFRESH_SECRET'] as Secret;

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error("JWT secrets are not configured");
}

const ACCESS_EXPIRES = process.env['JWT_ACCESS_EXPIRES'] ?? "15m";
const REFRESH_EXPIRES = process.env['JWT_REFRESH_EXPIRES'] ?? "7d";

/* ------------------------------------------------------------------ */
/*  Options                                                       */
/* ------------------------------------------------------------------ */

const baseOptions: SignOptions = {
  issuer: "spendledger",
  audience: "spendledger-api",
};

const verifyOptions = {
  issuer: "spendledger",
  audience: "spendledger-api",
};

/* ------------------------------------------------------------------ */
/* Token Creators                                                     */
/* ------------------------------------------------------------------ */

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

  if (decoded['type'] !== "access") {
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

  if (decoded['type'] !== "refresh" || !decoded.jti) {
    throw new Error("Invalid refresh token");
  }

  return decoded as RefreshTokenPayload;
};


/* ------------------------------------------------------------------ */
/* Rotation                                                           */
/* ------------------------------------------------------------------ */

export const rotateTokens = (userId: string) => {
  const accessToken = signAccessToken(userId);
  const { token: refreshToken, jti } = signRefreshToken(userId);

  return { accessToken, refreshToken, refreshTokenId: jti };
};

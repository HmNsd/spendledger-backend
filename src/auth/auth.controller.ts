import type { Request, Response } from "express";
import * as authService from "./auth.service.js";
import { rotateTokens, verifyRefreshToken } from "../utils/jwt.js";
import {
  setAuthCookies,
  clearAuthCookies,
} from "../utils/cookies.js";

/* ------------------------------------------------------------------ */
/* Register                                                           */
/* ------------------------------------------------------------------ */

export const register = async (req: Request, res: Response) => {
  try {
    const user = await authService.register(req.body);
    if (!user) {
      return res.status(400).json({ message: "Registration failed" });
    }

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch {
    return res.status(400).json({ message: "Registration failed" });
  }
};

/* ------------------------------------------------------------------ */
/* Login                                                              */
/* ------------------------------------------------------------------ */

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const { accessToken, refreshToken } =
      await authService.login(email, password);

    setAuthCookies(res, accessToken, refreshToken.token);

    return res.status(200).json({ message: "Login successful" });
  } catch {
    return res.status(401).json({ message: "Invalid email or password" });
  }
};

/* ------------------------------------------------------------------ */
/* Refresh                                                            */
/* ------------------------------------------------------------------ */

export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.['refresh_token'];

    if (!refreshToken) {
      return res.status(401).json({ message: "No refresh token" });
    }

    const payload = verifyRefreshToken(refreshToken);

    const { accessToken, refreshToken: newRefresh } =
      rotateTokens(payload.sub);

    setAuthCookies(res, accessToken, newRefresh);

    return res.status(200).json({ message: "Session refreshed" });
  } catch {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
};

/* ------------------------------------------------------------------ */
/* Logout                                                             */
/* ------------------------------------------------------------------ */

export const logout = (_req: Request, res: Response) => {
  clearAuthCookies(res);

  return res.status(200).json({ message: "Logged out successfully" });
};

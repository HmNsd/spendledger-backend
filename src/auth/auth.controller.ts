import type { Request, Response } from "express";
import * as authService from "./auth.service";
import { rotateTokens, verifyRefreshToken } from "../utils/jwt";
import {
  setAuthCookies,
  clearAuthCookies,
} from "../utils/cookies";

// Helpers
const isValidUsername = (username: string) =>
  /^[a-z0-9]+$/.test(username);

// Signup
export const signup = async (req: Request, res: Response) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ message: "Registration failed" });
    }

    if (!isValidUsername(username)) {
      return res.status(400).json({ message: "Registration failed" });
    }

    const user = await authService.createUser({
      name,
      username,
      email,
      password,
    });

    if (!user) {
      return res.status(400).json({ message: "Registration failed" });
    }

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
      },
    });
  } catch {
    return res.status(400).json({ message: "Registration failed" });
  }
};

// Sign In 
export const signin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const { accessToken, refreshToken } =
      await authService.authenticateUser(email, password);

    setAuthCookies(res, accessToken, refreshToken.token);

    return res.status(200).json({ message: "Login successful" });
  } catch {
    return res.status(401).json({ message: "Invalid email or password" });
  }
};

// Refresh Token   
export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.["refresh_token"];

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

// Sign Out  
export const signout = (_req: Request, res: Response) => {
  clearAuthCookies(res);
  return res.status(200).json({ message: "Logged out successfully" });
};

// Forgot Password  
export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ message: "Failed to process password reset request" });
    }

    await authService.initiatePasswordReset(email);

    return res.status(200).json({
      message: "Password reset email sent",
    });
  } catch {
    return res
      .status(400)
      .json({ message: "Failed to process password reset request" });
  }
};

// Reset Password  
export const resetUserPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: "Failed to reset password" });
    }

    await authService.updatePasswordWithToken(token, newPassword);

    return res.status(200).json({
      message: "Password reset successfully",
    });
  } catch {
    return res.status(400).json({ message: "Failed to reset password" });
  }
};

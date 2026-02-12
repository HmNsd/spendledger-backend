// ---- ENV ----
process.env["NODE_ENV"] = "test";
process.env["JWT_ACCESS_SECRET"] = "test-access-secret";
process.env["JWT_REFRESH_SECRET"] = "test-refresh-secret";
process.env["DATABASE_URL"] = "postgresql://test:test@localhost:5432/test";
process.env["FRONTEND_URL"] = "http://localhost:3000";

import request from "supertest";
import express from "express";
import * as authService from "../src/auth/auth.service";
import {
  signup,
  signin,
  refresh,
  signout,
  requestPasswordReset,
  resetUserPassword,
} from "../src/auth/auth.controller";
import cookieParser from "cookie-parser";

// ---- MOCK SERVICES ----
jest.mock("../src/auth/auth.service");
jest.mock("../src/utils/jwt", () => ({
  rotateTokens: jest.fn(() => ({
    accessToken: "new-access-token",
    refreshToken: "new-refresh-token",
    refreshTokenId: "jti-123",
  })),
  verifyRefreshToken: jest.fn(() => ({
    sub: "user-id-123",
    jti: "jti-123",
    type: "refresh",
  })),
}));

jest.mock("../src/utils/cookies", () => ({
  setAuthCookies: jest.fn(),
  clearAuthCookies: jest.fn(),
}));

// ---- APP SETUP ----
const app = express();
app.use(express.json());
app.use(cookieParser());

app.post("/auth/signup", signup);
app.post("/auth/signin", signin);
app.post("/auth/refresh", refresh);
app.post("/auth/signout", signout);
app.post("/auth/forgot-password", requestPasswordReset);
app.post("/auth/reset-password", resetUserPassword);

describe("Auth Routes", () => {
// Signup
  describe("POST /auth/signup", () => {
    it("should register a new user", async () => {
      (authService.createUser as jest.Mock).mockResolvedValue({
        id: "user-id-123",
        name: "Test User",
        username: "testuser",
        email: "test@example.com",
      });

      const res = await request(app)
        .post("/auth/signup")
        .send({
          name: "Test User",
          username: "testuser",
          email: "test@example.com",
          password: "password123",
        })
        .expect(201);

      expect(res.body).toMatchObject({
        message: "User registered successfully",
        user: {
          username: "testuser",
          email: "test@example.com",
        },
      });
    });

    it("should return 400 for missing fields", async () => {
      await request(app)
        .post("/auth/signup")
        .send({ email: "test@example.com" })
        .expect(400);
    });
  });

// Signin
 describe("POST /auth/signin", () => {
    it("should login successfully", async () => {
      (authService.authenticateUser as jest.Mock).mockResolvedValue({
        accessToken: "access-token",
        refreshToken: { token: "refresh-token" },
      });

      const res = await request(app)
        .post("/auth/signin")
        .send({
          email: "test@example.com",
          password: "password123",
        })
        .expect(200);

      expect(res.body.message).toBe("Login successful");
    });

    it("should return 401 for invalid credentials", async () => {
      (authService.authenticateUser as jest.Mock).mockRejectedValue(
        new Error("Invalid credentials")
      );

      await request(app)
        .post("/auth/signin")
        .send({
          email: "wrong@example.com",
          password: "wrong",
        })
        .expect(401);
    });
  });

//  Refresh Token
  describe("POST /auth/refresh", () => {
    it("should refresh session with valid refresh token", async () => {
      const res = await request(app)
        .post("/auth/refresh")
        .set("Cookie", ["refresh_token=valid-refresh-token"])
        .expect(200);

      expect(res.body.message).toBe("Session refreshed");
    });

    it("should return 401 when refresh token is missing", async () => {
      await request(app).post("/auth/refresh").expect(401);
    });
  });

//  Signout
  describe("POST /auth/signout", () => {
    it("should clear auth cookies", async () => {
      const res = await request(app).post("/auth/signout").expect(200);

      expect(res.body.message).toBe("Logged out successfully");
    });
  });

// Forgot Password   
  describe("POST /auth/forgot-password", () => {
    it("should initiate password reset", async () => {
      (authService.initiatePasswordReset as jest.Mock).mockResolvedValue(
        undefined
      );

      const res = await request(app)
        .post("/auth/forgot-password")
        .send({ email: "test@example.com" })
        .expect(200);

      expect(res.body.message).toBe("Password reset email sent");
    });

    it("should return 400 if email does not exist", async () => {
      (authService.initiatePasswordReset as jest.Mock).mockRejectedValue(
        new Error("Not found")
      );

      await request(app)
        .post("/auth/forgot-password")
        .send({ email: "missing@example.com" })
        .expect(400);
    });
  });

// Reset Password    
  describe("POST /auth/reset-password", () => {
    it("should reset password successfully", async () => {
      (authService.updatePasswordWithToken as jest.Mock).mockResolvedValue(
        undefined
      );

      const res = await request(app)
        .post("/auth/reset-password")
        .send({
          token: "valid-token",
          newPassword: "newPassword123",
        })
        .expect(200);

      expect(res.body.message).toBe("Password reset successfully");
    });

    it("should return 400 for invalid or expired token", async () => {
      (authService.updatePasswordWithToken as jest.Mock).mockRejectedValue(
        new Error("Invalid token")
      );

      await request(app)
        .post("/auth/reset-password")
        .send({
          token: "invalid-token",
          newPassword: "newPassword123",
        })
        .expect(400);
    });
  });
});

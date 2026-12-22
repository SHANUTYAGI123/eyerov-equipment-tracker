import { Response } from 'express';
import { env } from '../config/env';
import { AUTH_COOKIE_NAME, AuthenticatedRequest } from '../middleware/auth.middleware';
import * as authService from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);
  setAuthCookie(res, token);
  res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);
  setAuthCookie(res, token);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: { user, token },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
});

export const getMe = asyncHandler(async (req: AuthenticatedRequest, res) => {
  const user = await authService.getUserById(req.user!.id);
  res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: { user },
  });
});

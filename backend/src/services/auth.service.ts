import crypto from 'crypto';
import { env } from '../config/env';
import { User } from '../models/User';
import { AuthUser, UserRole } from '../types';
import { ApiError } from '../utils/ApiError';
import { signAuthToken } from '../utils/jwt';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  adminSecret?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthResult {
  user: AuthUser;
  token: string;
}

function verifyAdminSecret(provided?: string): boolean {
  if (!provided) return false;
  const expected = env.ADMIN_REGISTRATION_KEY;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  if (input.role === 'ADMIN' && !verifyAdminSecret(input.adminSecret)) {
    throw new ApiError(403, 'Invalid or missing Admin registration secret key');
  }

  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role ?? 'OPERATOR',
  });

  const authUser: AuthUser = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = signAuthToken(authUser);
  return { user: authUser, token };
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(input.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const authUser: AuthUser = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = signAuthToken(authUser);
  return { user: authUser, token };
}

export async function getUserById(userId: string): Promise<AuthUser> {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { env } from '../config/env';
import { AUTH_COOKIE_NAME } from '../middleware/auth.middleware';
import { AuthUser, SocketEventName } from '../types';
import { verifyAuthToken } from '../utils/jwt';

let ioInstance: SocketIOServer | null = null;

function parseCookies(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, pair) => {
    const idx = pair.indexOf('=');
    if (idx > -1) {
      const key = pair.slice(0, idx).trim();
      const val = decodeURIComponent(pair.slice(idx + 1).trim());
      acc[key] = val;
    }
    return acc;
  }, {});
}

export function initSocketIO(server: HttpServer): SocketIOServer {
  const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) =>
    o.trim().replace(/\/+$/, '')
  );

  const io = new SocketIOServer(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use((socket: Socket, next) => {
    const authToken =
      typeof socket.handshake.auth?.token === 'string'
        ? socket.handshake.auth.token
        : undefined;
    const cookies = parseCookies(socket.handshake.headers.cookie);
    const cookieToken = cookies[AUTH_COOKIE_NAME];
    const token = authToken || cookieToken;

    if (!token) {
      next(new Error('Authentication required for WebSocket connection'));
      return;
    }

    try {
      const user = verifyAuthToken(token);
      socket.data.user = user;
      next();
    } catch {
      next(new Error('Invalid or expired WebSocket authentication token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as AuthUser | undefined;
    if (user) {
      socket.join('equipment:authorized');
    }

    socket.emit('connection:ready', {
      connected: true,
      userId: user?.id,
      role: user?.role,
    });

    socket.on('disconnect', () => {
      socket.leave('equipment:authorized');
    });
  });

  ioInstance = io;
  return io;
}

export function emitEquipmentEvent<T>(event: SocketEventName, payload: T): void {
  if (!ioInstance) return;
  ioInstance.to('equipment:authorized').emit(event, payload);
}

export function getSocketIO(): SocketIOServer | null {
  return ioInstance;
}

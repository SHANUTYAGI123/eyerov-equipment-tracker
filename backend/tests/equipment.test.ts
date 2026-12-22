import http from 'http';
import mongoose from 'mongoose';
import { io as ioClient, Socket } from 'socket.io-client';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { Equipment } from '../src/models/Equipment';
import { User } from '../src/models/User';
import { initSocketIO } from '../src/sockets/socket';

const TEST_MONGO_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/eyerov_equipment_test';

describe('EyeROV Equipment Tracker Backend API & Socket.IO', () => {
  let server: http.Server;
  let baseUrl: string;
  let adminToken: string;
  let operatorToken: string;

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGO_URI);
    const app = createApp();
    server = http.createServer(app);
    initSocketIO(server);

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Failed to bind test server');
    }
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  beforeEach(async () => {
    await Equipment.deleteMany({});
    await User.deleteMany({});

    const adminRes = await request(server).post('/api/auth/register').send({
      name: 'Test Admin',
      email: 'admin@test.eyerov.com',
      password: 'Password123!',
      role: 'ADMIN',
      adminSecret: process.env.ADMIN_REGISTRATION_KEY || 'eyerov-admin-secret-2026',
    });
    adminToken = adminRes.body.data.token;

    const opRes = await request(server).post('/api/auth/register').send({
      name: 'Test Operator',
      email: 'operator@test.eyerov.com',
      password: 'Password123!',
      role: 'OPERATOR',
    });
    operatorToken = opRes.body.data.token;
  });

  afterAll(async () => {
    await Equipment.deleteMany({});
    await User.deleteMany({});
    await mongoose.disconnect();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('rejects unauthenticated requests to protected equipment routes', async () => {
    const res = await request(server).get('/api/equipment');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects ADMIN registration without a valid adminSecret', async () => {
    const res = await request(server).post('/api/auth/register').send({
      name: 'Unauthorized Admin',
      email: 'fakeadmin@test.eyerov.com',
      password: 'Password123!',
      role: 'ADMIN',
      adminSecret: 'wrong-key',
    });
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('authenticates users via login and /me', async () => {
    const loginRes = await request(server).post('/api/auth/login').send({
      email: 'admin@test.eyerov.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.user.password).toBeUndefined();

    const meRes = await request(server)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('admin@test.eyerov.com');
  });

  it('enforces RBAC: OPERATOR cannot create, edit full equipment, or delete; ADMIN can', async () => {
    // Operator cannot POST /
    const opCreateRes = await request(server)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({
        name: 'Unauthorized Thruster',
        type: 'Thruster',
        status: 'OPERATIONAL',
      });
    expect(opCreateRes.status).toBe(403);

    // Admin CAN POST /
    const createRes = await request(server)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Subsea Thruster #1',
        type: 'Thruster',
        status: 'OPERATIONAL',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.assetCode).toMatch(/^THR-\d{3,}$/);
    const id = createRes.body.data._id;

    // Operator cannot PATCH /:id
    const opUpdateRes = await request(server)
      .patch(`/api/equipment/${id}`)
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({ name: 'Renamed Thruster' });
    expect(opUpdateRes.status).toBe(403);

    // Operator CAN PATCH /:id/status
    const opStatusRes = await request(server)
      .patch(`/api/equipment/${id}/status`)
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({ status: 'UNDER_MAINTENANCE' });
    expect(opStatusRes.status).toBe(200);
    expect(opStatusRes.body.data.status).toBe('UNDER_MAINTENANCE');

    // Operator cannot DELETE /:id
    const opDeleteRes = await request(server)
      .delete(`/api/equipment/${id}`)
      .set('Authorization', `Bearer ${operatorToken}`);
    expect(opDeleteRes.status).toBe(403);

    // Admin CAN PATCH /:id and DELETE /:id
    const adminUpdateRes = await request(server)
      .patch(`/api/equipment/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Renamed Thruster' });
    expect(adminUpdateRes.status).toBe(200);
    expect(adminUpdateRes.body.data.name).toBe('Renamed Thruster');

    const adminDeleteRes = await request(server)
      .delete(`/api/equipment/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDeleteRes.status).toBe(200);
  });

  it('validates input and handles invalid ObjectIds', async () => {
    const badCreate = await request(server)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'A', type: 'InvalidType' });
    expect(badCreate.status).toBe(400);
    expect(badCreate.body.success).toBe(false);

    const badId = await request(server)
      .get('/api/equipment/not-a-valid-id')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(badId.status).toBe(400);
    expect(badId.body.success).toBe(false);
  });

  it('supports search, filtering, and pagination', async () => {
    await request(server)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'HD Camera Alpha', type: 'Camera', status: 'OPERATIONAL' });
    await request(server)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'DVL Sensor Beta', type: 'Sensor', status: 'FAULTY' });

    const filtered = await request(server)
      .get('/api/equipment?status=FAULTY&search=DVL')
      .set('Authorization', `Bearer ${operatorToken}`);

    expect(filtered.status).toBe(200);
    expect(filtered.body.data.items).toHaveLength(1);
    expect(filtered.body.data.items[0].name).toBe('DVL Sensor Beta');
    expect(filtered.body.pagination.total).toBe(1);
  });

  it('broadcasts real-time Socket.IO events to authenticated clients', async () => {
    const socket: Socket = ioClient(baseUrl, {
      auth: { token: operatorToken },
      transports: ['websocket'],
    });

    await new Promise<void>((resolve, reject) => {
      socket.on('connect', () => resolve());
      socket.on('connect_error', reject);
    });

    const events: Array<{ event: string; data: Record<string, unknown> }> = [];
    socket.on('equipment:created', (data) => events.push({ event: 'equipment:created', data }));
    socket.on('equipment:statusChanged', (data) =>
      events.push({ event: 'equipment:statusChanged', data })
    );
    socket.on('equipment:deleted', (data) => events.push({ event: 'equipment:deleted', data }));

    const createRes = await request(server)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Live Sonar Unit', type: 'Sensor', status: 'OPERATIONAL' });

    const itemId = createRes.body.data._id;

    await request(server)
      .patch(`/api/equipment/${itemId}/status`)
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({ status: 'FAULTY' });

    await request(server)
      .delete(`/api/equipment/${itemId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    await new Promise((r) => setTimeout(r, 150));
    socket.disconnect();

    expect(events.map((e) => e.event)).toEqual([
      'equipment:created',
      'equipment:statusChanged',
      'equipment:deleted',
    ]);
    expect(events[1].data.status).toBe('FAULTY');
    expect(events[2].data.id).toBe(itemId);
  });
});

import { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createUser, startApp } from './helpers';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    ({ app, prisma } = await startApp());
  });
  afterAll(() => app.close());

  it('registers a patron, ignoring a role sent in the request', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'Sneaky@example.com', name: 'Sneaky', password: 'password123', role: 'LIBRARIAN' })
      .expect(201);

    expect(body.user.role).toBe('PATRON');
    expect(body.user.password).toBeUndefined();

    const saved = await prisma.user.findUniqueOrThrow({ where: { email: 'sneaky@example.com' } });
    expect(saved.password).not.toContain('password123');
  });

  it('rejects an email that is already registered', async () => {
    const user = await createUser(app);
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: user.email, name: 'Copy', password: 'password123' })
      .expect(409);
  });

  it('logs in with the right password only', async () => {
    const { email } = await createUser(app);
    const login = (password: string) =>
      request(app.getHttpServer()).post('/auth/login').send({ email, password });

    const { body } = await login('password123').expect(200);
    expect(body.accessToken).toEqual(expect.any(String));
    await login('wrong-password').expect(401);
  });

  it('rejects a token that was not signed by this server', async () => {
    await request(app.getHttpServer())
      .get('/borrow-requests/mine')
      .set('Authorization', 'Bearer fake.token.here')
      .expect(401);
  });
});

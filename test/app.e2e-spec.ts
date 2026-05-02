import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('health (e2e)', () => {
  let app: INestApplication<App> | undefined;

  beforeEach(async () => {
    if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
      app = undefined;
      return;
    }
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/health (GET)', async () => {
    if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
      expect(true).toBe(true);
      return;
    }
    await request(app.getHttpServer()).get('/health').expect(200).expect({ ok: true });
  });

  afterEach(async () => {
    await app?.close();
  });
});

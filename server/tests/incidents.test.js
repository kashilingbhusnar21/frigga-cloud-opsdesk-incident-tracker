require('dotenv').config();
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const { Incident } = require('../src/models/Incident');

function getTestMongoUri() {
  const baseUri = process.env.MONGODB_URI;
  if (!baseUri) {
    throw new Error('MONGODB_URI is required to run integration tests');
  }
  return baseUri.replace('/opsdesk?', '/opsdesk_test?');
}

beforeAll(async () => {
  await mongoose.connect(getTestMongoUri());
}, 20000);

beforeEach(async () => {
  await Incident.deleteMany({});
}, 20000);

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await Incident.deleteMany({});
  }
  await mongoose.connection.close();
}, 20000);

describe('OpsDesk Incident API', () => {
  test('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/incidents creates an incident and returns 201', async () => {
    const payload = {
      title: 'Auth API returning 502',
      description: 'Upstream timeout on /api/v1/login after deploy.',
      serviceName: 'auth-service',
      severity: 'Critical',
      reporter: 'Kashiling',
    };

    const res = await request(app).post('/api/incidents').send(payload);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe(payload.title);
    expect(res.body.data.status).toBe('Open');
    expect(res.body.data.assignee).toBe('Unassigned');
  });

  test('POST /api/incidents rejects invalid payload with 400', async () => {
    const res = await request(app).post('/api/incidents').send({
      title: 'Hi',
      description: 'Bad',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  test('GET /api/incidents filters by status, severity, and search', async () => {
    await Incident.create([
      {
        title: 'Database connection pool exhausted',
        description: 'Postgres pool hit max connections.',
        serviceName: 'billing-db',
        severity: 'Critical',
        status: 'Open',
        reporter: 'Alice',
      },
      {
        title: 'Slow dashboard CSS load',
        description: 'Minor asset caching miss.',
        serviceName: 'web-ui',
        severity: 'Low',
        status: 'Resolved',
        reporter: 'Bob',
      },
    ]);

    const res = await request(app).get('/api/incidents?status=Open&search=billing');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].serviceName).toBe('billing-db');
  });

  test('GET /api/incidents/stats returns accurate counts', async () => {
    await Incident.create([
      {
        title: 'Redis cache down',
        description: 'Cache node unreachable in ap-south-1.',
        serviceName: 'cache-cluster',
        severity: 'Critical',
        status: 'Open',
        reporter: 'Alice',
      },
      {
        title: 'Webhook retry spike',
        description: 'Increased 429s from partner endpoint.',
        serviceName: 'webhook-worker',
        severity: 'Medium',
        status: 'Resolved',
        reporter: 'Bob',
      },
    ]);

    const res = await request(app).get('/api/incidents/stats');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual({
      total: 2,
      open: 1,
      investigating: 0,
      resolved: 1,
      criticalOpen: 1,
    });
  });

  test('PATCH /api/incidents/:id updates status and sets resolvedAt', async () => {
    const created = await Incident.create({
      title: 'SSL cert expiring soon',
      description: 'Ingress cert expires in 48 hours.',
      serviceName: 'api-gateway',
      severity: 'High',
      reporter: 'Kashiling',
    });

    const res = await request(app)
      .patch(`/api/incidents/${created._id}`)
      .send({ status: 'Resolved', assignee: 'DevOps Team' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('Resolved');
    expect(res.body.data.assignee).toBe('DevOps Team');
    expect(res.body.data.resolvedAt).not.toBeNull();
  });

  test('PATCH /api/incidents/:id rejects an invalid severity with 400', async () => {
    const created = await Incident.create({
      title: 'Invalid severity test incident',
      description: 'Testing severity validation on incident updates.',
      serviceName: 'test-service',
      severity: 'High',
      reporter: 'Tester',
    });

    const res = await request(app)
      .patch(`/api/incidents/${created._id}`)
      .send({ severity: 'Urgent' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/incidents/:id/notes appends investigation note', async () => {
    const created = await Incident.create({
      title: 'Memory leak in worker',
      description: 'Pod OOMKilled every 2 hours.',
      serviceName: 'job-runner',
      severity: 'High',
      reporter: 'Kashiling',
    });

    const res = await request(app)
      .post(`/api/incidents/${created._id}/notes`)
      .send({ author: 'Kashiling', message: 'Increased heap limit and captured heapdump.' });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.notes).toHaveLength(1);
    expect(res.body.data.notes[0].author).toBe('Kashiling');
  });

  test('GET /api/incidents/:id returns 400 for malformed ObjectId', async () => {
    const res = await request(app).get('/api/incidents/not-a-valid-id');
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('DELETE /api/incidents/:id removes incident and returns 404 if repeated', async () => {
    const created = await Incident.create({
      title: 'Test incident to delete',
      description: 'Temporary test incident.',
      serviceName: 'test-svc',
      severity: 'Low',
      reporter: 'Tester',
    });

    const delRes = await request(app).delete(`/api/incidents/${created._id}`);
    expect(delRes.statusCode).toBe(200);

    const secondDel = await request(app).delete(`/api/incidents/${created._id}`);
    expect(secondDel.statusCode).toBe(404);
  });
});

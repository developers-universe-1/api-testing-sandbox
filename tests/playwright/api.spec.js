const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000/api';

let authToken;

test.beforeAll(async ({ request }) => {
  // Login to get auth token
  const loginRes = await request.post(`${BASE_URL}/auth/login`, {
    data: { email: 'demo@example.com', password: 'password123' }
  });
  const loginData = await loginRes.json();
  authToken = loginData.token;
});

test.describe('Health Check', () => {
  test('GET /health returns ok', async ({ request }) => {
    const res = await request.get('http://localhost:3000/health');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.timestamp).toBeDefined();
  });
});

test.describe('Authentication', () => {
  test('POST /auth/login with valid credentials', async ({ request }) => {
    const res = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'demo@example.com', password: 'password123' }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token).toBeDefined();
    expect(body.user.email).toBe('demo@example.com');
  });

  test('POST /auth/login with invalid credentials returns 401', async ({ request }) => {
    const res = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'demo@example.com', password: 'wrongpassword' }
    });
    expect(res.status()).toBe(401);
  });

  test('POST /auth/register creates new user', async ({ request }) => {
    const res = await request.post(`${BASE_URL}/auth/register`, {
      data: {
        email: `test_${Date.now()}@example.com`,
        password: 'securepass123',
        name: 'Test User'
      }
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.token).toBeDefined();
    expect(body.user.name).toBe('Test User');
  });
});

test.describe('Tasks CRUD', () => {
  test('GET /tasks requires authentication', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/tasks`);
    expect(res.status()).toBe(401);
  });

  test('GET /tasks returns paginated list', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.data).toBeInstanceOf(Array);
    expect(body.pagination).toBeDefined();
    expect(body.pagination.page).toBe(1);
  });

  test('GET /tasks with pagination params', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/tasks?page=1&limit=2`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.data.length).toBeLessThanOrEqual(2);
  });

  test('GET /tasks with status filter', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/tasks?status=done`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    body.data.forEach(task => {
      expect(task.status).toBe('done');
    });
  });

  test('GET /tasks with search', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/tasks?search=playwright`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    body.data.forEach(task => {
      expect(task.title.toLowerCase()).toContain('playwright');
    });
  });

  test('POST /tasks creates new task', async ({ request }) => {
    const res = await request.post(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { title: 'Test task from Playwright', status: 'todo' }
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.title).toBe('Test task from Playwright');
    expect(body.id).toBeDefined();
  });

  test('POST /tasks with invalid data returns 400', async ({ request }) => {
    const res = await request.post(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { title: '' }
    });
    expect(res.status()).toBe(400);
  });

  test('GET /tasks/:id returns single task', async ({ request }) => {
    // First create a task
    const createRes = await request.post(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { title: 'Task to fetch', status: 'todo' }
    });
    const created = await createRes.json();

    const res = await request.get(`${BASE_URL}/tasks/${created.id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.id).toBe(created.id);
  });

  test('PATCH /tasks/:id updates task', async ({ request }) => {
    const createRes = await request.post(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { title: 'Task to update', status: 'todo' }
    });
    const created = await createRes.json();

    const res = await request.patch(`${BASE_URL}/tasks/${created.id}`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { status: 'done' }
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('done');
  });

  test('DELETE /tasks/:id removes task', async ({ request }) => {
    const createRes = await request.post(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { title: 'Task to delete', status: 'todo' }
    });
    const created = await createRes.json();

    const res = await request.delete(`${BASE_URL}/tasks/${created.id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(204);
  });

  test('GET /tasks/:id with invalid id returns 404', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/tasks/99999`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expect(res.status()).toBe(404);
  });
});

test.describe('Rate Limiting', () => {
  test('returns 429 after too many requests', async ({ request }) => {
    // Make multiple rapid requests
    const promises = Array(105).fill(null).map(() =>
      request.get('http://localhost:3000/health')
    );
    const responses = await Promise.all(promises);
    const hasRateLimited = responses.some(r => r.status() === 429);
    expect(hasRateLimited).toBe(true);
  });
});

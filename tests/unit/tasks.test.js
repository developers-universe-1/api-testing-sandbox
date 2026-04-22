const request = require('supertest');
const app = require('../../src/app');
const TaskStore = require('../../src/models/task');

let authToken;

beforeAll(async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'demo@example.com', password: 'password123' });
  authToken = res.body.token;
});

beforeEach(() => {
  TaskStore.reset();
});

describe('Task Routes', () => {
  describe('GET /api/tasks', () => {
    it('returns empty array when no tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.pagination.total).toBe(0);
    });

    it('returns seeded tasks', async () => {
      TaskStore.seed([
        { title: 'Task 1', status: 'todo' },
        { title: 'Task 2', status: 'done' }
      ]);
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
    });

    it('filters by status', async () => {
      TaskStore.seed([
        { title: 'Task 1', status: 'todo' },
        { title: 'Task 2', status: 'done' }
      ]);
      const res = await request(app)
        .get('/api/tasks?status=done')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].status).toBe('done');
    });

    it('searches by title', async () => {
      TaskStore.seed([
        { title: 'Write tests', status: 'todo' },
        { title: 'Deploy app', status: 'done' }
      ]);
      const res = await request(app)
        .get('/api/tasks?search=tests')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].title).toBe('Write tests');
    });
  });

  describe('POST /api/tasks', () => {
    it('creates a task with default status', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'New task' });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New task');
      expect(res.body.status).toBe('todo');
      expect(res.body.id).toBeDefined();
    });

    it('rejects empty title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: '' });
      expect(res.status).toBe(400);
    });

    it('rejects invalid status', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Task', status: 'invalid' });
      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    it('updates task status', async () => {
      TaskStore.seed([{ title: 'Task', status: 'todo' }]);
      const task = TaskStore.getAll({}).data[0];
      const res = await request(app)
        .patch(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'done' });
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('done');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes existing task', async () => {
      TaskStore.seed([{ title: 'Task', status: 'todo' }]);
      const task = TaskStore.getAll({}).data[0];
      const res = await request(app)
        .delete(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.status).toBe(204);
    });

    it('returns 404 for non-existent task', async () => {
      const res = await request(app)
        .delete('/api/tasks/999')
        .set('Authorization', `Bearer ${authToken}`);
      expect(res.status).toBe(404);
    });
  });
});

describe('Health Check', () => {
  it('GET /health returns ok', () => {
    cy.request('/health').then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.status).to.eq('ok');
      expect(response.body.timestamp).to.be.a('string');
    });
  });
});

describe('Authentication', () => {
  it('POST /auth/login with valid credentials', () => {
    cy.request({
      method: 'POST',
      url: '/api/auth/login',
      body: { email: 'demo@example.com', password: 'password123' }
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.token).to.be.a('string');
      expect(response.body.user.email).to.eq('demo@example.com');
      cy.wrap(response.body.token).as('authToken');
    });
  });

  it('POST /auth/login with invalid credentials returns 401', () => {
    cy.request({
      method: 'POST',
      url: '/api/auth/login',
      body: { email: 'demo@example.com', password: 'wrong' },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401);
    });
  });

  it('POST /auth/register creates new user', () => {
    const email = `cypress_${Date.now()}@example.com`;
    cy.request({
      method: 'POST',
      url: '/api/auth/register',
      body: { email, password: 'testpass123', name: 'Cypress User' }
    }).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body.token).to.be.a('string');
      expect(response.body.user.name).to.eq('Cypress User');
    });
  });
});

describe('Tasks CRUD', () => {
  beforeEach(() => {
    cy.request({
      method: 'POST',
      url: '/api/auth/login',
      body: { email: 'demo@example.com', password: 'password123' }
    }).then((response) => {
      cy.wrap(response.body.token).as('authToken');
    });
  });

  it('GET /tasks requires authentication', () => {
    cy.request({
      method: 'GET',
      url: '/api/tasks',
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401);
    });
  });

  it('GET /tasks returns paginated list', function () {
    cy.request({
      method: 'GET',
      url: '/api/tasks',
      headers: { Authorization: `Bearer ${this.authToken}` }
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.data).to.be.an('array');
      expect(response.body.pagination).to.have.property('page', 1);
      expect(response.body.pagination).to.have.property('totalPages');
    });
  });

  it('GET /tasks with pagination', function () {
    cy.request({
      method: 'GET',
      url: '/api/tasks?page=1&limit=2',
      headers: { Authorization: `Bearer ${this.authToken}` }
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.data.length).to.be.at.most(2);
    });
  });

  it('GET /tasks with status filter', function () {
    cy.request({
      method: 'GET',
      url: '/api/tasks?status=done',
      headers: { Authorization: `Bearer ${this.authToken}` }
    }).then((response) => {
      expect(response.status).to.eq(200);
      response.body.data.forEach((task) => {
        expect(task.status).to.eq('done');
      });
    });
  });

  it('GET /tasks with search query', function () {
    cy.request({
      method: 'GET',
      url: '/api/tasks?search=api',
      headers: { Authorization: `Bearer ${this.authToken}` }
    }).then((response) => {
      expect(response.status).to.eq(200);
      response.body.data.forEach((task) => {
        expect(task.title.toLowerCase()).to.include('api');
      });
    });
  });

  it('POST /tasks creates new task', function () {
    cy.request({
      method: 'POST',
      url: '/api/tasks',
      headers: { Authorization: `Bearer ${this.authToken}` },
      body: { title: 'Cypress test task', status: 'todo' }
    }).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body.title).to.eq('Cypress test task');
      expect(response.body.id).to.be.a('string');
      cy.wrap(response.body.id).as('taskId');
    });
  });

  it('POST /tasks with invalid data returns 400', function () {
    cy.request({
      method: 'POST',
      url: '/api/tasks',
      headers: { Authorization: `Bearer ${this.authToken}` },
      body: { title: '' },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it('GET /tasks/:id returns single task', function () {
    cy.request({
      method: 'POST',
      url: '/api/tasks',
      headers: { Authorization: `Bearer ${this.authToken}` },
      body: { title: 'Fetch me', status: 'todo' }
    }).then((createRes) => {
      cy.request({
        method: 'GET',
        url: `/api/tasks/${createRes.body.id}`,
        headers: { Authorization: `Bearer ${this.authToken}` }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.id).to.eq(createRes.body.id);
      });
    });
  });

  it('PATCH /tasks/:id updates task', function () {
    cy.request({
      method: 'POST',
      url: '/api/tasks',
      headers: { Authorization: `Bearer ${this.authToken}` },
      body: { title: 'Update me', status: 'todo' }
    }).then((createRes) => {
      cy.request({
        method: 'PATCH',
        url: `/api/tasks/${createRes.body.id}`,
        headers: { Authorization: `Bearer ${this.authToken}` },
        body: { status: 'in-progress' }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.status).to.eq('in-progress');
      });
    });
  });

  it('DELETE /tasks/:id removes task', function () {
    cy.request({
      method: 'POST',
      url: '/api/tasks',
      headers: { Authorization: `Bearer ${this.authToken}` },
      body: { title: 'Delete me', status: 'todo' }
    }).then((createRes) => {
      cy.request({
        method: 'DELETE',
        url: `/api/tasks/${createRes.body.id}`,
        headers: { Authorization: `Bearer ${this.authToken}` }
      }).then((response) => {
        expect(response.status).to.eq(204);
      });
    });
  });

  it('GET /tasks/:id with invalid id returns 404', function () {
    cy.request({
      method: 'GET',
      url: '/api/tasks/99999',
      headers: { Authorization: `Bearer ${this.authToken}` },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(404);
    });
  });
});

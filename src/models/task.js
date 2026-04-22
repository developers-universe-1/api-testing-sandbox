// In-memory store (replace with real DB in production)
let tasks = [
  { id: '1', title: 'Set up API project', status: 'done', createdAt: new Date().toISOString() },
  { id: '2', title: 'Write Playwright tests', status: 'in-progress', createdAt: new Date().toISOString() },
  { id: '3', title: 'Write Cypress tests', status: 'todo', createdAt: new Date().toISOString() }
];
let nextId = 4;

class TaskStore {
  static getAll({ page = 1, limit = 10, status, search }) {
    let result = [...tasks];
    
    if (status) {
      result = result.filter(t => t.status === status);
    }
    
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(t => t.title.toLowerCase().includes(q));
    }
    
    const total = result.length;
    const start = (page - 1) * limit;
    const paginated = result.slice(start, start + limit);
    
    return {
      data: paginated,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
  
  static getById(id) {
    return tasks.find(t => t.id === id) || null;
  }
  
  static create({ title, description, status = 'todo' }) {
    const task = {
      id: String(nextId++),
      title,
      description: description || '',
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    tasks.push(task);
    return task;
  }
  
  static update(id, updates) {
    const task = tasks.find(t => t.id === id);
    if (!task) return null;
    
    Object.assign(task, updates, { updatedAt: new Date().toISOString() });
    return task;
  }
  
  static delete(id) {
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) return false;
    tasks.splice(idx, 1);
    return true;
  }
  
  // For tests
  static reset() {
    tasks = [];
    nextId = 1;
  }
  
  static seed(data) {
    TaskStore.reset();
    data.forEach(item => {
      const task = { ...item, id: String(nextId++) };
      tasks.push(task);
    });
  }
}

module.exports = TaskStore;

function validateTask(req, res, next) {
  const { title, status } = req.body;
  
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
  }
  
  if (title.length > 200) {
    return res.status(400).json({ error: 'Title must not exceed 200 characters' });
  }
  
  if (status && !['todo', 'in-progress', 'done'].includes(status)) {
    return res.status(400).json({ error: 'Status must be one of: todo, in-progress, done' });
  }
  
  next();
}

function validatePagination(req, res, next) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  
  if (page < 1) {
    return res.status(400).json({ error: 'Page must be a positive integer' });
  }
  
  if (limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'Limit must be between 1 and 100' });
  }
  
  req.pagination = { page, limit };
  next();
}

module.exports = { validateTask, validatePagination };

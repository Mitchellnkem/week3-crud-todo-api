const express = require('express');
const app = express();

app.use(express.json());

let todos = [
  { id: 1, task: 'Learn Node.js', completed: false },
  { id: 2, task: 'Build CRUD API', completed: false },
];
let nextId = 3;

app.get('/todos', (req, res) => {
  res.json(todos);
});

// Keep named routes before the parameter route.
app.get('/todos/active', (req, res) => {
  res.json(todos.filter((todo) => !todo.completed));
});

app.get('/todos/completed', (req, res) => {
  res.json(todos.filter((todo) => todo.completed));
});

app.get('/todos/:id', (req, res) => {
  const todo = todos.find((item) => String(item.id) === req.params.id);
  if (!todo) return res.status(404).json({ message: 'Todo not found' });
  res.json(todo);
});

app.post('/todos', (req, res) => {
  const { task, completed = false } = req.body || {};
  if (typeof task !== 'string' || !task.trim()) {
    return res.status(400).json({ message: 'Task is required' });
  }
  if (typeof completed !== 'boolean') {
    return res.status(400).json({ message: 'Completed must be a boolean' });
  }
  const todo = { id: nextId++, task: task.trim(), completed };
  todos.push(todo);
  res.status(201).json(todo);
});

app.patch('/todos/:id', (req, res) => {
  const todo = todos.find((item) => String(item.id) === req.params.id);
  if (!todo) return res.status(404).json({ message: 'Todo not found' });
  const { task, completed } = req.body || {};
  if (task !== undefined && (typeof task !== 'string' || !task.trim())) {
    return res.status(400).json({ message: 'Task must be a non-empty string' });
  }
  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({ message: 'Completed must be a boolean' });
  }
  if (task !== undefined) todo.task = task.trim();
  if (completed !== undefined) todo.completed = completed;
  res.json(todo);
});

app.delete('/todos/:id', (req, res) => {
  const index = todos.findIndex((item) => String(item.id) === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Todo not found' });
  todos.splice(index, 1);
  res.status(204).end();
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  res.status(500).json({ message: 'Server error' });
});

if (require.main === module) {
  const port = process.env.PORT || 3002;
  app.listen(port, () => console.log(`Server on port ${port}`));
}

module.exports = app;

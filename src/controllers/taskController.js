const { readTasks, writeTasks, readEmployees, getNextTaskId } = require('../utils/fileManager');

const taskFields = ['title', 'description', 'assigneeId', 'status', 'priority', 'dueDate'];
const statuses = ['pending', 'in_progress', 'completed'];
const priorities = ['low', 'medium', 'high'];

function readTaskId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
    return null;
  }
  return id;
}

function getDueTime(dueDate) {
  if (typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(dueDate)) {
    return NaN;
  }

  const date = dueDate.slice(0, 10);
  const day = new Date(`${date}T00:00:00Z`);
  // JavaScript bazı geçersiz takvim günlerini sonraki aya taşır.
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    return NaN;
  }

  return Date.parse(dueDate.length === 10 ? `${date}T23:59:59.999Z` : dueDate);
}

function readTaskInput(body, assignedAt, isNew) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { message: 'İstek gövdesi bir JSON nesnesi olmalıdır.' };
  }

  if (Object.keys(body).some(function (field) { return !taskFields.includes(field); })) {
    return { message: 'İstek gövdesinde değiştirilemeyen veya tanımsız alan var.' };
  }

  const {
    title, description, assigneeId,
    status = isNew ? 'pending' : undefined,
    priority = isNew ? 'medium' : undefined,
    dueDate = isNew ? null : undefined,
  } = body;

  if (typeof title !== 'string' || !title.trim()) {
    return { message: 'title boş olmayan bir metin olmalıdır.' };
  }
  if (typeof description !== 'string' || !description.trim()) {
    return { message: 'description boş olmayan bir metin olmalıdır.' };
  }
  if (!Number.isSafeInteger(assigneeId) || assigneeId < 1) {
    return { message: 'assigneeId pozitif bir tam sayı olmalıdır.' };
  }
  if (!statuses.includes(status)) {
    return { message: 'status pending, in_progress veya completed olmalıdır.' };
  }
  if (!priorities.includes(priority)) {
    return { message: 'priority low, medium veya high olmalıdır.' };
  }
  if (dueDate !== null && !(getDueTime(dueDate) >= Date.parse(assignedAt))) {
    return { message: 'dueDate null veya atanma zamanından önce olmayan bir ISO 8601 tarihi olmalıdır.' };
  }

  const employeeExists = readEmployees().some(function (employee) {
    return employee.id === assigneeId;
  });
  if (!employeeExists) {
    return { message: 'Atanacak çalışan bulunamadı.' };
  }

  return { fields: { title: title.trim(), description: description.trim(), assigneeId, status, priority, dueDate } };
}

function getStatusDates(status, task, currentTime) {
  if (status === 'pending') {
    return { startedAt: null, completedAt: null };
  }

  // Saat geri alınsa da yeni tarih önceki aşamalardan önce olamaz.
  const now = new Date(Math.max(
    Date.parse(currentTime),
    Date.parse(task.assignedAt),
    Date.parse(task.startedAt ?? task.assignedAt),
  )).toISOString();
  const startedAt = task.startedAt ?? now;
  const completedAt = status === 'completed' ? (task.completedAt ?? now) : null;

  return { startedAt, completedAt };
}

function createTask(req, res) {
  const assignedAt = new Date().toISOString();
  const { fields, message } = readTaskInput(req.body, assignedAt, true);
  if (message) {
    return res.status(400).json({ message });
  }

  const tasks = readTasks();
  const task = {
    id: getNextTaskId(tasks),
    ...fields,
    assignedAt,
    ...getStatusDates(fields.status, { assignedAt }, assignedAt),
  };

  tasks.push(task);
  writeTasks(tasks);
  return res.status(201).json(task);
}

function getAllTasks(req, res) {
  return res.status(200).json(readTasks());
}

function getTaskById(req, res) {
  const id = readTaskId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Görev ID değeri pozitif bir tam sayı olmalıdır.' });
  }

  const task = readTasks().find(function (record) { return record.id === id; });
  if (!task) {
    return res.status(404).json({ message: 'Görev bulunamadı.' });
  }

  return res.status(200).json(task);
}

function updateTask(req, res) {
  const id = readTaskId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Görev ID değeri pozitif bir tam sayı olmalıdır.' });
  }

  const tasks = readTasks();
  const index = tasks.findIndex(function (task) { return task.id === id; });
  if (index === -1) {
    return res.status(404).json({ message: 'Görev bulunamadı.' });
  }

  const previousTask = tasks[index];
  const { fields, message } = readTaskInput(req.body, previousTask.assignedAt, false);
  if (message) {
    return res.status(400).json({ message });
  }

  const task = {
    id: previousTask.id,
    ...fields,
    assignedAt: previousTask.assignedAt,
    ...getStatusDates(fields.status, previousTask, new Date().toISOString()),
  };

  tasks[index] = task;
  writeTasks(tasks);
  return res.status(200).json(task);
}

function deleteTask(req, res) {
  const id = readTaskId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'Görev ID değeri pozitif bir tam sayı olmalıdır.' });
  }

  const tasks = readTasks();
  const index = tasks.findIndex(function (task) { return task.id === id; });
  if (index === -1) {
    return res.status(404).json({ message: 'Görev bulunamadı.' });
  }

  tasks.splice(index, 1);
  writeTasks(tasks);
  return res.status(204).end();
}

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask };

const fs = require('node:fs');
const path = require('node:path');

const tasksFilePath = path.join(__dirname, '..', 'data', 'tasks.json');
const employeesFilePath = path.join(__dirname, '..', 'data', 'employees.json');

function readJsonArray(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const fileName = path.basename(filePath);
  let records;

  try {
    records = JSON.parse(content);
  } catch (error) {
    throw new SyntaxError(`${fileName} geçerli JSON içermiyor.`, { cause: error });
  }

  if (!Array.isArray(records)) {
    throw new TypeError(`${fileName} bir JSON dizisi içermelidir.`);
  }

  return records;
}

function readTasks() {
  return readJsonArray(tasksFilePath);
}

function writeTasks(tasks) {
  if (!Array.isArray(tasks)) {
    throw new TypeError('Görevler bir dizi olmalıdır.');
  }

  const content = JSON.stringify(tasks, null, 2);
  const temporaryFilePath = `${tasksFilePath}.${process.pid}.tmp`;

  // Asıl dosyayı değiştirmeden önce yeni içeriğin yazılmasını tamamla.
  const temporaryFile = fs.openSync(temporaryFilePath, 'wx');
  try {
    try {
      fs.writeFileSync(temporaryFile, `${content}\n`, 'utf8');
    } finally {
      fs.closeSync(temporaryFile);
    }

    fs.renameSync(temporaryFilePath, tasksFilePath);
  } catch (error) {
    fs.rmSync(temporaryFilePath, { force: true });
    throw error;
  }
}

function readEmployees() {
  return readJsonArray(employeesFilePath);
}

function getNextTaskId(tasks) {
  if (!Array.isArray(tasks)) {
    throw new TypeError('Görevler bir dizi olmalıdır.');
  }

  if (tasks.length === 0) {
    return 1;
  }

  const taskIds = tasks.map(function (task) {
    return task.id;
  });
  const nextId = Math.max(...taskIds) + 1;

  if (!Number.isSafeInteger(nextId)) {
    throw new RangeError('Güvenli bir görev kimliği üretilemedi.');
  }

  return nextId;
}

module.exports = { readTasks, writeTasks, readEmployees, getNextTaskId };

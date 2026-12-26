const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const dataDirectory = path.join(__dirname, '..', '..', 'data');
const dataFile = path.join(dataDirectory, 'expenses.json');
const temporaryFile = path.join(dataDirectory, 'expenses.json.tmp');
let pendingOperation = Promise.resolve();

function runInOrder(operation) {
  // Each operation finishes using the file before the next one starts.
  const result = pendingOperation.then(operation);
  // The caller gets the original error, and the next operation can still run.
  pendingOperation = result.catch(() => {});
  return result;
}

async function readAll() {
  let contents;
  try {
    contents = await fs.readFile(dataFile, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }

    await fs.mkdir(dataDirectory, { recursive: true });
    await writeAll([]);
    return [];
  }

  const expenses = JSON.parse(contents);
  if (!Array.isArray(expenses)) {
    throw new Error('The expense data file must contain an array');
  }
  return expenses;
}

async function writeAll(expenses) {
  // Replace the data file after the new JSON has been written.
  const contents = JSON.stringify(expenses, null, 2) + '\n';
  await fs.writeFile(temporaryFile, contents, 'utf8');
  await fs.rename(temporaryFile, dataFile);
}

async function listExpenses(category) {
  const expenses = await runInOrder(readAll);
  if (category === undefined) {
    return expenses;
  }

  const filter = category.toLowerCase();
  return expenses.filter(expense => expense.category.toLowerCase() === filter);
}

async function getExpense(id) {
  const expenses = await runInOrder(readAll);
  return expenses.find(expense => expense.id === id);
}

async function createExpense(fields) {
  return runInOrder(async () => {
    const expenses = await readAll();
    const timestamp = new Date().toISOString();
    const expense = {
      id: crypto.randomUUID(),
      ...fields,
      createdAt: timestamp,
      updatedAt: timestamp
    };

    expenses.push(expense);
    await writeAll(expenses);
    return expense;
  });
}

async function updateExpense(id, fields, partial) {
  return runInOrder(async () => {
    const expenses = await readAll();
    const index = expenses.findIndex(expense => expense.id === id);
    if (index === -1) {
      return null;
    }

    const previous = expenses[index];
    const expense = { id: previous.id, createdAt: previous.createdAt };
    // PATCH begins with the old fields. PUT begins with just the record metadata.
    if (partial) {
      Object.assign(expense, previous);
    }
    Object.assign(expense, fields);
    expense.updatedAt = new Date().toISOString();

    expenses[index] = expense;
    await writeAll(expenses);
    return expense;
  });
}

async function deleteExpense(id) {
  return runInOrder(async () => {
    const expenses = await readAll();
    const index = expenses.findIndex(expense => expense.id === id);
    if (index === -1) {
      return false;
    }

    expenses.splice(index, 1);
    await writeAll(expenses);
    return true;
  });
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value);
  // Comparing the calendar date catches rollovers such as February 30.
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateExpense(body, partial) {
  const fields = {};
  const details = [];
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    details.push('Request body must be a JSON object');
    return { fields, details };
  }

  // Only these fields can be copied from the request into a record.
  for (const name of ['description', 'amount', 'category', 'date']) {
    const value = body[name];
    if (value === undefined) {
      if (!partial && name !== 'date') {
        details.push(`${name} is required`);
      }
      continue;
    }

    if (name === 'amount' && (!Number.isFinite(value) || value <= 0)) {
      details.push('amount must be a number greater than 0');
    } else if (name === 'date' && !isValidDate(value)) {
      details.push('date must be a valid date in YYYY-MM-DD format');
    } else if ((name === 'description' || name === 'category') && typeof value !== 'string') {
      details.push(`${name} must be a string`);
    } else {
      fields[name] = value;
    }
  }

  return { fields, details };
}

module.exports = {
  listExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  validateExpense
};

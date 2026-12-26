const model = require('../models/expenses.model');

function getInfo(req, res) {
  res.status(200).json({
    data: {
      fullName: 'Kinayatov Nauryzbay',
      group: 'SE-2536',
      variant: 9,
      resource: 'Expenses',
      endpoints: [
        'GET /',
        'GET /api/expenses',
        'GET /api/expenses/:id',
        'POST /api/expenses',
        'PUT /api/expenses/:id',
        'PATCH /api/expenses/:id',
        'DELETE /api/expenses/:id'
      ]
    }
  });
}

async function listExpenses(req, res) {
  let category = req.query.category;
  // Assignment 1 uses the first value when a query key appears twice.
  if (Array.isArray(category)) {
    category = category[0];
  }

  const expenses = await model.listExpenses(category);
  res.status(200).json({ count: expenses.length, data: expenses });
}

function expenseNotFound(res) {
  return res.status(404).json({ error: { status: 404, message: 'Expense not found' } });
}

async function getExpense(req, res) {
  const expense = await model.getExpense(req.params.id);
  if (!expense) {
    return expenseNotFound(res);
  }

  res.status(200).json({ data: expense });
}

async function createExpense(req, res) {
  const expense = await model.createExpense(req.validatedBody);
  res.set('Location', `/api/expenses/${expense.id}`);
  res.status(201).json({ data: expense });
}

async function updateExpense(req, res) {
  const partial = req.method === 'PATCH';
  const expense = await model.updateExpense(req.params.id, req.validatedBody, partial);
  if (!expense) {
    return expenseNotFound(res);
  }

  res.status(200).json({ data: expense });
}

async function deleteExpense(req, res) {
  const deleted = await model.deleteExpense(req.params.id);
  if (!deleted) {
    return expenseNotFound(res);
  }

  res.status(204).end();
}

function methodNotAllowed(allow) {
  return function (req, res) {
    res.set('Allow', allow);
    res.status(405).json({ error: { status: 405, message: 'Method not allowed' } });
  };
}

module.exports = {
  getInfo,
  listExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  methodNotAllowed
};

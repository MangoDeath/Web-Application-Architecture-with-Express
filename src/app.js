const express = require('express');
const controller = require('./controllers/expenses.controller');
const expensesRouter = require('./routes/expenses.routes');

const app = express();
app.use(express.json({ strict: false }));

const infoMethodNotAllowed = controller.methodNotAllowed('GET');
app.route('/')
  .head(infoMethodNotAllowed)
  .get(controller.getInfo)
  .all(infoMethodNotAllowed);

app.use('/api/expenses', expensesRouter);

module.exports = app;

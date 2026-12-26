const express = require('express');
const controller = require('./controllers/expenses.controller');
const expensesRouter = require('./routes/expenses.routes');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(requestId);
app.use(logger);
// Let the model validate the shape of any successfully parsed JSON value.
app.use(express.json({ strict: false }));

const infoMethodNotAllowed = controller.methodNotAllowed('GET');
app.route('/')
  .head(infoMethodNotAllowed)
  .get(controller.getInfo)
  .all(infoMethodNotAllowed);

app.use('/api/expenses', expensesRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

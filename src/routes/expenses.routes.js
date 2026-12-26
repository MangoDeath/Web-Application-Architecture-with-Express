const express = require('express');
const controller = require('../controllers/expenses.controller');
const model = require('../models/expenses.model');
const validate = require('../middleware/validate');

const router = express.Router();
const validateBody = validate(model.validateExpense);
const collectionMethodNotAllowed = controller.methodNotAllowed('GET, POST');
const itemMethodNotAllowed = controller.methodNotAllowed('GET, PUT, PATCH, DELETE');

// Express normally uses GET handlers for HEAD. This API allows the listed methods.
router.route('/')
  .head(collectionMethodNotAllowed)
  .get(controller.listExpenses)
  .post(validateBody, controller.createExpense)
  .all(collectionMethodNotAllowed);

router.route('/:id')
  .head(itemMethodNotAllowed)
  .get(controller.getExpense)
  .put(validateBody, controller.updateExpense)
  .patch(validateBody, controller.updateExpense)
  .delete(controller.deleteExpense)
  .all(itemMethodNotAllowed);

module.exports = router;

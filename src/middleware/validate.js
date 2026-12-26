function validate(checkBody) {
  return function (req, res, next) {
    const partial = req.method === 'PATCH';
    const result = checkBody(req.body, partial);

    if (result.details.length > 0) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details: result.details
        }
      });
    }

    // Controllers get the fields accepted by the model.
    req.validatedBody = result.fields;
    next();
  };
}

module.exports = validate;

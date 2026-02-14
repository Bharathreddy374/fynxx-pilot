const AppError = require("../utils/AppError");

/**
 * Zod validation middleware factory.
 * @param {import("zod").ZodSchema} schema
 * @param {"body"|"query"|"params"} source
 */
function validate(schema, source = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const messages = result.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`);
      return next(new AppError("Validation failed", 400, messages));
    }
    req[source] = result.data; // replace with parsed/clean data
    next();
  };
}

module.exports = validate;

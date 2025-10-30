export default function validate(schema) {
  return (req, res, next) => {
    const obj = {};
    if (schema.body) obj.body = req.body;
    if (schema.params) obj.params = req.params;
    if (schema.query) obj.query = req.query;

    const { error } = schema.validate(obj, { abortEarly: false, allowUnknown: true });
    if (error) {
      error.status = 400;
      error.details = error.details.map(d => d.message);
      return next(error);
    }
    next();
  };
}

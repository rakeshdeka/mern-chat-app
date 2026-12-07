const notFound = (req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.code === 11000) return res.status(409).json({ message: "That value is already in use" });

  const invalid = err.name === "ValidationError" || err.name === "CastError";
  const status = err.status || (invalid ? 400 : 500);
  res.status(status).json({ message: status >= 500 ? "The server could not complete the request" : err.message });
};

module.exports = { notFound, errorHandler };
